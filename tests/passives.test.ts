import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { passiveCatalog, passivesWithoutDamage } from "../scripts/passive-catalog";
import { isModeled } from "../scripts/champion-effect-catalog";
import { bonus, compilePassive } from "../scripts/passive-effects";
import { defaultScenario } from "../src/features/calculator/defaults";
import { evaluateFormula } from "../src/domain/formula";
import { applyRuntimeStatModifiers, createEffectRuntimeState, executeEffectEvent, expireRuntimeState } from "../src/domain/effect-runtime";
import type { ChampionDefinition, EffectEvent, ItemDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";

const read = <T,>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const currentPatch = read<{ patch: string }>("../public/data/current.json").patch;
const champion = (id: number) => read<ChampionDefinition>(`./fixtures/16.16/champions/${id}.json`);
const items = new Map(read<ItemDefinition[]>("./fixtures/16.16/items.json").map((item) => [item.id, item]));
const closeTo = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not close to ${expected}`);

type Step = [key: string, delay?: number, outcome?: "normal" | "miss" | "crit", parameters?: Record<string, boolean | number | string>];
type Build = { inputs?: Record<string, boolean | number>; targetInputs?: Record<string, boolean | number>; target?: number; items?: number[]; own?: boolean; ownHealth?: number; health?: number; armor?: number; magicResist?: number; critChance?: number; ranks?: Partial<Record<"Q" | "W" | "E" | "R", number>> };
/** Level 1 with 100 attack damage against 1000 health without resistances, so every number can be checked by hand. */
function run(championId: number, steps: Step[], build: Build = {}) {
  const target = build.target ?? 67;
  const scenario = defaultScenario("16.16");
  Object.assign(scenario.attacker, { championId, level: 1, itemIds: build.items ?? [], runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: 1, W: 1, E: 1, R: 1, ...build.ranks }, inputs: build.inputs ?? {}, overrides: build.own ? {} : { attackDamage: 100, abilityPower: 0, ...(build.critChance === undefined ? {} : { critChance: build.critChance }) } });
  Object.assign(scenario.defender, { championId: target, level: 1, itemIds: [], runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: 1, W: 1, E: 1, R: 1 }, inputs: build.targetInputs ?? {}, currentHealth: build.health, overrides: { maxHealth: 1000, armor: build.armor ?? 0, magicResist: build.magicResist ?? 0 } });
  if (build.ownHealth) scenario.attacker.currentHealth = build.ownHealth;
  scenario.settings.continueAfterLethal = true;
  scenario.combo = steps.map(([key, delay = 0.1, outcome = "normal", parameters = {}], index) => ({ id: `s${index}`, actionId: `unresolved:${key}`, kind: key === "AA" ? "attack" : key === "WAIT" ? "wait" : "ability", key, delay, enabled: true, outcome, parameters }));
  return simulate(scenario, new Map([championId, target].map((id) => [id, champion(id)])), items, new Map());
}
const totals = (result: ReturnType<typeof run>, type: "physical" | "magic" | "true" | "total" = "total") => result.steps.map((step) => step.preMitigation[type]);
const sameAs = (actual: number[], expected: number[]) => { assert.equal(actual.length, expected.length); actual.forEach((value, index) => closeTo(value, expected[index])); };
const attacks = (count: number): Step[] => Array.from({ length: count }, () => ["AA"]);

test("every champion passive is either modeled from patch data or has a reason why it cannot matter", () => {
  const folder = new URL(`../public/data/${currentPatch}/`, import.meta.url);
  assert.ok(existsSync(folder));
  // A champion that is new in the patch does not block it. The pull request and the app name them instead.
  const listed = read<Array<{ id: number }>>(`../public/data/${currentPatch}/champions.json`).map((entry) => entry.id).filter(isModeled);
  assert.ok(listed.length > 150, "most champions are known");
  // Diana and Akshan have their own older modules.
  for (const id of listed) assert.equal([id in passiveCatalog, id in passivesWithoutDamage, id === 131 || id === 166].filter(Boolean).length, 1, `champion ${id}`);
});

test("a name that is gone from the patch data stops the passive instead of guessing", () => {
  assert.throws(() => compilePassive(1, "Test", [bonus("Gone")], { description: "", calculation: () => null, data: () => null }), /Gone/);
});

test("one-time level jumps count once and do not grow with later levels", () => {
  const formula = { type: "level-breakpoints" as const, base: 25, initialPerLevel: 0, breakpoints: [{ level: 6, perLevel: 0, bonus: 35 }, { level: 11, perLevel: 0, bonus: 35 }] };
  const at = (championLevel: number) => evaluateFormula(formula, { championLevel, spellRank: 1, effects: {}, named: {}, stats: {}, targetStats: {}, inputs: {}, conditions: {} });
  assert.deepEqual([1, 5, 6, 10, 11, 18].map(at), [25, 25, 60, 60, 95, 95]);
});

test("attack counters fire on their last attack and start over", () => {
  sameAs(totals(run(11, attacks(5))), [100, 100, 100, 150, 100]);
  // The right punch adds 5 plus 55% bonus attack damage, and a long pause starts with the left again.
  sameAs(totals(run(875, [["AA"], ["AA"], ["AA"], ["AA", 2.5]])), [100, 127, 100, 100]);
  // Four stacks stun, and attacks during the lockout deal the smaller bonus.
  sameAs(totals(run(201, attacks(5)), "magic"), [0, 0, 0, 26, 10.4]);
});

test("empowered attacks after a cast use up their charges", () => {
  sameAs(totals(run(92, [["Q"], ["Q"], ["AA"], ["AA"], ["AA"]])).slice(2), [130, 130, 100]);
  // Three basic abilities ready the Power Chord, and Hymn of Valor as the last one makes it stronger. The Melody of Hymn of Valor adds 10.
  sameAs(totals(run(37, [["Q"], ["W"], ["E"], ["AA"], ["AA"]]), "magic").slice(3), [30, 0]);
  sameAs(totals(run(37, [["W"], ["E"], ["Q"], ["AA"], ["AA"]]), "magic").slice(3), [40, 0]);
});

test("Jhin fires a guaranteed critical strike with execute damage on the fourth attack", () => {
  const result = run(202, attacks(5));
  closeTo(result.openingStats.attacker.attackDamage, 104);
  // 104 x 150% plus 15% of the 312 health already lost.
  sameAs(totals(result), [104, 104, 104, 202.8, 104]);
});

test("Plasma grows with each hit and bursts on a full stack", () => {
  // The fifth hit adds 15% of the 422 health lost by then.
  sameAs(totals(run(145, attacks(6)), "magic"), [4, 5, 6, 7, 71.3, 4]);
  sameAs(totals(run(145, [["W"], ["AA"], ["WAIT", 5], ["AA"]]), "magic").slice(1), [6, 0, 4]);
  sameAs(totals(run(61, attacks(4)), "magic"), [10, 11.5, 13, 13]);
});

test("burns tick on their own over their full duration", () => {
  const bleed = totals(run(122, [["AA"], ["WAIT", 7]]));
  // 13 plus 30% of 36 bonus attack damage in four ticks.
  closeTo(bleed.reduce((sum, value) => sum + value, 0), 100 + 13 + 0.3 * (100 - champion(122).stats.attackDamage));
  closeTo(totals(run(63, [["Q"], ["WAIT", 5]])).reduce((sum, value) => sum + value, 0), 70 + 20);
  // The aura only starts after the third hit: 15 per second for 4 seconds.
  closeTo(totals(run(82, [...attacks(3), ["WAIT", 6]]), "magic").reduce((sum, value) => sum + value, 0), 60);
  closeTo(totals(run(82, [...attacks(2), ["WAIT", 6]]), "magic").reduce((sum, value) => sum + value, 0), 0);
});

test("marks are used by the next attack", () => {
  // Final Spark uses the mark for damage and leaves a new one.
  sameAs(totals(run(99, [["Q"], ["AA"], ["Q"], ["R"], ["AA"]]), "magic"), [80, 30, 80, 330, 30]);
});

test("options on a step change only that step", () => {
  const headshot = run(51, [["AA", 0.1, "normal", { passiveTrappedTarget: true }], ["AA", 0.1, "normal", { passiveNettedTarget: true }], ["AA"]]);
  closeTo(totals(headshot)[0], 100 + 60 + 35 + 0.3 * (100 - champion(51).stats.attackDamage));
  sameAs(totals(headshot).slice(1), [160, 100]);
  // Tentacle Smash deals 9 + 110% AD with 10% more, and later slams deal 50% and 25%.
  closeTo(totals(run(420, [["AA", 0.1, "normal", { passiveTentacleSlams: 3 }]]))[0], 100 + 119 * 1.1 * 1.75);
});

test("replaced attacks drop the normal attack damage", () => {
  const zeri = run(221, [["AA"], ["AA", 0.1, "normal", { passiveFullyCharged: true }]]);
  sameAs(totals(zeri, "physical"), [0, 0]);
  sameAs(totals(zeri, "magic"), [10, 85]);
  const corki = run(42, [["AA"], ["AA", 0.1, "crit"]]);
  sameAs(totals(corki, "true"), [20, 40]);
});

test("Yasuo doubles critical strike chance and turns the excess into attack damage", () => {
  const { attacker } = run(157, attacks(1), { own: true, items: [3031, 3031, 3031] }).openingStats;
  closeTo(attacker.critChance, 150);
  closeTo(attacker.attackDamage, champion(157).stats.attackDamage + 3 * 75 + 25);
});

test("passives of the target reduce or absorb damage", () => {
  // Void Shift stays for a moment after the first hit and is then gone.
  const malzahar = run(81, [["AA"], ["AA"], ["AA", 0.3]], { target: 90 });
  sameAs(malzahar.steps.map((step) => step.postMitigation.total), [10, 10, 100]);
  sameAs(totals(malzahar), [100, 100, 100]);
  sameAs(run(81, [["AA"]], { target: 90, targetInputs: { "champion:90:P:VoidShiftReady": false } }).steps.map((step) => step.postMitigation.total), [100]);
  closeTo(run(99, [["Q"]], { target: 38 }).steps[0].postMitigation.total, 72);
  // Granite Shield is 10% of 1000 health.
  const malphite = run(81, attacks(2), { target: 54 });
  sameAs(malphite.steps.map((step) => step.shieldAbsorbed), [100, 0]);
});

test("Shadow Assassin adds a share of the damage as magic damage", () => {
  const damage = totals(run(141, [["Q"]]))[0];
  closeTo(totals(run(141, [["Q"]], { inputs: { "champion:141:P:ShadowAssassin": true } }))[0], damage * 1.2);
});

const option = (parameters: Record<string, boolean | number>): Step => ["AA", 0.1, "normal", parameters];

test("Pantheon empowers the next basic ability after five attacks and casts", () => {
  sameAs(totals(run(80, [["Q"], ...attacks(4), ["W"], ["AA"], ["AA"]])), [111.4, 100, 100, 100, 100, 60, 120, 100]);
  sameAs(totals(run(80, [["Q"]], { inputs: { "champion:80:P:MortalWill": 5 } })), [172.8]);
});

test("pets attack on their own between steps", () => {
  // Two walkers deal 15 plus 20% bonus attack damage each, once per attack of theirs.
  const alone = totals(run(83, [["AA"], ["AA", 2]]));
  const helped = totals(run(83, [["AA"], ["AA", 2]], { inputs: { "champion:83:P:MistWalkers": 2 } }));
  closeTo(helped[0], alone[0]);
  assert.ok(helped[1] > alone[1]);
  sameAs(totals(run(143, [["AA"], ["AA", 2]], { inputs: { "champion:143:P:Plants": 1 } }), "magic"), [0, 15]);
  // Every plant after the first deals half damage, and inside the thicket they all deal 150%.
  sameAs(totals(run(143, [["AA"], ["AA", 2]], { inputs: { "champion:143:P:Plants": 3 } }), "magic"), [0, 30]);
  sameAs(totals(run(143, [["AA"], ["R"], ["AA", 2]], { inputs: { "champion:143:P:Plants": 1 } }), "magic"), [0, 200, 22.5]);
});

const summoned = (result: ReturnType<typeof run>, label: string) => result.steps.filter((step) => step.label === label).map((step) => step.preMitigation.total);

test("Daisy attacks after her cast, and every third attack is a shockwave", () => {
  const daisy = (delay: number, build: Build = {}, on = true) => summoned(run(427, [["R", 0, "normal", { passiveDaisyAttacks: on }], ["WAIT", delay]], build), "Daisy");
  // 0.975 attacks per second.
  sameAs(daisy(7.5), [70, 70, 90, 70, 70, 90, 70]);
  sameAs(daisy(1), []);
  sameAs(daisy(7.5, {}, false), []);
  // Recurve Bow adds 15 on hit to her attacks, but not to the shockwave.
  sameAs(daisy(3.5, { items: [1043] }), [85, 85, 90]);
  // She stops with the last step, and the attack knows which cast it belongs to.
  const result = run(427, [["R"], ["AA", 2]]);
  assert.equal(summoned(result, "Daisy").length, 1);
  assert.equal(result.steps.find((step) => step.label === "Daisy")!.causedBy, "s0");
});

test("the Maiden marks the target for the next attack or Mourning Mist", () => {
  const steps: Step[] = [["R"], ["WAIT", 2.2], ["AA"], ["AA", 0.1]];
  const magic = (result: ReturnType<typeof run>) => result.steps.filter((step) => step.label === "Basic Attack").map((step) => step.preMitigation.magic);
  // 2% of 1000 health, once per mark.
  sameAs(magic(run(83, steps)), [20, 0]);
  sameAs(magic(run(83, [["R", 0, "normal", { passiveMaidenOfTheMistAttacks: false }], ...steps.slice(1)])), [0, 0]);
  const mist = (delay: number) => run(83, [["R"], ["E", delay]]).steps.at(-1)!.preMitigation.magic;
  closeTo(mist(2.2) - mist(0.5), 20);
  // The two Mist Walkers she brings count without the setting, and never more than four.
  const walkers = (count: number, attacks: boolean) => run(83, [["R", 0, "normal", { passiveMaidenOfTheMistAttacks: attacks }], ["WAIT", 2.2]], { inputs: { "champion:83:P:MistWalkers": count } }).steps.at(-1)!.preMitigation.physical;
  assert.ok(walkers(0, false) > 0);
  closeTo(walkers(0, false), walkers(0, true));
  closeTo(walkers(2, true), 2 * walkers(0, true));
  closeTo(walkers(4, true), walkers(2, true));
});

test("Shaco's clone fights until it explodes, and then its boxes do", () => {
  const steps = (seconds: number, wait: number): Step[] => [["R", 0, "normal", { seconds }], ["WAIT", wait]];
  sameAs(summoned(run(35, steps(4, 4)), "Clone"), [60, 60]);
  sameAs(summoned(run(35, steps(4, 4), { items: [1043] }), "Clone").slice(0, 1), [60 + 0.6 * 15]);
  sameAs(summoned(run(35, steps(4, 4)), "Hallucinate"), [0, 150]);
  // Without a wait it explodes at once. The three boxes deal 25 each.
  const now = run(35, steps(0, 0.8));
  sameAs(summoned(now, "Hallucinate"), [150]);
  sameAs(summoned(now, "Clone"), []);
  sameAs(summoned(now, "Mini Boxes"), [75]);
  sameAs(summoned(run(35, [["R", 0, "normal", { passiveBoxesThatHit: 1 }], ["WAIT", 0.8]]), "Mini Boxes"), [25]);
  // They are gone after six seconds.
  assert.equal(summoned(run(35, steps(0, 20)), "Mini Boxes").length, 8);
});

test("Wukong's clone attacks, copies Crushing Blow and spins along", () => {
  sameAs(summoned(run(62, [["W"], ["WAIT", 20]]), "Clone"), [40, 40]);
  // Crushing Blow makes it attack at once, with 40% of the bonus damage, and lowers the armor for later hits.
  const bonus = run(62, [["Q"], ["AA"]]).steps.at(-1)!.preMitigation.total - 100;
  const blow = run(62, [["W"], ["Q", 0.1]], { armor: 100 });
  sameAs(summoned(blow, "Clone"), [40 + 0.4 * bonus]);
  const attack = (steps: Step[]) => run(62, steps, { armor: 100 }).steps.find((step) => step.label === "Basic Attack")!.postMitigation.total;
  closeTo(attack([["W"], ["AA", 0.1]]), 50);
  assert.ok(attack([["W"], ["Q", 0.1], ["AA", 0.1]]) > 50 + bonus / 2);
  // Both spin, and the clone does not attack meanwhile.
  const spin = run(62, [["W"], ["R", 0.1], ["WAIT", 1.9]]);
  const [own, copy] = ["Cyclone ", "Cyclone - Clone"].map((name) => spin.steps.filter((step) => step.label.startsWith(name) && step.label.includes("/") && (name.includes("-") || !step.label.includes("-"))).reduce((sum, step) => sum + step.preMitigation.total, 0));
  closeTo(copy, 0.4 * own);
  sameAs(summoned(spin, "Clone"), []);
});

test("attack speed counts items and the ratio of the champion", () => {
  const RECURVE_BOW = 1043;
  const speed = (id: number, bows: number) => run(id, [["AA"]], { items: Array<number>(bows).fill(RECURVE_BOW) }).openingStats.attacker.attackSpeed!;
  const each = items.get(RECURVE_BOW)!.stats.attackSpeedPercent / 100;
  assert.ok(each > 0);
  // Wukong starts at 0.69, but bonus attack speed is a share of 0.658. Shaco has one number for both.
  closeTo(speed(62, 0), 0.69);
  closeTo(speed(62, 6), 0.69 + 6 * each * 0.658);
  closeTo(speed(35, 6), champion(35).stats.attackSpeed * (1 + 6 * each));
  // So a clone attacks more often with items.
  const clone = (bows: number) => summoned(run(62, [["W"], ["WAIT", 20]], { items: Array<number>(bows).fill(RECURVE_BOW) }), "Clone").length;
  assert.equal(clone(0), 2);
  assert.ok(clone(6) > 2);
});

test("Dr. Mundo's ultimate turns missing health into base health, which raises his attack damage", () => {
  const attack = (steps: Step[], rank: number, ownHealth: number) => run(36, steps, { own: true, ownHealth, ranks: { R: rank } }).steps.at(-1)!.preMitigation.physical;
  const more = (rank: number, ownHealth: number) => attack([["R"], ["AA"]], rank, ownHealth) - attack([["AA"]], rank, ownHealth);
  const share = 0.02;
  // 300 of his 640 health is missing. Rank 3 adds 5% because the target is near.
  closeTo(more(1, 340), 300 * 0.15 * share);
  closeTo(more(3, 340), 300 * 0.3 * share);
  closeTo(more(1, 640), 0);
  // The detonation of Heart Zapper follows bonus health, so it stays the same.
  const zap = (steps: Step[]) => run(36, steps, { own: true, ownHealth: 340 }).steps.map((step) => step.preMitigation.magic).filter((damage) => damage > 0);
  assert.ok(zap([["W"], ["WAIT", 5]]).length > 1);
  sameAs(zap([["R"], ["W"], ["WAIT", 5]]), zap([["W"], ["WAIT", 5]]));
});

test("Volibear's ultimate gives bonus health that Frenzied Maul uses", () => {
  const maul = (steps: Step[], inputs = {}) => run(106, steps, { inputs }).steps.find((step) => step.label.startsWith("Frenzied Maul"))!.preMitigation.physical;
  closeTo(maul([["R"], ["W"]]) - maul([["W"]]), 175 * 0.06);
  closeTo(maul([["W"]], { "champion:106:R:Stormbringer": true }) - maul([["W"]]), 175 * 0.06);
  closeTo(maul([["R"], ["W"]], { "champion:106:R:Stormbringer": true }) - maul([["W"]]), 175 * 0.06);
  closeTo(maul([["R"], ["W", 12.5]]) - maul([["W"]]), 0);
});

test("max health gained during the combo raises current health too", () => {
  // Blunt Force Trauma deals 5, and 57.143% of the missing health share more. The missing 300 stays 300 when Dr. Mundo gains 45 health.
  const trauma = (steps: Step[]) => {
    const [plain, strong] = [steps, [...steps.slice(0, -1), ["E"], steps.at(-1)!] as Step[]].map((list) => run(36, list, { own: true, ownHealth: 340 }).steps.reduce((sum, step) => sum + step.preMitigation.physical, 0));
    return strong - plain;
  };
  closeTo(trauma([["AA"]]), 5 * (1 + 0.4 / 0.7 * 300 / 640));
  closeTo(trauma([["R"], ["AA"]]), 5 * (1 + 0.4 / 0.7 * 300 / 685));
});

test("Fizz takes a fixed amount off every separate hit", () => {
  const result = run(99, [["Q"], ["AA"]], { target: 105 });
  // The attack and the Illumination it sets off are two hits.
  sameAs(result.steps.map((step) => step.preMitigation.total - step.postMitigation.total), [4, 8]);
});

test("Rengar's trophies raise attack damage by their square", () => {
  const damage = (trophies: number) => run(107, [["AA"]], { own: true, items: [1038], inputs: { "champion:107:P:collected": trophies } }).openingStats.attacker.attackDamage;
  [0.01, 0.04, 0.09, 0.16, 0.25, 0.36].forEach((share, index) => closeTo(damage(index + 1) - damage(0), 40 * share));
});

test("kill thresholds finish a target that is low enough", () => {
  const center: Step = ["E", 0, "normal", { passiveReachesTheCenter: true }];
  assert.match(run(136, [center], { health: 60 }).lethalStepId ?? "", /^s0:tick:/);
  assert.ok(!run(136, [["E"]], { health: 60 }).lethalStepId);
  assert.ok(!run(136, [center], { health: 150 }).lethalStepId);
  assert.equal(run(221, [["AA"]], { health: 75 }).lethalStepId, "s0");
  assert.ok(!run(221, [["AA"]], { health: 90 }).lethalStepId);
  // Super Scorcher Breath kills below 6.5% only once enough stacks are collected.
  const smolder = (collected: number) => run(901, [["Q"]], { health: 170, inputs: { "champion:901:P:collected": collected } });
  assert.ok(!smolder(0).lethalStepId);
  assert.equal(smolder(225).lethalStepId, "s0");
});

test("Kai'Sa's Void Seeker applies its Plasma one stack at a time", () => {
  const plain = totals(run(145, [["W"]]))[0];
  const evolved = totals(run(145, [["W", 0.1, "normal", { passiveEvolved: true }]]))[0];
  assert.ok(evolved > plain);
  // Four stacks are up, so the first stack of Void Seeker bursts.
  assert.ok(totals(run(145, [...attacks(4), ["W"]]))[4] > plain);
});

test("Seraphine casts every third basic ability twice", () => {
  const damage = totals(run(147, [["Q"], ["W"], ["Q"], ["Q"]]));
  closeTo(damage[0], 60);
  assert.ok(damage[2] > 2 * damage[0] && damage[3] < damage[2]);
});

test("Kindred's third attack on a marked target bites", () => {
  const damage = totals(run(203, [["E"], ...attacks(4)], { inputs: { "champion:203:P:collected": 10 } }));
  sameAs(damage.slice(0, 3), [0, 100, 100]);
  assert.ok(damage[3] > 200);
  closeTo(damage[4], 100);
});

test("Kled falls back to his own health once Skaarl is gone", () => {
  const lethal = (steps: number, inputs = {}) => run(67, attacks(steps), { target: 240, targetInputs: inputs }).lethalStepId;
  const mounted = Number(lethal(30)?.slice(1)), onFoot = Number(lethal(30, { "champion:240:P:Dismounted": true })?.slice(1));
  assert.ok(mounted > onFoot + 5, `${mounted} against ${onFoot}`);
});

test("Aphelios's weapons change his attacks", () => {
  // Three returning chakrams add 15%, 13.5% and 12%.
  sameAs(totals(run(523, [option({ passiveInfernum: true }), option({ passiveChakrams: 3 }), option({})])), [110, 140.5, 100]);
});

test("Crescendum adds the damage the wiki lists for every number of chakrams", () => {
  const aphelios = read<ChampionDefinition>(`../public/data/${currentPatch}/champions/523.json`);
  const damage = aphelios.effectPrograms!.flatMap((program) => program.triggers).flatMap((trigger) => trigger.operations)
    .find((operation) => operation.type === "damage" && JSON.stringify(operation.formula).includes("passiveChakrams"));
  assert.ok(damage?.type === "damage");
  const listed = [0, 16, 30.5, 43.5, 55, 65, 73.5, 80.5, 86, 91, 96, 101, 106, 111, 116, 121, 126, 131, 136, 141, 146];
  listed.forEach((share, passiveChakrams) => closeTo(evaluateFormula(damage.formula, { championLevel: 1, spellRank: 1, effects: {}, named: {}, stats: { totalAttackDamage: 100 }, targetStats: {}, inputs: { passiveChakrams }, conditions: {} }), share));
});

test("Rell keeps the resistances she steals", () => {
  const magic = totals(run(526, attacks(3)), "magic");
  assert.ok(magic[1] > magic[0] && magic[2] > magic[1]);
});

test("Mel's Overwhelm kills through shields and health it covers", () => {
  const steps: Step[] = [["Q"], ["E"], ["AA"]];
  assert.ok(run(800, steps, { health: 300 }).lethalStepId);
  assert.ok(!run(800, steps, { health: 1000 }).lethalStepId);
});

const dealt = (result: ReturnType<typeof run>, count = result.steps.length) => result.steps.slice(0, count).map((step) => step.postMitigation.total);

test("every ability changes the result or says why it cannot", () => {
  const unsupported = read<Array<{ id: number }>>(`../public/data/${currentPatch}/champions.json`).flatMap(({ id }) =>
    read<ChampionDefinition>(`../public/data/${currentPatch}/champions/${id}.json`).spells.filter((spell) => spell.classification === "unsupported").map((spell) => `${id}:${spell.key}`));
  assert.deepEqual(unsupported, []);
});

test("an empowered attack can replace the plain attack, and a recast changes what it does", () => {
  const result = run(102, [["Q"], ["AA"], ["Q", 0.1, "normal", { cast: "dragon" }], ["AA"], ["AA"]]);
  sameAs(totals(result, "physical"), [0, 120, 0, 0, 100]);
  sameAs(totals(result, "true"), [0, 0, 0, 180, 0]);
});

test("the last charge of an empowered attack can deal more, and a recast takes the charges away", () => {
  // 10 plus 90% of 37 bonus attack damage, and 11% max health on the third attack.
  sameAs(totals(run(72, [["Q"], ...attacks(4)])).slice(0, 5), [0, 143.3, 143.3, 253.3, 100]);
  sameAs(totals(run(72, [["Q"], ["AA"], ["Q", 0.1, "normal", { cast: "recast" }], ["AA"]])).slice(0, 4), [0, 143.3, 153.3, 100]);
  // Each attack restarts the five seconds.
  sameAs(totals(run(72, [["Q"], ["AA"], ["AA", 4.9], ["AA", 4.9]])).slice(0, 1), [0]);
  closeTo(run(72, [["Q"], ["AA"], ["AA", 4.9], ["AA", 4.9]]).steps.filter((step) => step.label === "Basic Attack")[2].preMitigation.total, 253.3);
});

test("a caught axe keeps its charge and a dropped one is gone", () => {
  const result = totals(run(119, [["Q"], ["AA"], ["AA", 0.1, "normal", { passiveCatchesTheAxe: false }], ["AA"]]));
  assert.ok(result[1] > 100);
  closeTo(result[2], result[1]);
  closeTo(result[3], 100);
});

test("the target can block the first hit, dodge attacks and weaken the attacker", () => {
  sameAs(dealt(run(1, [["AA"], ["AA"], ["AA", 9]], { target: 201, targetInputs: { "champion:201:E:Unbreakable": true } })), [0, 65, 100]);
  sameAs(dealt(run(1, [["AA"], ["Q"], ["AA"]], { target: 895, targetInputs: { "champion:895:W:JubilantVeil": true } })), [0, 60, 0]);
  sameAs(dealt(run(1, [["AA"]], { target: 23, targetInputs: { "champion:23:W:MockingShout": true } })), [80]);
});

test("a magic shield lets physical damage through", () => {
  const result = run(1, [["AA"], ["Q"], ["W"], ["AA"]], { target: 25, targetInputs: { "champion:25:E:BlackShield": true } });
  sameAs(result.steps.map((step) => step.shieldAbsorbed), [0, 80, 20, 0]);
  sameAs(result.steps.map((step) => step.healthDamage), [100, 0, 50, 100]);
});

test("armor penetration can be permanent or last for a single hit", () => {
  closeTo(dealt(run(122, [["AA"]], { armor: 100 }))[0], 100 / 1.8);
  // An ability that is not learned yet does nothing.
  closeTo(dealt(run(122, [["AA"]], { armor: 100, ranks: { E: 0 } }))[0], 50);
  sameAs(dealt(run(41, [["AA"], ["AA", 0.1, "normal", { passiveKeg: true }], ["AA"]], { armor: 100 }), 3), [50, 175 / 1.6, 50]);
});

test("magic resist can be lowered by a share, but not by a cast that misses", () => {
  closeTo(dealt(run(30, [["W"], ["Q"]], { magicResist: 100 }))[1] / dealt(run(30, [["Q"]], { magicResist: 100 }))[0], 2 / 1.75);
  closeTo(dealt(run(30, [["W", 0.1, "miss"], ["Q"]], { magicResist: 100 }))[1], dealt(run(30, [["Q"]], { magicResist: 100 }))[0]);
});

test("a cooldown refund makes the other ability ready again", () => {
  const early = (steps: Step[]) => run(26, steps).steps.some((step) => step.id === `s${steps.length - 1}` && step.warnings.some((warning) => /before its modeled cooldown/.test(warning)));
  assert.equal(early([["Q"], ["Q"]]), true);
  assert.equal(early([["Q"], ["W"], ["Q"]]), false);
});

test("Warwick attacks faster against a low target, and twice as much against a very low one", () => {
  const speed = (steps: Step[], health: number) => run(19, steps, { own: true, health }).attackerStats.bonusAttackSpeed ?? 0;
  sameAs([speed([["AA"]], 1000), speed([["AA"]], 400), speed([["AA"]], 200), speed([["W"], ["AA"]], 1000), speed([["W"], ["AA"]], 200)], [0, 0.7, 1.4, 0.7, 1.4]);
  closeTo(speed([["AA"], ["WAIT", 2]], 200), 0);
});

test("changing stance takes the empowered attacks of the old stance away", () => {
  const magic = totals(run(77, [["R"], ["AA"], ["Q"], ["AA"]]), "magic");
  assert.ok(magic[1] > 0);
  closeTo(magic[3], 0);
});

test("a bleed, burn or poison that is still running stops at the kill", () => {
  const folder = `../public/data/${currentPatch}`;
  const target = read<ChampionDefinition>(`${folder}/champions/67.json`);
  const ticking = new Set<string>();
  for (const { id } of read<Array<{ id: number }>>(`${folder}/champions.json`)) {
    const attacker = read<ChampionDefinition>(`${folder}/champions/${id}.json`);
    for (const action of attacker.actions) {
      const simulated = (goesOn: boolean) => {
        const scenario = defaultScenario(currentPatch);
        Object.assign(scenario.attacker, { championId: id, level: 18, itemIds: [], runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: 1, W: 1, E: 1, R: 1 }, overrides: { attackDamage: 300, abilityPower: 300 } });
        Object.assign(scenario.defender, { championId: 67, level: 1, itemIds: [], runeIds: [], shardIds: [null, null, null], currentHealth: 1 });
        scenario.settings.continueAfterLethal = goesOn;
        scenario.combo = [{ id: "s0", actionId: action.id, kind: action.kind, key: action.key, delay: 0, enabled: true, outcome: "normal", parameters: {} }];
        return simulate(scenario, new Map([[67, target], [id, attacker]]), new Map(), new Map());
      };
      const stopped = simulated(false);
      if (!stopped.lethalStepId) continue;
      assert.equal(stopped.steps.at(-1)?.id, stopped.lethalStepId, `${attacker.name} ${action.key}`);
      if (simulated(true).steps.length > stopped.steps.length) ticking.add(`${attacker.name} ${action.key}`);
    }
  }
  // Without these the test would prove nothing.
  for (const name of ["Darius AA", "Naafiri Q", "Brand Q", "Teemo AA", "Twitch AA"]) assert.ok(ticking.has(name), name);
});

test("Zed's Death Mark repeats the damage dealt while the target is marked", () => {
  const share = 0.25;
  const steps: Step[] = [["AA"], ["R"], ["AA", 0.5], ["AA", 0.5], ["WAIT", 3], ["AA"]];
  // The mark goes off after 3 seconds, before the wait ends. Only the two attacks in between count, also when armor reduces them.
  for (const armor of [0, 100]) closeTo(totals(run(238, steps, { armor }), "physical")[4], 100 + 200 * share);
  closeTo(totals(run(238, [["R"], ["WAIT", 4]]))[1], 100);
  // An attack after the mark is not stored for anything.
  closeTo(totals(run(238, steps)).at(-1)!, 100);
});

test("Zoe's bubble puts the target to sleep, and the next hit wakes it with true damage", () => {
  const zoe = (steps: Step[], build: Build = {}) => run(142, steps, build);
  // Too early: the target is still drowsy, so the hit is normal and a later one wakes it.
  const early = zoe([["E"], ["AA", 0.5], ["AA", 1.2]]);
  assert.deepEqual(early.steps.map((step) => step.preMitigation.true > 0), [false, false, false, true]);
  // The extra damage repeats what the hit dealt after armor, up to the limit of 70.
  const [, attack, wake] = zoe([["E"], ["AA", 1.5]], { armor: 100 }).steps;
  closeTo(wake.postMitigation.true, Math.min(70, attack.postMitigation.total));
  closeTo(zoe([["E"], ["AA", 1.5]]).steps[2].healthDamage, 70);
  // Asleep, the target has 30% less magic resist.
  const ratio = (delay: number) => { const { preMitigation, postMitigation } = zoe([["E"], ["Q", delay]], { magicResist: 100 }).steps[1]; return postMitigation.magic / preMitigation.magic; };
  closeTo(ratio(0.5), 0.5);
  closeTo(ratio(1.5), 1 / 1.7);
  closeTo(ratio(4), 0.5);
  // The hit that wakes the target still profits, and the ones after it do not.
  const later = zoe([["E"], ["Q", 1.5], ["Q", 0.2]], { magicResist: 100 }).steps.at(-1)!;
  closeTo(later.postMitigation.magic / later.preMitigation.magic, 0.5);
  // The sleep ends after 3.65 seconds, but the true damage stays for one more second.
  assert.equal(zoe([["E"], ["AA", 4.5]]).steps.length, 3);
  assert.equal(zoe([["E"], ["AA", 5]]).steps.length, 2);
});

test("Shaco's attack from behind out of Deceive is always a critical strike", () => {
  const attack = (outcome: "normal" | "crit", behind: boolean, cast = true) => {
    const result = run(35, [...(cast ? [["Q"] as Step] : []), ["AA", 0.1, outcome, { passiveFromBehind: behind }]]);
    return { damage: totals(result).at(-1)!, crit: result.openingStats.attacker.critDamage / 100 };
  };
  const { crit } = attack("normal", false);
  const [plain, behind] = [attack("normal", false).damage, attack("normal", true, false).damage];
  const whole = plain + behind - 100;
  closeTo(attack("normal", true).damage, whole * (1 + 0.6 * (crit - 1)));
  // A critical strike by chance keeps its higher damage, and counts for the bonus damage of Deceive too.
  closeTo(attack("crit", true).damage, whole * crit);
  closeTo(attack("crit", false).damage, plain * crit);
  // Two-Shiv Poison breaks the invisibility, and the attack then has to follow within a quarter of a second.
  const afterPoison = (delay: number) => totals(run(35, [["Q"], ["E"], ["AA", delay]])).at(-1)!;
  closeTo(afterPoison(0.2), plain);
  closeTo(afterPoison(0.3), 100);
});

test("Varus's ultimate adds Blight stacks that a later ability detonates", () => {
  const magic = (wait: number) => totals(run(110, [["R"], ["WAIT", wait], ["E"]], { ranks: { W: 1 } }), "magic")[2];
  const [none, one, all] = [magic(0.1), magic(0.6), magic(2)];
  assert.ok(none < one);
  closeTo(all - none, 3 * (one - none));
});

test("Aphelios attacks with his weapons during his abilities", () => {
  const cast = (key: string, parameters: Record<string, boolean | number | string>) => totals(run(523, [[key, 0.1, "normal", parameters]]))[0];
  closeTo(cast("Q", { weapon: "infernum" }) - cast("Q", { weapon: "infernum", offHandAttack: false }), 100);
  const plain = cast("R", { weapon: "severum" });
  closeTo(plain, cast("R", { weapon: "crescendum" }));
  // The blast deals 50 plus 25% bonus attack damage more, and the attack 10%.
  closeTo(cast("R", { weapon: "infernum" }) - plain, 50 + 0.25 * run(523, [["AA"]]).openingStats.attacker.bonusAttackDamage + 10);
  // A critical strike of that attack deals up to 30% more, following the critical strike chance.
  const critical = (critChance: number, criticalHits: number) => totals(run(523, [["R", 0.1, "normal", { weapon: "severum", criticalHits }]], { critChance }))[0];
  closeTo(critical(100, 0), plain);
  closeTo(critical(0, 1), plain);
  const bonusCrit = run(523, [["AA"]]).openingStats.attacker.critDamage / 100 - 1;
  closeTo(critical(50, 1) - plain, 100 * 0.3 * 0.5 * bonusCrit);
  // The mark of Calibrum adds 15 plus 15% bonus attack damage to the next attack, and 50 more after the ultimate.
  const perMark = 15 + 0.15 * run(523, [["AA"]]).openingStats.attacker.bonusAttackDamage;
  const after = (key: string, parameters: Record<string, boolean | number | string>) => totals(run(523, [[key, 0.1, "normal", parameters], ["AA"], ["AA"]])).slice(1);
  sameAs(after("R", { weapon: "calibrum" }), [100 + perMark + 50, 100]);
  sameAs(after("Q", { weapon: "calibrum" }), [100 + perMark, 100]);
  const sentry = (criticalHits: number) => cast("Q", { weapon: "crescendum", sentryAttacks: 2, criticalHits });
  assert.ok(sentry(1) > sentry(0) && sentry(2) > sentry(1));
});

test("Aphelios's off-hand weapon joins his abilities", () => {
  const cast = (parameters: Record<string, boolean | number | string>) => run(523, [["Q", 0.1, "normal", parameters], ["AA"]]);
  const perMark = 15 + 0.15 * run(523, [["AA"]]).openingStats.attacker.bonusAttackDamage;
  // Onslaught starts with the off-hand weapon, so two of three attacks are Infernum's or Calibrum's.
  const onslaught = (severumOffHand: string) => totals(cast({ weapon: "severum", severumAttacks: 3, severumOffHand }));
  closeTo(onslaught("infernum")[0] / onslaught("gravitum")[0], (2 * 1.1 + 1) / 3);
  sameAs([onslaught("gravitum")[1], onslaught("calibrum")[1]], [100, 100 + 2 * perMark]);
  const sentry = (sentryOffHand: string) => totals(cast({ weapon: "crescendum", sentryAttacks: 2, sentryOffHand }));
  closeTo(sentry("infernum")[0] / sentry("severum")[0], 1.1);
  closeTo(sentry("calibrum")[1], 100 + 2 * perMark);
  closeTo(totals(cast({ weapon: "infernum", infernumOffHand: "calibrum" }))[1], 100 + perMark);
  closeTo(totals(cast({ weapon: "infernum", infernumOffHand: "calibrum", offHandAttack: false }))[1], 100);
});

test("Yasuo's critical strikes ignore bonus armor after his ultimate", () => {
  // Vayne has 23 armor of her own at level 1, so 100 of the 123 is bonus armor.
  const own = run(157, [["AA"]]).openingStats.defender.baseArmor!;
  const { steps } = run(157, [["AA", 0.1, "crit"], ["R"], ["AA", 0.1, "crit"], ["AA"], ["Q", 0.1, "normal", { criticalHits: 1 }], ["AA", 15, "crit"]], { armor: own + 100 });
  const taken = (index: number) => steps[index].postMitigation.physical / steps[index].preMitigation.physical;
  const [full, pierced] = [100 / (200 + own), 100 / (100 + own + 40)];
  closeTo(taken(0), full);
  closeTo(taken(2), pierced);
  closeTo(taken(3), full);
  closeTo(taken(4), pierced);
  closeTo(taken(5), full);
});

test("Rell's lance destroys shields before it deals damage", () => {
  // Malphite starts with his shield.
  const shielded = { target: 54 };
  assert.ok(run(526, [["AA"]], shielded).steps[0].shieldAbsorbed > 0);
  assert.equal(run(526, [["Q"]], shielded).steps[0].shieldAbsorbed, 0);
  assert.ok(run(526, [["Q", 0.1, "miss"], ["AA"]], shielded).steps[1].shieldAbsorbed > 0);
});

test("Azir's soldiers add up and weaken on-hit effects", () => {
  const stab = (sandSoldiers: number, items: number[] = []) => totals(run(268, [["AA", 0.1, "normal", { passiveSandSoldierAttacks: true, sandSoldiers }]], { items }))[0];
  // Every soldier after the first deals 25%.
  sameAs([stab(1), stab(2), stab(3)], [50, 62.5, 75]);
  // On-hit effects deal half their damage in this patch, and so do items that work with attacks.
  const extra = (item: number, soldier: boolean) => {
    const hit = (items: number[]) => totals(run(268, [["AA", 0.1, "normal", { passiveSandSoldierAttacks: soldier, passiveMomentum: 100 }]], { items }))[0];
    return hit([item]) - hit([]);
  };
  for (const item of [1043, 3742]) {
    assert.ok(extra(item, false) > 0);
    closeTo(extra(item, true), extra(item, false) * 0.5);
  }
});

/** Bonus attack speed at the end of these casts and hits, without that of levels. */
function speedAfter(championId: number, events: Array<[at: number, event: "cast" | "ability-hit" | "basic-attack-hit", key: string, parameters?: Record<string, boolean | string>, values?: Record<string, number>]>, until: number) {
  const { attacker, defender } = run(championId, [["AA"]]).openingStats;
  const state = createEffectRuntimeState();
  const fire = (event: EffectEvent, timestamp: number, key?: string, parameters = {}, eventValues = {}) => executeEffectEvent(champion(championId).effectPrograms, state, {
    event, timestamp, side: "attacker", sourceId: key && `champion:${championId}:${key}`, hit: true, attacker, defender, targetCurrentHealth: 1000, targetId: 67, ranks: { Q: 1, W: 1, E: 1, R: 1 }, level: 1, inputs: {}, eventValues,
    action: { id: "s", actionId: "s", kind: key === "AA" ? "attack" : "ability", key: key ?? "", delay: 0, enabled: true, outcome: "normal", parameters },
  });
  fire("scenario-start", 0);
  for (const [at, event, key, parameters, values] of events) {
    expireRuntimeState(state, at);
    fire(event, at, key, parameters, values);
  }
  expireRuntimeState(state, until);
  return applyRuntimeStatModifiers(attacker, state, "attacker", until).bonusAttackSpeed! - attacker.bonusAttackSpeed!;
}

test("Briar's ultimate starts a Blood Frenzy that does not end", () => {
  closeTo(speedAfter(233, [[0, "cast", "W"]], 4.9), 0.55);
  closeTo(speedAfter(233, [[0, "cast", "W"]], 5.1), 0);
  closeTo(speedAfter(233, [[0, "cast", "R"]], 60), 0.55);
  // They are the same frenzy, so they never add up and W does not cut it short.
  closeTo(speedAfter(233, [[0, "cast", "W"], [1, "cast", "R"]], 2), 0.55);
  closeTo(speedAfter(233, [[0, "cast", "R"], [1, "cast", "W"]], 20), 0.55);
});

test("hits make the attack speed of Kennen and Zeri last longer", () => {
  const crit = (at: number, critShare: number): [number, "basic-attack-hit", string, Record<string, never>, Record<string, number>] => [at, "basic-attack-hit", "AA", {}, { critShare }];
  closeTo(speedAfter(85, [[0, "cast", "E"], crit(3, 0)], 4.5), 0);
  closeTo(speedAfter(85, [[0, "cast", "E"], crit(3, 1)], 4.9), 0.4);
  closeTo(speedAfter(85, [[0, "cast", "E"], crit(3, 1)], 5.1), 0);
  // It never has more left than the full four seconds.
  closeTo(speedAfter(85, [[0, "cast", "E"], crit(0.5, 1), crit(0.5, 1)], 4.6), 0);
  closeTo(speedAfter(221, [[0, "ability-hit", "R"]], 5.1), 0);
  closeTo(speedAfter(221, [[0, "ability-hit", "R"], [4, "ability-hit", "Q"]], 7.4), 0.3);
  closeTo(speedAfter(221, [[0, "ability-hit", "R"], [4, "ability-hit", "Q"]], 7.6), 0);
  closeTo(speedAfter(221, [[0, "ability-hit", "R"], [4, "basic-attack-hit", "AA"]], 5.1), 0);
  closeTo(speedAfter(221, [[0, "ability-hit", "R"], [4, "basic-attack-hit", "AA", { passiveFullyCharged: true }]], 7.4), 0.3);
});

test("Zeri turns attack speed above the cap into attack damage", () => {
  const { attacker } = run(221, [["AA"]], { own: true, items: [3046, 3046, 3046] }).openingStats;
  const excess = attacker.bonusAttackSpeed! - (1.5 - 0.658) / 0.625;
  assert.ok(excess > 0);
  const plain = run(221, [["AA"]], { own: true }).openingStats.attacker.attackDamage;
  closeTo(attacker.attackDamage - plain, 60 * excess);
  // Her ultimate raises the attack speed and the cap, and leaves the attack damage as it is.
  const burst = totals(run(221, [["Q"], ["R"], ["Q"]], { own: true, items: [3046, 3046, 3046] }));
  closeTo(burst[0], burst[2]);
});

test("items respond to Zeri's Q as they do to an attack", () => {
  const labels = (key: string, item: number) => JSON.stringify(run(221, [[key], ["AA"]], { items: [item] }).steps.map((step) => step.triggers.filter((trigger) => trigger.source === "item" && trigger.preMitigation.total > 0).length));
  // Q does not ready Sheen, W does.
  assert.equal(labels("Q", 3057), "[0,0]");
  assert.notEqual(labels("W", 3057), "[0,0]");
  // Luden's Echo waits for an ability.
  const ludens = (key: string) => run(221, [[key], ["WAIT", 3]], { items: [6655] }).steps.some((step) => /Luden|Echo/i.test(JSON.stringify(step.triggers)));
  assert.ok(ludens("W") && !ludens("Q"));
  // Lightning Rounds, one of her own effects, still answers to the ability.
  assert.ok(totals(run(221, [["E"], ["Q"]]))[1] > totals(run(221, [["Q"]]))[0]);
});

test("Malzahar's Q and R keep his visions going", () => {
  const ticks = (steps: Step[]) => run(90, steps).steps.filter((step) => step.label.startsWith("Malefic Visions") || (step as { causedBy?: string }).causedBy === "s0");
  const [alone, refreshed] = [ticks([["E"]]), ticks([["E"], ["Q", 2]])];
  assert.equal(alone.filter((step) => step.preMitigation.total > 0).length, 16);
  assert.equal(refreshed.filter((step) => step.preMitigation.total > 0).length, 24);
  assert.equal(new Set(refreshed.map((step) => step.id)).size, refreshed.length);
  closeTo(refreshed.at(-1)!.timestamp, 6.1);
  closeTo(refreshed.at(-1)!.preMitigation.magic, 5);
  // Visions that already ended stay gone.
  assert.equal(ticks([["E"], ["Q", 5]]).filter((step) => step.preMitigation.total > 0).length, 16);
});

test("Lillia's lullaby only adds damage once the target sleeps", () => {
  // Drowsy for 1.5 seconds first, then asleep.
  sameAs(totals(run(876, [["R"], ["AA", 1], ["AA", 0.6], ["AA", 0.1]]), "magic"), [0, 0, 100, 0]);
  sameAs(totals(run(876, [["R"], ["AA", 4]]), "magic"), [0, 0]);
});

test("Hecarim's charge replaces the attack and grows with the chosen distance", () => {
  const charge = (distance: number, outcome: "normal" | "crit" = "normal", wait = 0.1) => {
    const result = run(120, [["E", 0.1, "normal", { chargePercent: distance }], ["AA", wait, outcome], ["AA"]]);
    return { damage: totals(result), stats: result.openingStats.attacker };
  };
  const { damage: near, stats } = charge(0);
  const least = 30 + 0.5 * stats.bonusAttackDamage;
  sameAs(near, [0, least, 100]);
  sameAs(charge(50).damage, [0, least * 1.5, 100]);
  sameAs(charge(100).damage, [0, least * 2, 100]);
  // A critical strike adds what it adds to a plain attack.
  closeTo(charge(0, "crit").damage[1], least + 100 * (stats.critDamage / 100 - 1));
  // The charge is gone after four seconds.
  sameAs(charge(100, "normal", 4.1).damage, [0, 100, 100]);
});

test("Zac's second strike replaces the attack without on-hit effects or critical strikes", () => {
  const recurveBow = 1043;
  const plain = totals(run(154, [["AA"]], { items: [recurveBow] }))[0];
  assert.ok(plain > 100, "the item adds on-hit damage");
  for (const outcome of ["normal", "crit"] as const) {
    const [first, second, after] = totals(run(154, [["Q"], ["AA", 0.1, outcome], ["AA"]], { items: [recurveBow] }));
    closeTo(first, second);
    closeTo(after, plain);
  }
  // The next attack of another champion's empowered attack still applies them.
  assert.ok(totals(run(120, [["E"], ["AA"]], { items: [recurveBow] }))[1] > totals(run(120, [["E"], ["AA"]]))[1]);
});

test("Hemoplague raises its own damage at the end but no true damage", () => {
  const result = run(8, [["R"], ["AA"], ["WAIT", 5]]);
  closeTo(result.steps.flatMap((step) => step.postMitigation.magic).reduce((sum, value) => sum + value, 0), 165 + 0.77 * result.openingStats.attacker.abilityPower);
  closeTo(result.steps[1].postMitigation.physical, 110);
});

test("Void Surge strikes critically and applies on-hit effects", () => {
  const recurveBow = 1043;
  const surge = (criticalHits: number, itemIds: number[] = []) => run(200, [["Q", 0.1, "normal", { criticalHits }]], { items: itemIds });
  const plain = surge(0);
  closeTo(totals(plain)[0], 12 + 105);
  closeTo(totals(surge(1))[0], 117 * plain.openingStats.attacker.critDamage / 100);
  const bow = totals(run(200, [["AA"]], { items: [recurveBow] }))[0] - 100;
  assert.ok(bow > 0);
  closeTo(totals(surge(0, [recurveBow]))[0], 117 + bow);
});

test("critical strikes of Vi's and Viktor's empowered attacks", () => {
  const vi = (outcome: "normal" | "crit") => run(254, [["E"], ["AA", 0.1, outcome]]);
  closeTo(totals(vi("normal"))[1], 10 + 110);
  closeTo(totals(vi("crit"))[1], 120 + 100 * (vi("crit").openingStats.attacker.critDamage / 100 - 1));
  const viktor = (outcome: "normal" | "crit") => totals(run(112, [["Q"], ["AA", 0.1, outcome]]), "magic")[1];
  closeTo(viktor("normal"), 120);
  closeTo(viktor("crit"), 120);
});

test("Gatling Gun reaches its full resistance reduction after four ticks", () => {
  const share = (wait: number) => { const { preMitigation, postMitigation } = run(42, [["E"], ["AA", wait]], { armor: 100 }).steps.find((step) => step.label === "Basic Attack")!; return postMitigation.physical / preMitigation.physical; };
  assert.ok(share(0.3) < share(0.8));
  closeTo(share(1.1), 100 / 188);
});

test("attack speed shortens Yone's cooldowns down to their limit, and ability haste does not", () => {
  const recurveBow = 1043;
  /** Seconds until the ability is ready, read from the warning of a second cast right away. */
  const cooldown = (key: string, itemIds: number[]) => {
    const result = run(777, [[key], [key, 0]], { items: itemIds });
    const early = result.steps.at(-1)!.warnings.map((text) => /used ([\d.]+) seconds before/.exec(text)).find(Boolean);
    return { seconds: Number(early![1]), speed: result.openingStats.attacker.bonusAttackSpeed! };
  };
  const { seconds, speed } = cooldown("W", [recurveBow]);
  assert.ok(speed > 0 && speed < 0.9);
  closeTo(seconds, 14 * (1 - 0.6 * speed));
  const fast = Array.from({ length: 6 }, () => 3085);
  assert.ok(cooldown("W", fast).speed > 1.2);
  closeTo(cooldown("W", fast).seconds, 6);
  closeTo(cooldown("Q", fast).seconds, 4 / 3);
});

test("Xin Zhao's charge gives attack speed that grows with his other attack speed", () => {
  const speed = (steps: Step[], itemIds: number[] = []) => run(5, steps, { items: itemIds });
  for (const itemIds of [[], [1043, 1058]]) {
    const before = speed([["E"]], itemIds).openingStats.attacker;
    // Patch 16.16 gives 1% per 5% bonus attack speed, and patch 16.24 per 4%.
    const gained = speed([["E"]], itemIds).attackerStats.bonusAttackSpeed! - before.bonusAttackSpeed!;
    closeTo(gained, 0.38 + 0.001 * before.abilityPower + before.bonusAttackSpeed! / 5);
  }
});
