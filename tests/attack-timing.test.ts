import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { attackResets } from "../scripts/wiki-values";
import { withGearOptions } from "../src/domain/gear-options";
import type { ChampionDefinition, ItemDefinition, RuneDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";
import { defaultScenario } from "../src/features/calculator/defaults";

const read = <T,>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const { patch } = read<{ patch: string }>("../public/data/current.json");
const folder = `../public/data/${patch}`;
const champion = (id: number) => read<ChampionDefinition>(`${folder}/champions/${id}.json`);
const items = new Map(read<ItemDefinition[]>(`${folder}/items.json`).map((item) => [item.id, item]));
const runes = new Map(read<RuneDefinition[]>(`${folder}/runes.json`).map((rune) => [rune.id, rune]));
const closeTo = (actual: number, expected: number, label = "") => assert.equal(Math.abs(actual - expected) < 0.005, true, `${label} ${actual} is not close to ${expected}`);
const near = (actual: number[], expected: number[]) => { assert.equal(actual.length, expected.length); actual.forEach((value, index) => closeTo(value, expected[index], `step ${index}`)); };

const [GAREN, GRAVES, JHIN, LEONA, TWITCH, BELVETH, ELISE, JINX, VAYNE] = [86, 104, 202, 89, 29, 200, 60, 222, 67];
const [TITANIC_HYDRA, HAIL_OF_BLADES] = [3748, 9923];
type Step = [key: string, delay?: number, parameters?: Record<string, boolean | number | string>, outcome?: "miss"];

function run(id: number, steps: Step[], build: { level?: number; items?: number[]; runes?: number[] } = {}) {
  const scenario = defaultScenario(patch);
  const gear = [...(build.items ?? []).map((item) => items.get(item)!), ...(build.runes ?? []).map((rune) => runes.get(rune)!)];
  const own = withGearOptions(champion(id), gear);
  Object.assign(scenario.attacker, { championId: id, level: build.level ?? 1, itemIds: build.items ?? [], runeIds: build.runes ?? [], shardIds: [null, null, null], inputs: {}, overrides: {}, abilityRanks: { Q: 1, W: 1, E: 1, R: 1 } });
  Object.assign(scenario.defender, { championId: VAYNE, itemIds: [], runeIds: [], shardIds: [null, null, null], overrides: { maxHealth: 99999 } });
  scenario.settings.continueAfterLethal = true;
  scenario.combo = steps.map(([key, delay = 0, parameters = {}, outcome], index) => ({ id: `s${index}`, kind: key === "AA" ? "attack" as const : "ability" as const, actionId: `unresolved:${key}`, key, delay, enabled: true, outcome: outcome ?? "normal", parameters }));
  const result = simulate(scenario, new Map([[id, own], [VAYNE, champion(VAYNE)]]), items, runes);
  return { result, at: result.steps.filter((step) => /^s\d+$/.test(step.id)).map((step) => step.timestamp), speed: result.openingStats.attacker.attackSpeed! };
}
const attacks = (count: number, delay = 0): Step[] => Array.from({ length: count }, () => ["AA", delay]);

test("an attack waits for attack speed, also after a miss", () => {
  const { result, at, speed } = run(GAREN, [["AA"], ["AA", 0.5], ["AA", 0, {}, "miss"], ["AA"], ["AA", 5]]);
  near(at, [0, 1 / speed, 2 / speed, 3 / speed, 3 / speed + 5]);
  closeTo(result.steps[1].waited!, 1 / speed - 0.5);
  assert.deepEqual(result.steps.map((step) => step.waitedFor), [undefined, "attack", "attack", "attack", undefined]);
});

test("attack speed won during the combo makes the next attack come sooner, up to the limit", () => {
  const plain = run(TWITCH, attacks(2)).at[1];
  assert.equal(run(TWITCH, [["Q"], ["AA"], ["AA"]]).at[2] <= plain, true);
  const quickest = [...items.values()].sort((left, right) => (right.stats.attackSpeedPercent ?? 0) - (left.stats.attackSpeedPercent ?? 0))[0].id;
  const fast = Array.from({ length: 6 }, () => quickest);
  closeTo(run(TWITCH, attacks(2), { items: fast, level: 18 }).at[1], 1 / 3.003);
  // Hail of Blades lifts the limit for its attacks.
  assert.equal(run(TWITCH, attacks(2), { items: fast, level: 18, runes: [HAIL_OF_BLADES] }).at[1] < 1 / 3.003, true);
  assert.equal(run(BELVETH, attacks(2), { items: fast, level: 18 }).at[1] < 1 / 3.003, true);
});

test("Bel'Veth and Jhin do not get the usual attack speed from levels", () => {
  const speed = (id: number, build = {}) => run(id, [["AA"]], build).speed;
  closeTo(speed(BELVETH, { level: 18 }), speed(BELVETH));
  closeTo(speed(JHIN, { level: 18 }), 0.625 * (1 + 0.03 * 17));
  closeTo(speed(JHIN, { items: [3085] }), 0.625);
});

test("some abilities reset the attack, and only in the right form", () => {
  near(run(GAREN, [["AA"], ["Q", 0.2], ["AA"], ["AA"]]).at, [0, 0.2, 0.2, 0.2 + 1 / run(GAREN, [["AA"]]).speed]);
  const spider = (form: string) => run(ELISE, [["AA"], ["W", 0.2, { form }], ["AA"]]).result.steps.find((step) => step.id === "s2")!.waited;
  assert.deepEqual([spider("spider") === undefined, spider("human") === undefined], [true, false]);
  // The empowered attack of Shield of Daybreak does not make the next one wait.
  near(run(LEONA, [["AA"], ["Q", 0.2], ["AA"], ["AA"]]).at, [0, 0.2, 0.2, 0.2]);
});

test("Titanic Hydra resets the attack when it is ready", () => {
  const use = { passiveUseTitanicHydra: true };
  const { at, speed } = run(GAREN, [["AA"], ["AA", 0.1, use], ["AA", 0.1, use]], { items: [TITANIC_HYDRA] });
  near(at, [0, 0.1, 0.1 + 1 / speed]);
});

test("Jhin reloads after four shots and Graves after two, unless Quickdraw loads one", () => {
  const jhin = run(JHIN, attacks(5));
  near(jhin.at, [0, 1.6, 3.2, 4.8, 7.3]);
  assert.equal(jhin.result.steps[4].waitedFor, "reload");
  const graves = run(GRAVES, attacks(4));
  near(graves.at, [0, 0, 2.08, 2.08]);
  near(run(GRAVES, [["AA"], ["AA"], ["E", 0.1], ["AA"], ["AA"]]).at, [0, 0, 0.1, 0.1, 2.18]);
  // Left alone for long enough, both shells are back.
  near(run(GRAVES, [["AA"], ["AA", 4], ["AA"], ["AA"]]).at, [0, 4, 4, 6.08]);
  assert.equal(run(GRAVES, attacks(3), { level: 18 }).at[2] < 2.08, true);
});

test("every ability on the reset list is still in the patch, and the raised limits arrive", () => {
  const found = readdirSync(new URL(`${folder}/champions/`, import.meta.url)).flatMap((file) => read<ChampionDefinition>(`${folder}/champions/${file}`))
    .flatMap((entry) => entry.spells.filter((spell) => spell.resetsAttack).map((spell) => `champion:${entry.id}:${spell.key}`));
  assert.deepEqual(found.sort(), Object.keys(attackResets).sort());
  assert.equal(JSON.stringify(champion(JINX).effectPrograms).includes('"attackSpeedCap":90'), true);
});
