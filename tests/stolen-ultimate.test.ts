import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { action, defaultScenario } from "../src/features/calculator/defaults";
import { sanitizeComboForChampion } from "../src/features/calculator/action-controls";
import type { ChampionDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";
import { stolenFrom, stolenUltimateInput, withStolenUltimate } from "../src/domain/stolen-ultimate";

const champion = (id: number) => JSON.parse(readFileSync(new URL(`./fixtures/16.16/champions/${id}.json`, import.meta.url), "utf8")) as ChampionDefinition;
const closeTo = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not close to ${expected}`);
const sylas = champion(517);

/** Sylas at level 11 with rank 2 of his ultimate, 100 bonus attack damage and 200 ability power against a target without resistances. */
function steal(ownerId: number, parameters: Record<string, boolean | number | string> = {}) {
  const thief = withStolenUltimate(sylas, champion(ownerId));
  const scenario = defaultScenario("16.16");
  Object.assign(scenario.attacker, { championId: 517, level: 11, itemIds: [], runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: 5, W: 1, E: 3, R: 2 }, inputs: {}, overrides: { attackDamage: 200, abilityPower: 200 } });
  Object.assign(scenario.defender, { championId: 67, level: 11, itemIds: [], runeIds: [], shardIds: [null, null, null], inputs: {}, overrides: { maxHealth: 5000, armor: 0, magicResist: 0 } });
  scenario.combo = sanitizeComboForChampion([{ ...action("ability", "R", 0), parameters }], thief);
  return { thief, step: simulate(scenario, new Map([[517, thief], [67, champion(67)]]), new Map(), new Map()).steps[0] };
}

test("the target's ultimate is stolen until another champion is chosen", () => {
  assert.equal(stolenFrom(sylas, {}, 122), 122);
  assert.equal(stolenFrom(sylas, { [stolenUltimateInput(517)]: 99 }, 122), 99);
  assert.equal(stolenFrom(champion(99), {}, 122), null);
});

test("an ultimate with ability power scaling uses the thief's own stats and rank", () => {
  const { thief, step } = steal(99);
  // Final Spark at rank 2: 400 plus 120% ability power.
  closeTo(step.preMitigation.magic, 400 + 1.2 * 200);
  assert.equal(step.label, champion(99).spells[3].name);
  assert.deepEqual(thief.spells[3].cooldown, sylas.spells[3].cooldown);
});

test("attack damage scaling becomes ability power when the ultimate has nothing else", () => {
  // Noxian Guillotine at rank 2: 250 plus 75% bonus attack damage, which turns into 30% ability power.
  closeTo(steal(122).step.preMitigation.true, 250 + 0.75 * 0.4 * 200);
  // The options of the original ultimate come along. Each stack adds 20% of the damage.
  closeTo(steal(122, { stacks: 5 }).step.preMitigation.true, 2 * (250 + 0.75 * 0.4 * 200));
});

test("a stolen ultimate says so when its effect on later hits is missing", () => {
  const { thief, step } = steal(67);
  assert.equal(step.preMitigation.total, 0);
  assert.equal(thief.spells[3].classification, "partial");
  assert.match(step.warnings.join(" "), /later hits/);
});

test("other champions and a mirror match keep working", () => {
  assert.equal(withStolenUltimate(champion(99), champion(122)).spells[3].name, champion(99).spells[3].name);
  assert.match(steal(517).step.warnings.join(" "), /no ultimate/);
});
