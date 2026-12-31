import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildProblems } from "../src/domain/item-limits";
import type { ChampionDefinition, ItemDefinition } from "../src/domain/model";
import { rankedParts, readableTriggers } from "../src/domain/readable-triggers";
import { decodeScenario, encodeScenario } from "../src/domain/scenario";
import { simulate } from "../src/domain/simulate";
import { suggestCombo } from "../src/domain/suggest-combo";
import { sanitizeComboForChampion } from "../src/features/calculator/action-controls";
import { action, defaultScenario } from "../src/features/calculator/defaults";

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

test("a shared link is short and brings back the same result", () => {
  const syndra = champion(134);
  const taric = champion(44);
  const scenario = defaultScenario("16.16");
  scenario.attacker = { ...scenario.attacker, championId: 134, itemIds: [3100, 3078], runeIds: [8112], shardIds: [5008, null, 5011], currentHealth: 900, overrides: { abilityPower: 321 } };
  scenario.combo = sanitizeComboForChampion([
    ...["Q", "W", "E", "R", "Q", "Q", "W", "E"].map((key) => action("ability", key)), action("attack", "AA"), { ...action("attack", "AA"), outcome: "crit" as const }, action("wait", "WAIT", 1),
    { ...action("summoner", "Ignite", 0), actionId: "summoner:14" }, { ...action("summoner", "Heal", 0), actionId: "summoner:7", caster: "defender" as const }, { ...action("attack", "AA"), enabled: false },
  ], syndra);
  scenario.combo[3].parameters.hits = 5;
  const link = encodeScenario(scenario, syndra);
  assert.equal(link.length < 1000, true, `${link.length} characters`);
  const decoded = decodeScenario(`#${link}`)!;
  const bare = (steps: typeof scenario.combo) => steps.map((step) => ({ ...step, id: "", label: undefined }));
  assert.deepEqual(bare(sanitizeComboForChampion(decoded.combo, syndra)), bare(scenario.combo));
  assert.deepEqual(decoded.attacker, scenario.attacker);
  assert.deepEqual(decoded.defender, scenario.defender);
  assert.deepEqual(decoded.settings, scenario.settings);
  assert.equal(new Set(decoded.combo.map((step) => step.id)).size, scenario.combo.length);
  assert.equal(taric.id, decoded.defender.championId);
});

test("links from before the short form still open", () => {
  const scenario = defaultScenario("16.16");
  const link = `dl=${Buffer.from(JSON.stringify(scenario)).toString("base64url")}`;
  assert.deepEqual(decodeScenario(link), JSON.parse(JSON.stringify(scenario)));
});

test("a formula marks the value of the chosen rank", () => {
  const chosen = (formula: string, rank?: number) => rankedParts(formula, rank).filter((part) => part.tone === "chosen").map((part) => part.text);
  const text = (formula: string, rank?: number) => rankedParts(formula, rank).map((part) => part.text).join("");
  assert.deepEqual(chosen("90 / 125 / 160 / 195 / 230 + 70% AP magic", 2), ["125"]);
  assert.deepEqual(chosen("80 / 125 / 170 + 45 / 60 / 75% bonus AD", 3), ["170", "75"]);
  assert.deepEqual(chosen("229 AD", undefined), []);
  for (const formula of ["80 / 125 / 170 + 45 / 60 / 75% bonus AD", "8.75 / 12.5 / 16.25 to 1,100 by level"]) for (const rank of [1, 2, 3]) assert.equal(text(formula, rank), formula);
});

test("the breakdown shows numbers for an attack and leaves out bookkeeping", () => {
  const all = new Map(items.map((entry) => [entry.id, entry]));
  const scenario = defaultScenario("");
  scenario.attacker.itemIds = [item("Lich Bane").id, item("The Collector").id];
  const result = simulate(scenario, new Map([[78, champion(78)], [44, champion(44)]]), all, new Map());
  assert.match(result.steps[0].formula, /^\d+(\.\d+)? AD$/);
  assert.equal(result.steps.find((step) => step.label === "Hammer Shock")!.rank, 5);
  const lines = result.steps.flatMap((step) => readableTriggers(step.triggers));
  assert.equal(lines.some((line) => /Spellblade$/.test(line.label) && line.postMitigation.total > 0), true);
  assert.deepEqual(lines.filter((line) => /Cooldown$|used up/.test(line.label) || /^Kills the target below/.test(line.note ?? "")).map((line) => line.label), []);
});
