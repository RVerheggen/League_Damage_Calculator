import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildProblems } from "../src/domain/item-limits";
import type { ChampionDefinition, ItemDefinition } from "../src/domain/model";
import { suggestCombo } from "../src/domain/suggest-combo";
import { defaultScenario } from "../src/features/calculator/defaults";

const read = <T>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const data = "./fixtures/16.16";
const items = read<ItemDefinition[]>(`${data}/items.json`);
const item = (name: string) => items.find((entry) => entry.name === name)!;
const live = `../public/data/${read<{ patch: string }>("../public/data/current.json").patch}/champions`;
const champion = (id: number) => read<ChampionDefinition>(`${live}/${id}.json`);

const suggested = (id: number, change?: (ranks: Record<string, number>) => void) => {
  const scenario = defaultScenario("");
  scenario.attacker.championId = id;
  change?.(scenario.attacker.abilityRanks);
  return suggestCombo(scenario, champion(id), new Map([[44, champion(44)]]), new Map(), new Map());
};
const keys = (combo: ReturnType<typeof suggested>) => combo.map((entry) => entry.key + (entry.parameters.cast ? `:${entry.parameters.cast}` : ""));

test("builds the game does not allow are named", () => {
  assert.deepEqual(buildProblems([item("Boots"), item("Berserker's Greaves")]), ["You can own only one of Boots and Berserker's Greaves."]);
  assert.deepEqual(buildProblems([item("Lich Bane"), item("Long Sword"), item("Trinity Force")]), ["You can own only one of Lich Bane and Trinity Force."]);
  assert.deepEqual(buildProblems([item("The Collector"), item("The Collector")]), ["You can own The Collector only once."]);
});

test("a normal build and doubled components give no warning", () => {
  assert.deepEqual(buildProblems([item("Long Sword"), item("Long Sword"), item("Berserker's Greaves"), item("Infinity Edge"), item("The Collector")]), []);
});

test("the suggested combo suits the champion", () => {
  const zed = keys(suggested(238));
  assert.equal(zed[0], "R", "the mark has to be there before the damage");
  assert.equal(zed.includes("W"), false);
  assert.equal(keys(suggested(45)).includes("W"), true, "Veigar W deals damage");
  const aatrox = keys(suggested(266));
  assert.deepEqual(aatrox.filter((key) => key.startsWith("Q")), ["Q:first", "Q:second", "Q:third"]);
});

test("the suggested combo leaves out abilities that are not learned", () => {
  assert.equal(keys(suggested(238, (ranks) => { ranks.R = 0; })).includes("R"), false);
});

test("every champion gets a combo that deals damage", () => {
  for (const { id } of read<Array<{ id: number }>>(`../public/data/${read<{ patch: string }>("../public/data/current.json").patch}/champions.json`)) {
    assert.equal(suggested(id).length >= 3, true, `champion ${id}`);
  }
});
