import { decimal, whole } from "../src/domain/format.ts";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { action, defaultScenario } from "../src/features/calculator/defaults";
import type { ChampionDefinition, ItemDefinition, RuneDefinition, StepTrigger, SummonerSpellDefinition } from "../src/domain/model";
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

test("a step waits until its ability is ready", () => {
  const steps = [action("ability", "Q", 0), action("ability", "Q", 1), action("attack", "AA", 0.5)];
  const result = run(poppy, steps);
  const cooldown = poppy.spells[0].cooldown[4];
  const [first, second, attack] = steps.map(({ id }) => result.steps.find((step) => step.id === id)!);
  assert.equal(first.waited, undefined);
  assert.equal(second.waited, cooldown - 1);
  assert.equal(second.timestamp, cooldown);
  assert.equal(attack.timestamp, cooldown + 0.5);
  // The second part of the same cast has no cooldown of its own, and does not restart the first one.
  const parts = run(poppy, [action("ability", "Q", 0), action("ability", "Q2", 1), action("ability", "Q", 1)]);
  assert.deepEqual(parts.steps.map((step) => step.waited ?? 0), [0, 0, cooldown - 2]);
});

test("the target can die while a step waits, and that step never happens", () => {
  // Ignite burns on while the second Ignite is on cooldown.
  const spells = read<SummonerSpellDefinition[]>(`${data}/summoner-spells.json`);
  const ignite = spells.find((spell) => spell.name === "Ignite")!;
  const cast = (): ReturnType<typeof action> => ({ ...action("ability", "IGNITE", 0), kind: "summoner", actionId: `summoner:${ignite.id}` });
  const scenario = defaultScenario(patch);
  scenario.defender.currentHealth = 100;
  scenario.combo = [cast(), cast()];
  const champions = new Map([[poppy.id, poppy], [taric.id, taric]]);
  const index = new Map([[ignite.id, ignite]]);
  const result = simulate(scenario, champions, new Map(), new Map(), index);
  assert.ok(result.lethalStepId);
  assert.equal(result.steps.some((step) => step.id === scenario.combo[1].id), false);
  assert.ok(result.steps.at(-1)!.timestamp < 6);
  scenario.defender.currentHealth = null;
  assert.equal(simulate(scenario, champions, new Map(), new Map(), index).steps.find((step) => step.id === scenario.combo[1].id)?.waited, ignite.cooldown);
});

test("an ability without skill points does nothing", () => {
  const result = run(poppy, [action("ability", "R", 0), action("ability", "R", 1)], { Q: 1, W: 0, E: 0, R: 0 });
  assert.deepEqual(result.steps.map((step) => [step.unlearned, step.healthDamage, step.waited]), [[true, 0, undefined], [true, 0, undefined]]);
  // Forms that are there from level 1 need no points.
  for (const id of [60, 126, 76]) assert.equal(run(champion(id), [action("ability", "R", 0)], { Q: 1, W: 0, E: 0, R: 0 }).steps[0].unlearned, undefined, String(id));
});

test("the standard setup has no waits in it", () => {
  const result = simulate(defaultScenario(patch), new Map([[poppy.id, poppy], [taric.id, taric]]), new Map(), new Map());
  assert.deepEqual(result.steps.filter((step) => step.waited || step.unlearned), []);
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

test("numbers read the same whatever the language of the browser", () => {
  assert.deepEqual([whole(1179.6), decimal(1.125), decimal(4.06, 1), decimal(2)], ["1,180", "1.13", "4.1", "2"]);
});

test("ability and item texts have their numbers", () => {
  const { patch } = JSON.parse(readFileSync("public/data/current.json", "utf8"));
  const gap = /@|%i:|\{\{|NaN|undefined| (?:for|after|over|within) seconds| by [%.]|\(\)|(?<!\d) %(?! \/)/;
  const folder = `public/data/${patch}/champions`;
  const spells = readdirSync(folder).flatMap((file) => {
    const champion = JSON.parse(readFileSync(`${folder}/${file}`, "utf8"));
    return champion.spells.map((spell: { key: string; description: string }) => [`${champion.name} ${spell.key}`, spell.description]);
  });
  const items = JSON.parse(readFileSync(`public/data/${patch}/items.json`, "utf8")).map((item: { name: string; effectText?: string }) => [item.name, item.effectText ?? ""]);
  assert.deepEqual([...spells, ...items].filter(([, text]) => gap.test(text)), []);
  const texts = Object.fromEntries(spells);
  assert.equal(texts["Garen E"].includes("(+ 40/43/46/49/52% total AD) physical damage several times"), true);
  assert.equal(texts["Shyvana E"].includes("Slowing by 30% for 2 seconds"), true);
});
