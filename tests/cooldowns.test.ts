import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { applyCooldownRule } from "../scripts/cooldown-catalog";
import { defaultScenario } from "../src/features/calculator/defaults";
import type { ChampionDefinition, ComboAction, ItemDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";

const read = <T,>(name: string) => JSON.parse(readFileSync(new URL(`./fixtures/16.16/${name}.json`, import.meta.url), "utf8")) as T;
const items = new Map(read<ItemDefinition[]>("items").map((item) => [item.id, item]));
const [OLAF, VEIGAR, BELVETH, KSANTE, VAYNE] = [2, 45, 200, 897, 67];
const champions = new Map([OLAF, VEIGAR, BELVETH, KSANTE, VAYNE].map((id) => [id, read<ChampionDefinition>(`champions/${id}`)]));
const [KINDLEGEM, CHAIN_VEST, NEGATRON, RECURVE_BOW] = [3067, 1031, 1057, 1043];
const HASTE = 10;

type Step = [key: "Q" | "W" | "R" | "WAIT", delay?: number, parameters?: ComboAction["parameters"], outcome?: "miss"];
function run(championId: number, steps: Step[], build: { items?: number[]; inputs?: Record<string, number | boolean>; rank?: number } = {}) {
  const scenario = defaultScenario("16.16");
  const rank = build.rank ?? 1;
  Object.assign(scenario.attacker, { championId, level: 1, itemIds: build.items ?? [], runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: rank, W: rank, E: 1, R: 1 }, inputs: build.inputs ?? {}, overrides: {} });
  Object.assign(scenario.defender, { championId: VAYNE, itemIds: [], runeIds: [], shardIds: [null, null, null], overrides: { maxHealth: 9999 } });
  scenario.settings.continueAfterLethal = true;
  scenario.combo = steps.map(([key, delay = 0, parameters = {}, outcome = undefined], index) => ({ id: `s${index}`, kind: key === "WAIT" ? "wait" : "ability", actionId: `unresolved:${key}`, key, delay, enabled: true, outcome: outcome ?? "normal", parameters }));
  return simulate(scenario, champions, items, new Map());
}
/** Seconds the last step waited, or 0 when its ability was ready. */
const wait = (...given: Parameters<typeof run>) => run(...given).steps.filter((step) => /^s\d+$/.test(step.id)).at(-1)!.waited ?? 0;
const closeTo = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.0051, `${actual} is not close to ${expected}`);

test("the items used here give what the tests count with", () => {
  const stats = (id: number, champion: number) => run(champion, [["Q"]], { items: [id] }).openingStats.attacker;
  assert.equal(stats(KINDLEGEM, OLAF).abilityHaste, HASTE);
  assert.equal(stats(CHAIN_VEST, KSANTE).bonusArmor, 40);
});

test("Undertow is ready early when Olaf picks up the axe", () => {
  closeTo(wait(OLAF, [["Q"], ["Q"]]), 9);
  closeTo(wait(OLAF, [["Q", 0, { passiveAxePickedUp: true }], ["Q"]]), 2.5);
  closeTo(wait(OLAF, [["Q", 0, { passiveAxePickedUp: true }], ["Q"]], { items: [KINDLEGEM] }), 2.5 / 1.1);
  assert.equal(wait(OLAF, [["Q", 0, { passiveAxePickedUp: true }], ["Q", 2.6]]), 0);
});

test("every 50 stacks take 10% off the cooldown of Dark Matter, before haste", () => {
  const stacks = (amount: number, itemIds: number[] = []) => wait(VEIGAR, [["W"], ["W"]], { inputs: { "champion:45:P:collected": amount }, items: itemIds });
  closeTo(stacks(0), 8);
  closeTo(stacks(49), 8);
  closeTo(stacks(50), 7.2);
  closeTo(stacks(149), 6.48);
  closeTo(stacks(100, [KINDLEGEM]), 6.48 / 1.1);
});

test("resistances shorten Ntofo Strikes down to 2 seconds, and haste does not", () => {
  const strikes = (itemIds: number[]) => wait(KSANTE, [["Q"], ["Q"]], { items: itemIds });
  closeTo(strikes([]), 3.5);
  closeTo(strikes([KINDLEGEM]), 3.5);
  // 40 of the 120 bonus resistances take a third of the 1.5 seconds.
  closeTo(strikes([CHAIN_VEST]), 3);
  closeTo(strikes([CHAIN_VEST, CHAIN_VEST, NEGATRON, NEGATRON]), 2);
  closeTo(wait(KSANTE, [["Q", 0, { passiveAllOut: true }], ["Q"]]), 3.5 * 2 / 3);
});

test("All Out makes Ntofo Strikes ready at once after two hits", () => {
  const after = (...steps: Step[]) => wait(KSANTE, [...steps, ["R", 0.1], ["Q"]]);
  closeTo(after(["Q"], ["Q", 3.5]), 0);
  closeTo(after(["Q"]), 3.4);
  closeTo(after(["Q"], ["Q", 3.5, {}, "miss"]), 3.4);
  // The third strike uses the stacks up, and they fade after 6 seconds.
  closeTo(after(["Q"], ["Q", 3.5], ["Q", 3.5]), 3.4);
  closeTo(after(["Q"], ["Q", 6.5]), 3.4);
  // A fourth strike starts over, and All Out takes the stacks away.
  closeTo(after(["Q"], ["Q", 3.5], ["Q", 3.5], ["Q", 3.5]), 3.4);
  const quickUltimate = { ...champions.get(KSANTE)!, spells: champions.get(KSANTE)!.spells.map((spell) => spell.key === "R" ? { ...spell, cooldown: [0, 0, 0, 0, 0] } : spell) };
  const normal = champions.get(KSANTE)!;
  champions.set(KSANTE, quickUltimate);
  closeTo(after(["Q"], ["Q", 3.5], ["R"], ["Q", 3.5]), 3.4);
  champions.set(KSANTE, normal);
});

test("K'Sante keeps the shorter cooldown of his bonus resistances while All Out", () => {
  const settings = Object.fromEntries((champions.get(KSANTE)!.inputs ?? []).filter((input) => input.id.startsWith("champion:897:R")).map((input) => [input.id, true]));
  assert.ok(Object.keys(settings).length > 0);
  closeTo(wait(KSANTE, [["Q"], ["Q"]], { items: [CHAIN_VEST], inputs: settings }), 3);
});

test("each direction of Void Surge has its own cooldown", () => {
  const to = (direction: string, delay = 0): Step => ["Q", delay, { direction }];
  // At rank 5 there is 1 second between dashes and 12 for the same direction.
  closeTo(wait(BELVETH, [to("up"), to("right")], { rank: 5 }), 1);
  assert.equal(wait(BELVETH, [to("up"), to("right", 1.1)], { rank: 5 }), 0);
  closeTo(wait(BELVETH, [to("up"), to("up", 2)], { rank: 5 }), 10);
  // Without a chosen direction a fifth dash has to wait for the first one.
  const free = (count: number) => wait(BELVETH, Array.from({ length: count }, (_, index): Step => ["Q", index ? 2 : 0]), { rank: 5 });
  assert.equal(free(4), 0);
  closeTo(free(5), 4);
  // Bonus attack speed counts as haste, a fifth of its percentage. Ability haste does not count.
  const speed = run(BELVETH, [["Q"]], { items: [RECURVE_BOW] }).openingStats.attacker.bonusAttackSpeed!;
  assert.ok(speed > 0);
  closeTo(wait(BELVETH, [to("up"), to("up")], { rank: 5, items: [RECURVE_BOW] }), 12 / (1 + 0.2 * speed));
  closeTo(wait(BELVETH, [to("up"), to("up")], { rank: 5, items: [KINDLEGEM] }), 12);
});

test("Above and Below makes one direction ready again when it hits", () => {
  const dashes = (outcome?: "miss", direction = "any") => wait(BELVETH, [["Q", 0, { direction: "up" }], ["W", 1.5, { direction }, outcome], ["Q", 0.5, { direction: "up" }]], { rank: 5 });
  assert.equal(dashes(), 0);
  assert.equal(dashes(undefined, "up"), 0);
  closeTo(dashes(undefined, "left"), 10);
  closeTo(dashes("miss"), 10);
});

test("a cooldown rule whose numbers left the patch data stops instead of guessing", () => {
  assert.throws(() => applyCooldownRule("897:Q", { cooldown: [3.5] }, () => null), /MinCD is not in the patch data/);
});
