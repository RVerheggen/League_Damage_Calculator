import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { compileAbilityDamage, hit, remainingBehavior, repeat, reviewed, type AbilitySource } from "../scripts/ability-damage";
import { singleHits } from "../scripts/ability-damage-catalog";
import { isModeled } from "../scripts/champion-effect-catalog";
import { abilityStateCatalog } from "../scripts/passive-catalog";
import { compareEvidence, type EvidenceFile, type Ledger } from "../scripts/review-ledger";
import { defaultScenario } from "../src/features/calculator/defaults";
import type { ChampionDefinition, ItemDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";

const read = <T,>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const champion = (id: number) => read<ChampionDefinition>(`./fixtures/16.16/champions/${id}.json`);
const items = new Map(read<ItemDefinition[]>("./fixtures/16.16/items.json").map((item) => [item.id, item]));
const closeTo = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not close to ${expected}`);

type Step = [key: string, delay?: number, outcome?: "normal" | "miss" | "crit", parameters?: Record<string, boolean | number | string>];
type Build = { inputs?: Record<string, boolean | number>; targetInputs?: Record<string, boolean | number>; target?: number; health?: number; armor?: number; magicResist?: number };
/** Level 1 with 100 attack damage against 1000 health without resistances, so every number can be checked by hand. */
function run(championId: number, steps: Step[], build: Build = {}) {
  const target = build.target ?? 67;
  const scenario = defaultScenario("16.16");
  Object.assign(scenario.attacker, { championId, level: 1, itemIds: [], runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: 1, W: 1, E: 1, R: 1 }, inputs: build.inputs ?? {}, overrides: { attackDamage: 100, abilityPower: 0 } });
  Object.assign(scenario.defender, { championId: target, level: 1, itemIds: [], runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: 1, W: 1, E: 1, R: 1 }, inputs: build.targetInputs ?? {}, currentHealth: build.health, overrides: { maxHealth: 1000, armor: build.armor ?? 0, magicResist: build.magicResist ?? 0 } });
  scenario.settings.continueAfterLethal = true;
  scenario.combo = steps.map(([key, delay = 0.1, outcome = "normal", parameters = {}], index) => ({ id: `s${index}`, actionId: `unresolved:${key}`, kind: key === "AA" ? "attack" : key === "WAIT" ? "wait" : "ability", key, delay, enabled: true, outcome, parameters }));
  return simulate(scenario, new Map([championId, target].map((id) => [id, champion(id)])), items, new Map());
}
type Result = ReturnType<typeof run>;
const before = (result: Result) => result.steps.map((step) => step.preMitigation.total);
const after = (result: Result) => result.steps.map((step) => step.postMitigation.total);
const early = (result: Result) => result.steps.map((step) => step.warnings.some((warning) => /before its modeled cooldown ended/.test(warning)));
const sameAs = (actual: number[], expected: number[]) => { assert.equal(actual.length, expected.length); actual.forEach((value, index) => closeTo(value, expected[index])); };

const patch = read<{ patch: string }>("../public/data/current.json").patch;
const champions = read<Array<{ id: number }>>(`../public/data/${patch}/champions.json`).map(({ id }) => read<ChampionDefinition>(`../public/data/${patch}/champions/${id}.json`));

test("no ability shows the generic note anymore", () => {
  // Champions that are new in the patch are named in the manifest instead.
  const generic = champions.filter(({ id }) => isModeled(id)).flatMap(({ id, spells }) => spells.filter((spell) => /generic direct-damage evaluator|complete reviewed binding/i.test(spell.coverageNote)).map((spell) => `${id}:${spell.key}`));
  assert.deepEqual(generic, []);
});

test("every ability on the shared list exists, is listed once and is checked again after a change", () => {
  const source = readFileSync(new URL("../scripts/ability-damage-catalog.ts", import.meta.url), "utf8");
  const observed = read<EvidenceFile>("../review/observed.json");
  for (const key of Object.keys(singleHits)) {
    assert.equal(source.split(`"${key}":`).length - 1, 1, `${key} is listed more than once`);
    const [id, slot] = key.split(":");
    assert.ok(champions.find((entry) => entry.id === Number(id))?.spells.some((spell) => spell.key === slot), key);
    assert.ok(!(key in abilityStateCatalog), `${key} also has an effect, so it is not a plain hit`);
    const evidence = observed.sources[`champion:${key}`];
    assert.ok(evidence, `${key} is not in the review ledger`);
    const ledger: Ledger = { sources: { [`champion:${key}`]: { ...evidence, patch: observed.patch } } };
    assert.notEqual(compareEvidence(`champion:${key}`, evidence, ledger).state, "needs-review", key);
    assert.equal(compareEvidence(`champion:${key}`, { ...evidence, text: "changed" } as never, { sources: {} }).state, "needs-review", key);
  }
});

test("a reviewed text only leaves the gap that is written down", () => {
  const text = "Deals physical damage, critically strikes and reduces the Cooldown.";
  assert.notDeepEqual(remainingBehavior(text, ""), []);
  const shown: Record<string, number> = { Step: 0.1, Total: 3, Rate: 0.5 };
  const source: AbilitySource = {
    ranks: 5, description: "<physicalDamage>@Damage@</physicalDamage>",
    calculation: (name) => name === "Damage" ? { formula: { type: "literal", value: 10 }, displayAsPercent: false, unresolvedParts: [] } : null,
    data: (name) => name in shown ? Array(5).fill(shown[name]) : null,
  };
  const { covered } = compileAbilityDamage([hit("Damage"), reviewed()], source);
  assert.deepEqual(remainingBehavior(text, "", undefined, [], covered), []);
  // Three seconds with a strike every half second.
  assert.equal(compileAbilityDamage([repeat("Damage", "Strikes", "Total/Rate", { grows: "Step" })], source).parameters[0].max, 6);
});

test("damage by the health of the target and further hits count", () => {
  // Showstopper: 200 plus 120% of 40 bonus attack damage, and 40% of the bonus health, which is 1000 minus the 550 to start with.
  sameAs(before(run(875, [["R"]])), [0, 248 + 0.4 * (1000 - 550)]);
  // Soul Shackles hits again when the chains hold.
  sameAs(before(run(25, [["R"], ["R", 0.1, "normal", { secondHit: false }]])), [200, 200, 200]);
  // Each feather deals 5% of the first one less: 66 x 10 x (1 - 5% x 9 / 2).
  sameAs(before(run(498, [["E"], ["E", 0.1, "normal", { hits: 10 }]])), [66, 511.5]);
  // Molten Shield only hurts a target that attacks into it.
  sameAs(before(run(1, [["E"], ["E", 0.1, "normal", { struck: true }]])), [0, 25]);
});

test("critical strikes of abilities use their own value", () => {
  sameAs(before(run(157, [["Q"], ["Q", 0.1, "normal", { criticalHits: 1 }]])), [125, 209]);
});

test("next attack abilities add their damage to that attack and not to the cast", () => {
  sameAs(before(run(106, [["Q"], ["AA"], ["AA"]])), [0, 166, 100]);
  // Harsh Lesson: 6.5% of 1000 max health.
  sameAs(before(run(420, [["W"], ["AA"], ["AA"]])), [0, 165, 100]);
  // Essence Flux waits for the next hit: 80 plus the bonus attack damage of 40.
  sameAs(before(run(81, [["W"], ["Q"], ["Q"]])), [0, 270, 150]);
});

test("a lower resistance starts after the hit that causes it", () => {
  // 20% less of 100 armor, so the second hit meets 80.
  sameAs(after(run(2, [["Q"], ["Q"]], { armor: 100 })), [51, 102 / 1.8]);
  // 12 less armor once four of the sixteen hits have landed.
  const gun = run(42, [["E"], ["WAIT", 4.1], ["AA"]], { armor: 100 }).steps;
  sameAs(gun.filter((step) => step.causedBy).map((step) => step.preMitigation.total / step.postMitigation.total), [2, 1.97, 1.94, 1.91, ...Array(12).fill(1.88)]);
  closeTo(gun.at(-1)!.postMitigation.physical, 100 / 1.88);
  // Breaking Allure already lowers magic resist for its own hit.
  closeTo(after(run(28, [["W"], ["Q", 3, "normal", { passiveBreaksAFullAllureMark: true }]], { magicResist: 100 }))[1], 25 / 1.65);
  // Death's Grasp ignores 5% of magic resist.
  closeTo(after(run(82, [["E"]], { magicResist: 100 }))[0], 60 / 1.95);
});

test("Hemoplague raises damage for its duration and lands at the end", () => {
  sameAs(before(run(8, [["R"], ["Q"], ["Q", 5]])), [0, 88, 165, 80]);
});

test("cooldowns that an ability shortens or resets are used", () => {
  // Moonlight resets Lunar Rush once.
  assert.deepEqual(early(run(131, [["Q"], ["E"], ["E"], ["E"]])), [false, false, false, true]);
  // Leap of Faith gives Harsh Lesson a cooldown of 2 seconds.
  assert.deepEqual(early(run(420, [["R"], ["W"], ["W", 2.1]])), [false, false, false]);
  assert.deepEqual(early(run(420, [["W"], ["W", 2.1]])), [false, true]);
});

test("Eclipse takes a fixed amount off each hit and raises magic resist", () => {
  const plain = after(run(1, [["Q"]], { target: 89 }))[0];
  const protectedHit = run(1, [["Q"]], { target: 89, targetInputs: { "champion:89:W:Eclipse": true } });
  closeTo(plain, 80);
  // Tibbers gives 10% magic penetration at rank 1.
  closeTo(after(protectedHit)[0], (80 - 8) / (1 + protectedHit.defenderStats.magicResist * 0.9 / 100));
});
