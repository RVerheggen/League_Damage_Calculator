import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { passiveCatalog, passivesWithoutDamage } from "../scripts/passive-catalog";
import { bonus, compilePassive } from "../scripts/passive-effects";
import { defaultScenario } from "../src/features/calculator/defaults";
import { evaluateFormula } from "../src/domain/formula";
import type { ChampionDefinition, ItemDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";

const read = <T,>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const champion = (id: number) => read<ChampionDefinition>(`./fixtures/16.16/champions/${id}.json`);
const items = new Map(read<ItemDefinition[]>("./fixtures/16.16/items.json").map((item) => [item.id, item]));
const closeTo = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not close to ${expected}`);

type Step = [key: string, delay?: number, outcome?: "normal" | "miss" | "crit", parameters?: Record<string, boolean | number>];
type Build = { inputs?: Record<string, boolean | number>; targetInputs?: Record<string, boolean | number>; target?: number; items?: number[]; own?: boolean; health?: number };
/** Level 1 with 100 attack damage against 1000 health without resistances, so every number can be checked by hand. */
function run(championId: number, steps: Step[], build: Build = {}) {
  const target = build.target ?? 67;
  const scenario = defaultScenario("16.16");
  Object.assign(scenario.attacker, { championId, level: 1, itemIds: build.items ?? [], runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: 1, W: 1, E: 1, R: 1 }, inputs: build.inputs ?? {}, overrides: build.own ? {} : { attackDamage: 100, abilityPower: 0 } });
  Object.assign(scenario.defender, { championId: target, level: 1, itemIds: [], runeIds: [], shardIds: [null, null, null], inputs: build.targetInputs ?? {}, currentHealth: build.health, overrides: { maxHealth: 1000, armor: 0, magicResist: 0 } });
  scenario.settings.continueAfterLethal = true;
  scenario.combo = steps.map(([key, delay = 0.1, outcome = "normal", parameters = {}], index) => ({ id: `s${index}`, actionId: `unresolved:${key}`, kind: key === "AA" ? "attack" : key === "WAIT" ? "wait" : "ability", key, delay, enabled: true, outcome, parameters }));
  return simulate(scenario, new Map([championId, target].map((id) => [id, champion(id)])), items, new Map());
}
const totals = (result: ReturnType<typeof run>, type: "physical" | "magic" | "true" | "total" = "total") => result.steps.map((step) => step.preMitigation[type]);
const sameAs = (actual: number[], expected: number[]) => { assert.equal(actual.length, expected.length); actual.forEach((value, index) => closeTo(value, expected[index])); };
const attacks = (count: number): Step[] => Array.from({ length: count }, () => ["AA"]);

test("every champion passive is either modeled from patch data or has a reason why it cannot matter", () => {
  const folder = new URL("../public/data/16.24/", import.meta.url);
  assert.ok(existsSync(folder));
  const listed = read<Array<{ id: number }>>("../public/data/16.24/champions.json").map((entry) => entry.id);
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
  // Three basic abilities ready the Power Chord, and Hymn of Valor as the last one makes it stronger.
  sameAs(totals(run(37, [["Q"], ["W"], ["E"], ["AA"], ["AA"]]), "magic").slice(3), [20, 0]);
  sameAs(totals(run(37, [["W"], ["E"], ["Q"], ["AA"], ["AA"]]), "magic").slice(3), [30, 0]);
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
  sameAs(totals(run(143, [["AA"], ["AA", 2]], { inputs: { "champion:143:P:Plants": 2 } }), "magic"), [0, 30]);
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
  assert.equal(run(136, [center], { health: 60 }).lethalStepId, "s0");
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
  const aphelios = read<ChampionDefinition>("../public/data/16.24/champions/523.json");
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
