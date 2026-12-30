import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { defaultScenario } from "../src/features/calculator/defaults";
import type { ChampionDefinition, ComboAction, ItemDefinition, RuneDefinition, SummonerSpellDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";

const read = <T,>(name: string) => JSON.parse(readFileSync(new URL(`./fixtures/16.16/${name}.json`, import.meta.url), "utf8")) as T;
const byId = <T extends { id: number }>(name: string) => new Map(read<T[]>(name).map((entry) => [entry.id, entry]));
const items = byId<ItemDefinition>("items");
const runes = byId<RuneDefinition>("runes");
const spells = byId<SummonerSpellDefinition>("summoner-spells");
const [VAYNE, ZOE, VARUS, KATARINA, SINGED] = [67, 142, 110, 55, 27];
const champions = new Map([VAYNE, ZOE, VARUS, KATARINA, SINGED].map((id) => [id, read<ChampionDefinition>(`champions/${id}`)]));
const [CLEANSE, EXHAUST, FLASH, HEAL, SMITE, IGNITE, BARRIER] = [1, 3, 4, 7, 11, 14, 21];

type Step = ["AA" | "Q" | "W" | "E" | "R" | "WAIT", number?, ComboAction["parameters"]?] | [number, number?, "defender"?];
type Build = { items?: number[]; runes?: number[]; ap?: number; health?: number; inputs?: Record<string, boolean | number>; resist?: number; level?: number; ranks?: Record<"Q" | "W" | "E" | "R", number> };

/** 100 attack damage at level 1 against 2000 health without resistances. */
function run(championId: number, steps: Step[], build: Build = {}, target: Build = {}, used = spells) {
  const scenario = defaultScenario("16.16");
  Object.assign(scenario.attacker, { championId, level: build.level ?? 1, itemIds: build.items ?? [], runeIds: build.runes ?? [], abilityRanks: build.ranks ?? { Q: 1, W: championId === ZOE ? 1 : 0, E: 0, R: 0 }, inputs: build.inputs ?? {}, overrides: { attackDamage: 100, abilityPower: build.ap ?? 0 } });
  Object.assign(scenario.defender, { championId: VAYNE, level: 1, itemIds: target.items ?? [], runeIds: target.runes ?? [], currentHealth: target.health ?? null, inputs: target.inputs ?? {}, overrides: { maxHealth: 2000, armor: target.resist ?? 0, magicResist: target.resist ?? 0 } });
  scenario.settings.continueAfterLethal = true;
  scenario.combo = steps.map(([key, delay = 0, extra], index): ComboAction => {
    const rest = { id: `s${index}`, delay, enabled: true, outcome: "normal" as const };
    if (typeof key === "number") return { ...rest, kind: "summoner", actionId: `summoner:${key}`, key: spells.get(key)!.name, parameters: {}, ...(extra === "defender" ? { caster: "defender" as const } : {}) };
    return { ...rest, kind: key === "AA" ? "attack" : key === "WAIT" ? "wait" : "ability", actionId: `unresolved:${key}`, key, parameters: (extra ?? {}) as ComboAction["parameters"] };
  });
  return simulate(scenario, champions, items, runes, used);
}
const closeTo = (actual: number, expected: number, label = "") => assert.ok(Math.abs(actual - expected) < 0.01, `${label} ${actual} is not close to ${expected}`);
const total = (result: ReturnType<typeof run>) => result.steps.reduce((sum, step) => sum + step.healthDamage, 0);
const of = (result: ReturnType<typeof run>, id: string) => result.steps.filter((step) => step.id === id || step.causedBy === id).reduce((sum, step) => sum + step.healthDamage, 0);
const step = (result: ReturnType<typeof run>, id: string) => result.steps.find((entry) => entry.id === id)!;
const left = (result: ReturnType<typeof run>) => result.steps.at(-1)!.targetHealth;

test("Ignite deals its true damage in five ticks, starting with the cast", () => {
  const result = run(VAYNE, [[IGNITE], ["WAIT", 5]], {}, { resist: 100 });
  const ticks = result.steps.filter((entry) => entry.causedBy === "s0");
  assert.deepEqual(ticks.map((entry) => Number(entry.timestamp.toFixed(3))), [0, 1.056, 2.112, 3.168, 4.224]);
  ticks.forEach((tick) => closeTo(tick.postMitigation.true, 14));
  closeTo(total(result), 70);
  // 20 more for levels 2 to 5 and 25 more from level 6 on.
  closeTo(total(run(VAYNE, [[IGNITE]], { level: 11 })), 70 + 4 * 20 + 6 * 25);
});

/** Without cooldowns, as if another champion used the same spell. */
const quick = new Map([...spells].map(([id, spell]) => [id, { ...spell, cooldown: 0 }]));

test("a second Ignite replaces what is left of the first", () => {
  const result = run(VAYNE, [[IGNITE], [IGNITE, 2]], {}, {}, quick);
  closeTo(total(result), 2 * 14 + 70);
  closeTo(step(run(VAYNE, [[IGNITE], [IGNITE, 2]]), "s1").waited ?? 0, 178);
});

test("Smite deals 40 to a champion, has two charges and a spell shield stops it", () => {
  const twice = run(VAYNE, [[SMITE], [SMITE, 15], [SMITE, 15]]);
  closeTo(total(twice), 120);
  assert.deepEqual(twice.steps.map((entry) => entry.waited), [undefined, undefined, 60]);
  assert.equal(run(VAYNE, [[SMITE], [SMITE, 5]]).steps[1].waited, 10);
  const shielded = { items: [3102] };
  closeTo(total(run(VAYNE, [[SMITE], [SMITE]], {}, shielded)), 40);
  closeTo(total(run(VAYNE, [[IGNITE]], {}, shielded)), 70);
});

test("summoner spell haste shortens cooldowns, but not the time between two Smites", () => {
  const [IONIAN_BOOTS, COSMIC_INSIGHT] = [3158, 8347];
  const wait = (steps: Step[], build: Build = {}, target: Build = {}) => run(VAYNE, steps, build, target).steps.at(-1)!.waited ?? 0;
  const again: Step[] = [[FLASH], [FLASH]];
  closeTo(wait(again), 300);
  closeTo(wait(again, { items: [IONIAN_BOOTS] }), 272.73);
  closeTo(wait(again, { items: [IONIAN_BOOTS], runes: [COSMIC_INSIGHT] }), 234.38);
  closeTo(wait([[SMITE], [SMITE]], { items: [IONIAN_BOOTS] }), 15);
  closeTo(wait([[SMITE], [SMITE, 15], [SMITE, 15]], { items: [IONIAN_BOOTS] }), 90 / 1.1 - 30);
  // Only the boots of the one who casts it count.
  const barrier: Step[] = [[BARRIER, 0, "defender"], [BARRIER, 0, "defender"]];
  closeTo(wait(barrier, { items: [IONIAN_BOOTS] }), 180);
  closeTo(wait(barrier, {}, { items: [IONIAN_BOOTS] }), 163.64);
});

test("damage bonuses leave summoner spells alone, except First Strike", () => {
  // Coup de Grace: 8% more below 40% health.
  const low = { health: 700 };
  const [plain, bonus] = [[], [8014]].map((page) => run(VAYNE, [[IGNITE], [SMITE], ["AA"]], { runes: page }, low));
  closeTo(of(plain, "s0") + of(plain, "s1"), 110);
  closeTo(of(bonus, "s0") + of(bonus, "s1"), 110);
  assert.ok(of(bonus, "s2") > 105);
  closeTo(of(run(VAYNE, [[SMITE]], { runes: [8369] }), "s0"), 40 * 1.07);
});

test("Exhaust of the target lowers physical and magic damage for three seconds", () => {
  const result = run(VAYNE, [[EXHAUST, 0, "defender"], ["AA"], [SMITE], ["AA", 2.5], ["AA", 1]]);
  closeTo(of(result, "s1"), 65);
  closeTo(of(result, "s2"), 40);
  closeTo(of(result, "s3"), 65);
  closeTo(of(result, "s4"), 100);
  assert.equal(step(result, "s0").label, "Target's Exhaust");
});

test("Barrier absorbs damage and ends after two and a half seconds", () => {
  const result = run(VAYNE, [[BARRIER, 0, "defender"], ["AA"], ["AA"]]);
  assert.deepEqual([of(result, "s1"), of(result, "s2")], [0, 100]);
  closeTo(of(run(VAYNE, [[BARRIER, 0, "defender"], ["AA", 2.6]]), "s1"), 100);
});

test("Heal gives health back once, less after another Heal or with wounds, and never above the maximum", () => {
  const damaged = { health: 1000 };
  closeTo(left(run(VAYNE, [[HEAL, 0, "defender"]], {}, damaged)), 1080);
  closeTo(left(run(VAYNE, [[HEAL, 0, "defender"], [HEAL, 1, "defender"]], {}, damaged, quick)), 1120);
  closeTo(left(run(VAYNE, [[HEAL, 0, "defender"]], {}, { health: 1950 })), 2000);
  // Executioner's Calling wounds for 40%, but only after physical damage and for three seconds.
  closeTo(left(run(VAYNE, [["AA"], [HEAL, 1, "defender"]], { items: [3123] }, damaged)), 900 + 48);
  closeTo(left(run(VAYNE, [["AA"], [HEAL, 3.1, "defender"]], { items: [3123] }, damaged)), 980);
  closeTo(left(run(VAYNE, [["AA"], [HEAL, 1, "defender"]], { items: [3165] }, damaged)), 980);
});

test("abilities that wound lower the healing of Heal", () => {
  const ranks = { Q: 1, W: 0, E: 1, R: 1 };
  const healed = (championId: number, steps: Step[]) => {
    const result = run(championId, [...steps.slice(0, -1), [HEAL, steps.at(-1)![1], "defender"], ["WAIT", 10]], { ranks }, { health: 1000 });
    assert.ok(total(result) > 0);
    return left(result) - 1000 + total(result);
  };
  closeTo(healed(VARUS, [["E"], ["WAIT", 1]]), 48);
  closeTo(healed(VARUS, [["E"], ["WAIT", 6]]), 80);
  closeTo(healed(KATARINA, [["R"], ["WAIT", 1]]), 48);
  closeTo(healed(KATARINA, [["R"], ["WAIT", 10]]), 80);
  // Poison Trail only wounds while Insanity Potion lasts.
  closeTo(healed(SINGED, [["R"], ["Q"], ["WAIT", 1]]), 48);
  closeTo(healed(SINGED, [["Q"], ["WAIT", 1]]), 80);
});

test("Cleanse ends Ignite and Exhaust but leaves the wounds", () => {
  const result = run(VAYNE, [[IGNITE], [CLEANSE, 1.5, "defender"], [HEAL, 1, "defender"]], {}, { health: 1000 });
  closeTo(total(result), 28);
  closeTo(left(result), 1000 - 28 + 48);
  closeTo(of(run(VAYNE, [[EXHAUST, 0, "defender"], [CLEANSE], ["AA"]]), "s2"), 100);
});

test("Ignite counts for runes that wait for hits, and Smite does not", () => {
  const electrocuted = (spell: number) => run(VAYNE, [["AA"], [spell], ["AA"]], { runes: [8112] }).steps.some((entry) => JSON.stringify(entry.triggers).includes('"Electrocute","kind":"damage"'));
  assert.equal(electrocuted(IGNITE), true);
  assert.equal(electrocuted(SMITE), false);
  // Two stacks of Conqueror are worth 2 x 1.08 attack damage at level 1.
  closeTo(of(run(VAYNE, [[IGNITE], ["AA"]], { runes: [8010] }), "s1"), 100 + 2 * 1.08);
  closeTo(of(run(VAYNE, [[SMITE], ["AA"]], { runes: [8010] }), "s1"), 100);
  // Only basic attacks of ranged champions give a single stack. An ability gives them two.
  const added = (page: number[]) => of(run(ZOE, [["Q"], ["AA"]], { runes: page }), "s1");
  closeTo(added([8010]) - added([]), 2 * 1.08);
});

test("every summoner spell of Zoe also throws three bolts", () => {
  const result = run(ZOE, [[FLASH], [IGNITE, 1]], { ap: 100 });
  // Three bolts of 15 + 10% ability power.
  closeTo(of(result, "s0"), 75);
  closeTo(of(result, "s1"), 75 + 70);
  assert.equal(step(result, "s0:W").warnings.length, 0);
  closeTo(total(run(VAYNE, [[FLASH]])), 0);
  // The first bolt also uses up the bonus of her passive that Q left behind.
  const [alone, before] = [run(ZOE, [["Q"]]), run(ZOE, [["Q"], [FLASH]])];
  closeTo(total(before) - total(alone), 45 + 16);
});

test("Zoe W adds the spell or item that it copies", () => {
  const plain = total(run(ZOE, [["W"]], { ap: 100 }));
  // Three bolts and the bonus of her passive: 16 + 20% ability power.
  closeTo(plain, 75 + 36);
  const copied = (value: string) => total(run(ZOE, [["W", 0, { hits: 3, copied: value }]], { ap: 100 })) - plain;
  closeTo(copied("summoner:14"), 70);
  closeTo(copied("summoner:11"), 40);
  const rocketbelt = (steps: Step[]) => total(run(ZOE, steps, { ap: 100, items: [3152] }));
  closeTo(copied("item:3152"), rocketbelt([["AA", 0, { passiveUseHextechRocketbelt: true }]]) - rocketbelt([["AA"]]));
  assert.ok(copied("item:3077") > 0);
  assert.ok(copied("item:3107") > 0);
});

test("a copied Actualizer strengthens later abilities for its duration", () => {
  const later = (copied: string, delay: number) => of(run(ZOE, [["W", 0, { hits: 3, copied }], ["Q", delay]], { ap: 100 }), "s1");
  const plain = later("none", 1);
  assert.ok(later("item:2522", 1) > plain * 1.1);
  closeTo(later("item:2522", 9), later("none", 9));
});
