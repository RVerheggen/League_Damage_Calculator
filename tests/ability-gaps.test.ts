import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { compileAbilityDamage, gap } from "../scripts/ability-damage";
import { abilityStateCatalog } from "../scripts/passive-catalog";
import type { ChampionDefinition, ItemDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";
import { defaultScenario } from "../src/features/calculator/defaults";

const read = <T,>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const champion = (id: number) => read<ChampionDefinition>(`./fixtures/16.16/champions/${id}.json`);
const items = new Map(read<ItemDefinition[]>("./fixtures/16.16/items.json").map((item) => [item.id, item]));
const closeTo = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not close to ${expected}`);
const sameAs = (actual: number[], expected: number[]) => { assert.equal(actual.length, expected.length, `${actual} against ${expected}`); actual.forEach((value, index) => closeTo(value, expected[index])); };

type Values = Record<string, boolean | number | string>;
type Step = [key: string, parameters?: Values, delay?: number, outcome?: "normal" | "crit"];
type Build = { inputs?: Values; targetInputs?: Values; target?: number; items?: number[]; health?: number; shield?: number; resists?: number; armor?: number; power?: number; critChance?: number; averaged?: boolean; ranks?: Partial<Record<"Q" | "W" | "E" | "R", number>> };
/** Level 1 with 100 bonus attack damage against 1000 health without resistances, so every number can be checked by hand. */
function run(championId: number, steps: Step[], build: Build = {}) {
  const target = build.target ?? 67;
  const own = champion(championId);
  const scenario = defaultScenario("16.16");
  const ranks = { Q: 1, W: 1, E: 1, R: 1, ...build.ranks };
  const shared = { level: 1, runeIds: [], shardIds: [null, null, null] as [null, null, null] };
  Object.assign(scenario.attacker, { ...shared, championId, itemIds: build.items ?? [], abilityRanks: ranks, inputs: build.inputs ?? {}, overrides: { attackDamage: own.stats.attackDamage + 100, abilityPower: build.power ?? 0, critChance: build.critChance ?? 0, ...(build.armor === undefined ? {} : { armor: build.armor }) } });
  Object.assign(scenario.defender, { ...shared, championId: target, itemIds: [], abilityRanks: { Q: 1, W: 1, E: 1, R: 1 }, inputs: build.targetInputs ?? {}, currentHealth: build.health, startingShield: build.shield ?? 0, overrides: { maxHealth: 1000, armor: build.resists ?? 0, magicResist: build.resists ?? 0 } });
  scenario.settings.continueAfterLethal = true;
  scenario.settings.resolvePendingDamage = true;
  if (build.averaged) scenario.randomnessMode = "expected";
  scenario.combo = steps.map(([key, parameters = {}, delay = 0.1, outcome = "normal"], index) => ({ id: `s${index}`, actionId: `unresolved:${key}`, kind: key === "AA" ? "attack" : "ability", key, delay, enabled: true, outcome, parameters }));
  const result = simulate(scenario, new Map([championId, target].map((id) => [id, champion(id)])), items, new Map());
  return { ...result, at: (index: number) => result.steps.find((step) => step.id === `s${index}`)! };
}
type Result = ReturnType<typeof run>;
const before = (result: Result, count: number, type: "physical" | "magic" | "true" | "total" = "total") => Array.from({ length: count }, (_, index) => result.at(index).preMitigation[type]);

test("hits of an ability can crit, by choice or on average", () => {
  // Alpha Strike: 20 + 70% of 165 is 135.5, and three repeats at 25%.
  closeTo(run(11, [["Q"]]).at(0).preMitigation.total, 135.5 * 1.75);
  closeTo(run(11, [["Q", { criticalHits: 4 }]]).at(0).preMitigation.total, 135.5 * 1.75 * 2);
  closeTo(run(11, [["Q"]], { critChance: 50, averaged: true }).at(0).preMitigation.total, 135.5 * 1.75 * 1.5);
});

test("an ability applies on-hit effects at its own strength", () => {
  // Nashor's Tooth adds a fixed amount on-hit. Alpha Strike applies 75% of it, and a quarter of that for each repeat.
  const extra = (step: Step) => run(11, [step], { items: [3115] }).at(0).preMitigation.magic - run(11, [step]).at(0).preMitigation.magic;
  const full = extra(["AA"]);
  assert.ok(full > 0);
  closeTo(extra(["Q"]), full * 0.75 * (1 + 3 * 0.25));
});

test("a passive part of an ability strengthens the damage of the same champion", () => {
  // Tibbers deals 150 on arrival and ignores 10% of 100 magic resist.
  closeTo(run(1, [["R", { tibbersAttacks: 0 }]], { resists: 100 }).at(0).postMitigation.total, run(1, [["R", { tibbersAttacks: 0 }]]).at(0).preMitigation.total / 1.9);
  // Kassadin: 25 on every attack, and 50 more on the first after the cast.
  sameAs(before(run(38, [["W"], ["AA"], ["AA"]]), 3, "magic"), [0, 75, 25]);
});

test("a mark is used up by the next hits only", () => {
  // Evelynn: 25, and 15 for each of three attacks.
  sameAs(before(run(28, [["Q"], ["AA"], ["AA"], ["AA"], ["AA"]]), 5, "magic"), [25, 15, 15, 15, 0]);
});

test("every third attack deals more, and every second one while the ultimate lasts", () => {
  sameAs(before(run(24, [["AA"], ["AA"], ["AA"], ["R"], ["AA"], ["AA"]]), 6, "magic"), [0, 0, 75, 100, 0, 75]);
});

test("damage that grows with earlier attacks starts with the second one", () => {
  // Bel'Veth: 2 + 3% of 100.
  sameAs(before(run(200, [["AA"], ["AA"], ["AA"]]), 3, "true"), [0, 5, 10]);
});

test("a passive that needs its ability ready stops after the cast, and the cast removes shields", () => {
  const result = run(53, [["R"], ["AA"], ["AA", {}, 61]], { shield: 300 });
  closeTo(result.at(0).targetHealth, 1000 - 275);
  const shocks = result.steps.filter((step) => step.label === "Static Field Passive");
  assert.equal(shocks.length, 1);
  assert.ok(shocks[0].timestamp > 60);
});

test("armor from an ability is higher while the own shield holds", () => {
  // 10% armor, tripled by Granite Shield: 30 + 15% of 130, and 15 + 15% of 130 for the aftershock.
  closeTo(run(54, [["W"], ["AA"]], { armor: 100 }).at(1).preMitigation.physical, 162 + 49.5 + 34.5);
});

test("an armed ability adds missing health damage, and marks arrive over time", () => {
  const armed = run(110, [["W"], ["Q", { chargePercent: 100 }]], { health: 600 });
  // 6% of 400 missing health, half more at full charge.
  closeTo(armed.at(1).preMitigation.magic, 400 * 0.06 * 1.5);
  // Three stacks of 3% max health have arrived after two seconds.
  closeTo(run(110, [["R"], ["Q", { chargePercent: 0 }, 2]]).at(1).preMitigation.magic, 90);
  closeTo(run(110, [["R"], ["Q", { chargePercent: 0 }, 0.1]]).at(1).preMitigation.magic, 0);
});

test("collected stacks decide who gets executed", () => {
  const build = (stacks: number) => ({ health: 700, inputs: { "champion:119:P:collected": stacks } });
  // Two hits of 200 + 110% of 100 leave 80 health.
  assert.ok(run(119, [["R"]], build(81)).lethalStepId);
  assert.ok(!run(119, [["R"]], build(79)).lethalStepId);
});

test("an armor reduction that needs several hits does not help those hits", () => {
  // Seven spins in three seconds. The sixth one breaks the armor, so only the last one profits.
  const spin = (hits: number) => run(86, [["E", { hits }], ["AA", {}, 3.1]], { resists: 100 });
  const full = spin(7);
  const kept = full.steps.filter((step) => step.causedBy === "s0").map((step) => step.postMitigation.total / step.preMitigation.total);
  sameAs(kept, [...Array(6).fill(1 / 2), 1 / 1.75]);
  closeTo(full.at(1).postMitigation.total, 169 / 1.75);
  closeTo(spin(5).at(1).postMitigation.total, 169 / 2);
});

test("a recast deals the rest of the bleed at once", () => {
  // 35 + 80% of 100 over ten ticks. Four have passed after 2.1 seconds, and none are left after the recast.
  const result = run(950, [["Q"], ["Q", { cast: "recast" }, 2.1]]);
  type Trigger = (typeof result.steps)[number]["triggers"][number];
  const nested = (list: Trigger[]): Trigger[] => list.flatMap((trigger) => [trigger, ...nested(trigger.children ?? [])]);
  const rest = nested(result.at(1).triggers).find((trigger) => trigger.label.endsWith("Rest of the Bleed"));
  closeTo(rest?.preMitigation.total ?? 0, 115 * 0.6);
  assert.ok(result.steps.every((step) => step.timestamp <= result.at(1).timestamp));
});

test("a cast can shorten or replace cooldowns", () => {
  const warned = (result: Result, index: number) => result.at(index).warnings.some((warning) => warning.includes("cooldown"));
  // Whiplash is ready 1.25 seconds after Last Caress.
  assert.ok(warned(run(28, [["E"], ["R"], ["E", {}, 1.2]]), 2));
  assert.ok(!warned(run(28, [["E"], ["R"], ["E", {}, 1.3]]), 2));
  // Each attack takes a second off Alpha Strike.
  assert.ok(warned(run(11, [["Q"], ["AA"], ["Q", {}, 18.8]]), 2));
  assert.ok(!warned(run(11, [["Q"], ["AA"], ["Q", {}, 19]]), 2));
  // Yasuo can only dash through the same target every 10 seconds.
  assert.ok(warned(run(157, [["E"], ["E", {}, 9.9]]), 1));
  assert.ok(!warned(run(157, [["E"], ["E", {}, 10.1]]), 1));
});

test("the target's own abilities start off and protect it once turned on", () => {
  const attack = (target: number, inputs: Values = {}, resists = 0) => run(81, [["AA"], ["AA", {}, 3]], { target, targetInputs: inputs, resists });
  assert.ok(attack(24).at(0).postMitigation.total > 0);
  const dodging = attack(24, { "champion:24:E:CounterStrike": true });
  closeTo(dodging.at(0).postMitigation.total, 0);
  assert.ok(dodging.at(1).postMitigation.total > 0);
  // Pale Cascade: 45, and as much again for the second shield.
  closeTo(attack(131).at(0).shieldAbsorbed, 0);
  assert.ok(attack(131, { "champion:131:W:PaleCascade": true }).at(0).shieldAbsorbed >= 45);
  // Crescent Guard stops all damage from outside the circle, which only counts when it is turned on.
  assert.ok(attack(5).at(0).postMitigation.total > 0);
  closeTo(attack(5, { "champion:5:R:CrescentGuardFromAfar": true }).at(0).postMitigation.total, 0);
  // Aegis Assault stops all damage for 1.5 seconds.
  const braced = attack(80, { "champion:80:E:AegisAssault": true });
  closeTo(braced.at(0).postMitigation.total, 0);
  assert.ok(braced.at(1).postMitigation.total > 0);
});

test("an ability whose damage cannot be read is not called complete", () => {
  // Radiant Volley has other value names in 16.16, so it keeps its plain damage and stays partly covered.
  const volley = champion(800).spells.find((spell) => spell.key === "Q")!;
  assert.equal(volley.classification, "partial");
  closeTo(volley.baseDamage[0], 60);
  assert.equal(abilityStateCatalog["800:Q"], undefined);
  const compiled = compileAbilityDamage([gap("Something is missing.")], { ranks: 5, description: "", calculation: () => null, data: () => null });
  assert.equal(compiled.gap, "Something is missing.");
});
