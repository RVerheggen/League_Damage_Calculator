import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { compileAbilityDamage, hit, repeat, UNKNOWN_TICK, type AbilitySource } from "../scripts/ability-damage";
import { defaultScenario } from "../src/features/calculator/defaults";
import type { ChampionDefinition, ItemDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";

const read = <T,>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const { patch } = read<{ patch: string }>("../public/data/current.json");
const champion = (id: number) => read<ChampionDefinition>(`./fixtures/16.16/champions/${id}.json`);
const items = new Map(read<ItemDefinition[]>("./fixtures/16.16/items.json").map((item) => [item.id, item]));
const closeTo = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not close to ${expected}`);
const same = (actual: number[], expected: number[]) => { assert.equal(actual.length, expected.length, `${actual}`); actual.forEach((value, index) => closeTo(value, expected[index])); };

type Step = [key: string, delay?: number, parameters?: Record<string, boolean | number | string>];
type Build = { health?: number; items?: number[]; goesOn?: boolean; target?: number; targetItems?: number[]; targetInputs?: Record<string, boolean | number>; magicResist?: number };
/** Level 1 with 100 attack damage and no ability power against 1000 health without resistances. */
function run(championId: number, steps: Step[], build: Build = {}) {
  const target = build.target ?? 67;
  const scenario = defaultScenario("16.16");
  const shared = { level: 1, runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: 1, W: 1, E: 1, R: 1 } };
  Object.assign(scenario.attacker, { ...shared, championId, itemIds: build.items ?? [], inputs: {}, overrides: { attackDamage: 100, abilityPower: 0 } });
  Object.assign(scenario.defender, { ...shared, championId: target, itemIds: build.targetItems ?? [], inputs: build.targetInputs ?? {}, currentHealth: build.health, overrides: { maxHealth: 1000, armor: 0, magicResist: build.magicResist ?? 0 } });
  scenario.settings.continueAfterLethal = build.goesOn ?? true;
  scenario.combo = steps.map(([key, delay = 0, parameters = {}], index) => ({ id: `s${index}`, actionId: `unresolved:${key}`, kind: key === "AA" ? "attack" : key === "WAIT" ? "wait" : "ability", key, delay, enabled: true, outcome: "normal", parameters }));
  return simulate(scenario, new Map([championId, target].map((id) => [id, champion(id)])), items, new Map());
}
const ticksOf = (result: ReturnType<typeof run>, id = "s0") => result.steps.filter((step) => step.causedBy === id);

test("an ability that deals damage over time ticks between the steps of the combo", () => {
  const visions = run(90, [["E"], ["AA", 1.1]]);
  // Malefic Visions: 80 damage in 4 seconds, four times per second. The cast itself deals nothing.
  closeTo(visions.steps[0].healthDamage, 0);
  same(ticksOf(visions).map((step) => step.timestamp), Array.from({ length: 16 }, (_, index) => (index + 1) / 4));
  same(ticksOf(visions).map((step) => step.healthDamage), Array(16).fill(5));
  assert.equal(visions.steps.findIndex((step) => step.id === "s1"), 5);
  // Noxious Blast hits at once and then every half second.
  same(ticksOf(run(69, [["Q"]])).map((step) => step.timestamp), [0, 0.5, 1, 1.5, 2, 2.5, 3]);
});

test("the kill comes at the tick that deals it, and nothing ticks after it", () => {
  const killed = run(90, [["E"], ["AA", 10]], { health: 23, goesOn: false });
  assert.equal(killed.lethalStepId, "s0:tick:5");
  closeTo(killed.steps.at(-1)!.timestamp, 1.25);
  closeTo(killed.steps.at(-1)!.overkill, 2);
});

test("ticks that depend on health look at the health of that moment", () => {
  // Bountiful Harvest ends with 12% of the missing health, which includes what the drain itself took.
  const drain = run(9, [["W"]]);
  const last = drain.steps.at(-1)!;
  const drained = drain.steps.slice(0, -1).reduce((sum, step) => sum + step.healthDamage, 0);
  const perTick = drain.steps[1].healthDamage;
  closeTo(last.timestamp, 2);
  closeTo(last.healthDamage, perTick + 0.12 * drained);
});

test("every tick applies its own on-hit effects", () => {
  // Infinite Duress strikes three times. A Recurve Bow adds its 15 magic damage to each of them.
  const strikes = (gear: number[]) => ticksOf(run(19, [["R"]], { items: gear })).map((step) => step.healthDamage);
  const [plain, bow] = [strikes([]), strikes([1043])];
  assert.equal(plain.length, 3);
  same(bow.map((value, index) => value - plain[index]), [15, 15, 15]);
});

test("a hit can follow after a delay or land partly with the cast", () => {
  // Chum the Waters erupts two seconds after it attaches.
  const shark = run(105, [["R"]]);
  same(shark.steps.map((step) => step.timestamp), [0, 2]);
  closeTo(shark.steps[0].healthDamage, 0);
  // Subjugate deals half at once and the rest in four parts.
  const drain = run(48, [["R"]]).steps.map((step) => step.preMitigation.total);
  same(drain, [100, 25, 25, 25, 25]);
  // Heart Zapper ends with a detonation after the seconds that were chosen.
  closeTo(run(36, [["W", 0, { hits: 2 }]]).steps.at(-1)!.timestamp, 2);
});

test("a delayed hit lands when its time is up, or at once when it is set off early", () => {
  // Explosive Charge waits four seconds, so the attack comes first.
  const bomb = run(18, [["E"], ["AA", 1]]);
  assert.deepEqual(bomb.steps.map((step) => [step.id, step.timestamp]), [["s0", 0], ["s1", 1], ["s0:tick:1", 4]]);
  closeTo(bomb.steps[0].healthDamage, 0);
  assert.ok(bomb.steps[2].healthDamage > 0);
  closeTo(run(18, [["E", 0, { seconds: 1.5 }]]).steps.at(-1)!.timestamp, 1.5);
  const early = run(18, [["E", 0, { seconds: 0 }]]);
  assert.equal(early.steps.length, 1);
  closeTo(early.steps[0].healthDamage, bomb.steps[2].healthDamage);
  // The bomb decides when the target dies.
  assert.equal(run(18, [["E"]], { health: 10, goesOn: false }).lethalStepId, "s0:tick:1");
  // Barrel Roll is at full strength after two seconds, and explodes sooner with less.
  closeTo(run(79, [["Q"]]).steps.at(-1)!.timestamp, 2);
  closeTo(run(79, [["Q", 0, { chargePercent: 50 }]]).steps.at(-1)!.timestamp, 1);
});

test("a delayed hit sets off items when it lands and not when it is cast", () => {
  const requiem = (gear: number[]) => run(30, [["R"]], { items: gear }).steps;
  const [plain, echo] = [requiem([]), requiem([6655])];
  assert.deepEqual(echo.slice(0, 2).map((step) => step.timestamp), [0, 3]);
  closeTo(echo[0].healthDamage, 0);
  assert.ok(echo[1].healthDamage > plain[1].healthDamage + 50, `${echo[1].healthDamage} against ${plain[1].healthDamage}`);
  assert.ok(echo[1].triggers.some((trigger) => /Luden/.test(trigger.label)));
});

test("a spell shield stops what lands first, not what is cast first", () => {
  const veil = { targetItems: [3102], targetInputs: { "item:3102:SpellShieldReady": true } };
  const alone = run(30, [["R"]], veil);
  assert.ok(alone.steps.every((step) => step.healthDamage === 0));
  const both = run(30, [["R"], ["Q", 1]], veil);
  closeTo(both.steps.find((step) => step.id === "s1")!.healthDamage, 0);
  assert.ok(both.steps.at(-1)!.healthDamage > 0);
});

test("a blocked cast leaves nothing behind", () => {
  // Banshee's Veil stops the first ability only.
  const veiled = run(90, [["E"], ["Q", 0.1], ["E", 0.1]], { targetItems: [3102], targetInputs: { "item:3102:SpellShieldReady": true } });
  assert.equal(ticksOf(veiled).length, 0);
  assert.equal(ticksOf(veiled, "s2").length, 16);
});

test("the notation reads its timing from the patch data and refuses names that are gone", () => {
  const data: Record<string, number> = { Damage: 60, Duration: 3, Rate: 4, Count: 6 };
  const source: AbilitySource = { ranks: 5, description: "<magicDamage>@Damage@</magicDamage>", calculation: () => null, data: (name) => name in data ? Array(5).fill(data[name]) : null };
  const over = (timing: Parameters<typeof hit>[1]) => compileAbilityDamage([hit("Damage", timing)], source).damage.parts[0].over;
  assert.deepEqual(over({ over: { lasts: "Duration", rate: "Rate" } }), { delay: 0, ticks: 12, every: 0.25 });
  assert.deepEqual(over({ over: { lasts: "Duration" } }), { delay: 0, ticks: 3 / UNKNOWN_TICK, every: UNKNOWN_TICK });
  assert.deepEqual(compileAbilityDamage([repeat("Damage", "Hits", "Count", { over: { lasts: "Duration" } })], source).damage.parts[0].over, { delay: 0, every: 0.5 });
  assert.throws(() => over({ over: { lasts: "Gone" } }), /Gone/);
});

test("no tick is lost: an ability deals the same in total as all its hits together", () => {
  const files = read<Array<{ id: number }>>(`../public/data/${patch}/champions.json`);
  const target = read<ChampionDefinition>(`../public/data/${patch}/champions/67.json`);
  let ticking = 0;
  for (const { id } of files) {
    const attacker = read<ChampionDefinition>(`../public/data/${patch}/champions/${id}.json`);
    const timed = attacker.spells.filter((spell) => spell.damage?.parts.some((part) => part.over));
    if (!timed.length) continue;
    // The same champion with everything landing at the cast.
    const instant = structuredClone(attacker);
    for (const part of instant.spells.flatMap((spell) => spell.damage?.parts ?? [])) delete part.over;
    for (const action of attacker.actions.filter((entry) => timed.some((spell) => spell.key === entry.key))) {
      const dealt = (own: ChampionDefinition) => {
        const scenario = defaultScenario(patch);
        Object.assign(scenario.attacker, { championId: id, level: 11, itemIds: [], runeIds: [], shardIds: [null, null, null], abilityRanks: { Q: 3, W: 3, E: 3, R: 2 }, overrides: { attackDamage: 200, abilityPower: 150 } });
        // So much health that the share that is missing stays next to nothing.
        Object.assign(scenario.defender, { championId: 67, level: 11, itemIds: [], runeIds: [], shardIds: [null, null, null], overrides: { maxHealth: 1e7, armor: 0, magicResist: 0 } });
        scenario.combo = [{ id: "s0", actionId: action.id, kind: action.kind, key: action.key, delay: 0, enabled: true, outcome: "normal", parameters: Object.fromEntries(action.parameters.map((entry) => [entry.id, entry.defaultValue])) }];
        return simulate(scenario, new Map([[67, target], [id, own]]), new Map(), new Map()).totals.preMitigation.total;
      };
      const [expected, actual] = [dealt(instant), dealt(attacker)];
      // The end of Bountiful Harvest counts the health that the drain took, and Infinite Duress applies on-hit effects three times instead of once.
      if ((attacker.id === 9 && action.key === "W") || (attacker.id === 19 && action.key === "R")) assert.ok(actual > expected);
      else assert.ok(Math.abs(actual - expected) <= expected * 0.001 + 0.01, `${attacker.name} ${action.key}: ${actual} instead of ${expected}`);
      ticking += 1;
    }
  }
  assert.ok(ticking > 50, `${ticking}`);
});
