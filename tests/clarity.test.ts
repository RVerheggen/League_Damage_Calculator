import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { action, defaultScenario } from "../src/features/calculator/defaults";
import type { ChampionDefinition, ItemDefinition, RuneDefinition, StepTrigger } from "../src/domain/model";
import { ranksForLevel, skillOrder, spentPoints } from "../src/domain/scenario";
import { simulate } from "../src/domain/simulate";

const read = <T>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const patch = read<{ patch: string }>("../public/data/current.json").patch;
const data = `../public/data/${patch}`;
const champion = (id: number) => read<ChampionDefinition>(`${data}/champions/${id}.json`);
const poppy = champion(78);
const taric = champion(44);

const run = (attacker: ChampionDefinition, combo: ReturnType<typeof action>[], ranks: Record<string, number> = { Q: 5, W: 1, E: 3, R: 2 }) => {
  const scenario = defaultScenario(patch);
  scenario.attacker.championId = attacker.id;
  scenario.attacker.abilityRanks = ranks;
  scenario.combo = combo;
  return simulate(scenario, new Map([[attacker.id, attacker], [taric.id, taric]]), new Map(), new Map());
};

test("skill points follow the level and keep their order", () => {
  const ranks = { Q: 5, W: 1, E: 3, R: 2 };
  assert.deepEqual(ranksForLevel(11, ranks), ranks);
  assert.deepEqual(ranksForLevel(18, ranks), { Q: 5, W: 5, E: 5, R: 3 });
  assert.deepEqual(ranksForLevel(6, ranks), { Q: 3, W: 1, E: 1, R: 1 });
  for (let level = 1; level <= 18; level += 1) {
    const next = ranksForLevel(level, ranks);
    assert.equal(spentPoints(next), level, `level ${level}`);
    assert.ok(["Q", "W", "E"].every((key) => next[key] <= Math.min(5, Math.ceil(level / 2))), `level ${level}`);
  }
  const order = skillOrder(ranks);
  assert.deepEqual(order, ["Q", "E", "W"]);
  assert.deepEqual(ranksForLevel(11, ranksForLevel(1, ranks, order), order), ranks);
});

test("a step that a real game would not allow says why", () => {
  const early = run(poppy, [action("ability", "Q", 0), action("ability", "Q", 1)]);
  assert.equal(early.steps[0].impossible, undefined);
  const second = early.steps.filter((step) => step.impossible);
  assert.equal(second.length, 1);
  assert.ok(second[0].impossible?.reason === "cooldown" && second[0].impossible.seconds > 0);
  assert.ok(second[0].healthDamage > 0);

  const unlearned = run(poppy, [action("ability", "R", 0)], { Q: 1, W: 0, E: 0, R: 0 });
  assert.deepEqual(unlearned.steps[0].impossible, { reason: "unlearned" });
  // Forms that are there from level 1 need no points.
  for (const id of [60, 126, 76]) assert.equal(run(champion(id), [action("ability", "R", 0)], { Q: 1, W: 0, E: 0, R: 0 }).steps[0].impossible, undefined, String(id));
});

test("the standard setup has nothing impossible in it", () => {
  const result = simulate(defaultScenario(patch), new Map([[poppy.id, poppy], [taric.id, taric]]), new Map(), new Map());
  assert.deepEqual(result.steps.filter((step) => step.impossible), []);
  assert.deepEqual(result.warnings, []);
});

const technical = /\b(packets?|template|compiled|generic|declarative|typed|patch-ranked|BIN|sandbox|modeled|evaluator|effect program|state module|proc state|armed state|supported)\b/i;

test("texts that players see use no technical words", () => {
  const check = (name: string, text?: string) => assert.doesNotMatch(text ?? "", technical, name);
  for (const file of readdirSync(new URL(`${data}/champions/`, import.meta.url))) {
    const entry = champion(Number(file.replace(".json", "")));
    for (const source of [entry.passive, ...entry.spells]) {
      check(`${entry.name} ${source?.key}`, source?.coverageNote);
      for (const effect of source?.effects ?? []) check(`${entry.name} ${source?.key} ${effect.label}`, effect.description);
    }
    for (const component of entry.passive?.review.components ?? []) check(`${entry.name} passive`, component.description);
  }
  for (const entry of [...read<ItemDefinition[]>(`${data}/items.json`), ...read<RuneDefinition[]>(`${data}/runes.json`)]) check(entry.name, entry.coverageNote);

  const notes = (nodes: StepTrigger[]): string[] => nodes.flatMap((node) => [node.note ?? "", ...notes(node.children ?? [])]);
  for (const id of [78, 67, 166, 131, 2]) {
    const attacker = champion(id);
    const result = run(attacker, [action("ability", "Q", 0), action("attack", "AA", 0.3), action("ability", "R", 0.3), action("attack", "AA", 3), action("ability", "Q", 1), action("attack", "AA", 6)]);
    for (const step of result.steps) for (const text of [step.formula, ...step.warnings, ...notes(step.triggers)]) {
      check(`${attacker.name} ${step.label}`, text);
      assert.doesNotMatch(text, /champion:\d|[a-z]-[a-z]+ is now|\b[a-z]+[A-Z]/, `${attacker.name} ${step.label}: ${text}`);
    }
  }
});
