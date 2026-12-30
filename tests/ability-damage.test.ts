import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { charge, compileAbilityDamage, extra, hit, remainingBehavior, repeat, type AbilitySource } from "../scripts/ability-damage";
import type { FormulaNode } from "../src/domain/formula";
import { addDamage, emptyDamage, type ChampionDefinition, type ItemDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";
import { defaultScenario } from "../src/features/calculator/defaults";
import { isParameterRelevant, sanitizeComboForChampion } from "../src/features/calculator/action-controls";

const fixtures = new URL("./fixtures/16.16/", import.meta.url);
const read = <T,>(path: string) => JSON.parse(readFileSync(new URL(path, fixtures), "utf8")) as T;
const items = new Map(read<ItemDefinition[]>("items.json").map((item) => [item.id, item]));
const champions = new Map(readdirSync(new URL("champions/", fixtures)).map((file) => read<ChampionDefinition>(`champions/${file}`)).map((champion) => [champion.id, champion]));
const closeTo = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not close to ${expected}`);

type Options = Record<string, boolean | number | string>;
/** Rank 1, 100 AP and 100 bonus AD against 1000 health without resistances. Base damage below is copied from the wiki. */
function cast(championId: number, key: string, steps: Array<Options | undefined>, build: { rank?: number; health?: number; items?: number[]; level?: number; crit?: number; delay?: number } = {}) {
  const { rank = 1, health = 1000, level = 1, delay = 0 } = build;
  const champion = champions.get(championId)!;
  const scenario = defaultScenario("16.16");
  const base = champion.stats.attackDamage;
  Object.assign(scenario.attacker, { championId, level, itemIds: build.items ?? [], runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: rank, W: rank, E: rank, R: rank }, overrides: { attackDamage: base + 100, abilityPower: 100, critChance: build.crit ?? 0 } });
  Object.assign(scenario.defender, { championId: 67, level: 1, itemIds: [], runeIds: [], shardIds: [null, null, null], currentHealth: health, overrides: { maxHealth: 1000, armor: 0, magicResist: 0 } });
  scenario.settings.continueAfterLethal = true;
  scenario.combo = steps.map((parameters, index) => ({ id: `s${index}`, actionId: `champion:${championId}:${key}:cast`, kind: "ability" as const, key, delay: index ? delay : 0, enabled: true, outcome: "normal" as const, parameters: parameters ?? {} }));
  const result = simulate(scenario, champions, items, new Map());
  // Everything the first cast deals, also when it lands later.
  const damage = result.steps.filter((step) => step.id === "s0" || step.causedBy === "s0").reduce((total, step) => addDamage(total, step.preMitigation), emptyDamage());
  return { steps: result.steps, damage, lethalStepId: result.lethalStepId, stats: result.attackerStats, base };
}

test("a repeated hit counts every hit by default and can be lowered", () => {
  const perShot = (base: number) => 15 + 0.25 * (base + 100) + 0.15 * 100;
  const full = cast(236, "R", [undefined]);
  closeTo(full.damage.physical, 22 * perShot(full.base));
  closeTo(cast(236, "R", [{ hits: 5 }]).damage.physical, 5 * perShot(full.base));
});

test("the number of hits follows the attacker's stats and cannot be exceeded", () => {
  const full = cast(236, "R", [{ hits: "all" }]);
  // Full critical strike chance doubles The Culling from 22 to 44 shots.
  closeTo(cast(236, "R", [{ hits: "all" }], { crit: 100 }).damage.total, 2 * full.damage.total);
  closeTo(cast(236, "R", [{ hits: 999 }]).damage.total, full.damage.total);
});

test("one cast can deal two damage types", () => {
  const yone = cast(777, "R", [undefined]).damage;
  closeTo(yone.physical, yone.magic);
  assert.ok(yone.physical > 0);
  const ahri = cast(103, "Q", [undefined]).damage;
  closeTo(ahri.magic, ahri.true);
  const fizz = cast(105, "Q", [undefined]);
  assert.ok(fizz.damage.physical > 0 && fizz.damage.magic > 0);
});

test("damage by missing health grows until the point the patch data gives", () => {
  const full = cast(45, "R", [undefined], { health: 1000 }).damage.magic;
  closeTo(cast(45, "R", [undefined], { health: 665 }).damage.magic, 1.5 * full);
  closeTo(cast(45, "R", [undefined], { health: 330 }).damage.magic, 2 * full);
  closeTo(cast(45, "R", [undefined], { health: 100 }).damage.magic, 2 * full);
  // Riven's wind slash is capped at 25% health, which only the wiki states.
  const slash = cast(92, "R", [undefined], { health: 1000 }).damage.physical;
  closeTo(cast(92, "R", [undefined], { health: 250 }).damage.physical, 3 * slash);
  closeTo(cast(92, "R", [undefined], { health: 625 }).damage.physical, 2 * slash);
});

test("a health threshold switches to the stronger hit", () => {
  const above = cast(28, "R", [undefined], { health: 300 }).damage.magic;
  closeTo(cast(28, "R", [undefined], { health: 299 }).damage.magic, 2.4 * above);
});

test("conditional versions replace the normal hit only when chosen", () => {
  const normal = cast(63, "W", [undefined]).damage.magic;
  closeTo(cast(63, "W", [{ ablaze: true }]).damage.magic, 1.25 * normal);
});

test("recasts have their own damage and ignore the cooldown", () => {
  const { steps } = cast(64, "Q", [{ cast: "first" }, { cast: "recast" }], { health: 1000, delay: 0.5 });
  assert.equal(steps[1].warnings.some((warning) => warning.includes("cooldown")), false);
  const missing = steps[0].healthDamage / 1000;
  closeTo(steps[1].preMitigation.physical, steps[0].preMitigation.physical * (1 + missing));
  assert.ok(cast(64, "Q", [{ cast: "first" }, { cast: "first" }], { delay: 0.5 }).steps[1].warnings.some((warning) => warning.includes("cooldown")));
});

test("later casts of the same ability add their bonus", () => {
  const [first, second, third] = cast(266, "Q", [{ cast: "first" }, { cast: "second" }, { cast: "third" }]).steps.map((step) => step.preMitigation.physical);
  closeTo(second, 1.25 * first);
  closeTo(third, 1.5 * first);
});

test("abilities scale with bonus health, max health and attack speed", () => {
  const giantsBelt = 1011;
  const health = items.get(giantsBelt)!.stats.health;
  closeTo(cast(106, "W", [undefined], { items: [giantsBelt] }).damage.physical - cast(106, "W", [undefined]).damage.physical, 0.06 * health);
  closeTo(cast(113, "W", [{ secondHit: false }], { items: [giantsBelt] }).damage.physical - cast(113, "W", [{ secondHit: false }]).damage.physical, 0.04 * health);
  const speedItem = [...items.values()].find((item) => item.stats.attackSpeedPercent === 40)!;
  closeTo(cast(236, "R", [undefined], { items: [speedItem.id] }).stats.bonusAttackSpeed!, 0.4);
});

test("options of versions that are not chosen stay hidden", () => {
  const parameters = champions.get(777)!.spells.find((spell) => spell.key === "R")!.actionParameters;
  assert.deepEqual(parameters, []);
  const definitions = [
    { id: "cast", type: "select" as const, label: "Cast", defaultValue: "first" },
    { id: "bleed", type: "boolean" as const, label: "Bleed", defaultValue: true, when: [{ parameter: "cast", values: ["first"] }] },
  ];
  assert.equal(isParameterRelevant(definitions[1], {}, definitions), true);
  assert.equal(isParameterRelevant(definitions[1], { cast: "recast" }, definitions), false);
});

test("a combo step keeps its chosen options when the champion data is reloaded", () => {
  const [step] = sanitizeComboForChampion([{ id: "a", actionId: "champion:236:R:cast", kind: "ability", key: "R", delay: 0, enabled: true, outcome: "normal", parameters: { hits: 7, unknown: 1 } }], champions.get(236)!);
  assert.deepEqual(step.parameters, { hits: 7 });
});

const ranked = (...values: number[]): FormulaNode => ({ type: "ranked", values });
const source = (calculations: Record<string, FormulaNode>, description: string): AbilitySource => ({
  ranks: 5, description,
  calculation: (name) => calculations[name] ? { formula: calculations[name], displayAsPercent: false, unresolvedParts: [] } : null,
  data: () => null,
});

test("names that left the patch data stop the build of that ability instead of guessing", () => {
  const known = source({ Damage: ranked(10) }, "<magicDamage>@Damage@ magic damage</magicDamage>");
  assert.throws(() => compileAbilityDamage([hit("Damage"), extra("x", "X", "Gone", true)], known), /Gone is not in the patch data/);
  assert.throws(() => compileAbilityDamage([hit("Damage%max")], known), /not shown as a percentage/);
  assert.throws(() => compileAbilityDamage([hit("Damage")], source({ Damage: ranked(10) }, "")), /No damage type/);
  assert.throws(() => compileAbilityDamage([repeat("Damage", "Hits", /fires (\d+) shots/)], known), /no longer matches/);
});

test("charged abilities default to a full charge", () => {
  const { damage, parameters } = compileAbilityDamage([charge("Low", "High")], source({ Low: ranked(10), High: ranked(30) }, "<physicalDamage>@Low@ to @High@</physicalDamage>"));
  assert.equal(parameters[0].defaultValue, 100);
  assert.equal(damage.parts[0].damageType, "physical");
  assert.equal(damage.parts[0].formula.type, "between");
});

test("text that promises more than damage keeps an ability marked as partly modeled", () => {
  assert.deepEqual(remainingBehavior("Deals magic damage and Slows.", ""), []);
  assert.match(remainingBehavior("Deals damage and removes 20% Armor.", "")[0], /armor or magic resist/);
  assert.match(remainingBehavior("Deals damage and grants a Shield.", "")[0], /shield/);
  assert.match(remainingBehavior("Deals damage.", "", undefined, ["BaseOnHitMultiplier"])[0], /on-hit effects at reduced strength/);
  assert.match(remainingBehavior("Deals damage.", "", "Pets are not included.")[0], /Pets/);
});
