import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { withoutAttackTimer } from "./champion-fixture";
import { stackThenProc } from "../scripts/effect-templates";
import { abilitiesApplyingOnHit, crowdControlWithoutDamage } from "../scripts/wiki-values";
import { defaultScenario } from "../src/features/calculator/defaults";
import type { ChampionDefinition, ItemDefinition, RuneDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";
import { prefersAbilityPower } from "../src/domain/stats";

const read = <T,>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const items = new Map(read<ItemDefinition[]>("./fixtures/16.16/items.json").map((item) => [item.id, item]));
const runes = new Map(read<RuneDefinition[]>("./fixtures/16.16/runes.json").map((rune) => [rune.id, rune]));
const champions = new Map([67, 81, 103, 2, 41, 45, 22].map((id) => [id, withoutAttackTimer(read<ChampionDefinition>(`./fixtures/16.16/champions/${id}.json`))]));
const closeTo = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not close to ${expected}`);

type Step = [key: string, delay?: number, outcome?: "normal" | "miss" | "crit", parameters?: Record<string, boolean | number | string>];
/** Level 1 against 1000 health without resistances, so every number in a test can be checked by hand. */
function run(championId: number, steps: Step[], build: { items?: number[]; runes?: number[]; ad?: number; ap?: number; health?: number; armor?: number; magicResist?: number; derived?: boolean; quick?: boolean } = {}) {
  const scenario = defaultScenario("16.16");
  const base = champions.get(championId)!.stats.attackDamage;
  Object.assign(scenario.attacker, { championId, level: 1, itemIds: build.items ?? [], runeIds: build.runes ?? [], shardIds: [null, null, null], abilityRanks: { Q: 1, W: 0, E: 1, R: 1 }, overrides: build.derived ? {} : { attackDamage: build.ad ?? base, abilityPower: build.ap ?? 0 } });
  Object.assign(scenario.defender, { championId: 67, level: 1, itemIds: [], runeIds: [], shardIds: [null, null, null], currentHealth: build.health, overrides: { maxHealth: 1000, armor: build.armor ?? 0, magicResist: build.magicResist ?? 0 } });
  scenario.settings.continueAfterLethal = true;
  scenario.combo = steps.map(([key, delay = 0, outcome = "normal", parameters = {}], index) => ({ id: `s${index}`, actionId: `unresolved:${key}`, kind: key === "AA" ? "attack" : key === "WAIT" ? "wait" : "ability", key, delay, enabled: true, outcome, parameters }));
  // Without cooldowns, one ability can be used at any moment.
  const used = build.quick ? new Map([...champions].map(([id, entry]) => [id, { ...entry, spells: entry.spells.map((spell) => ({ ...spell, cooldown: [0, 0, 0, 0, 0] })) }])) : champions;
  const result = simulate(scenario, used, items, runes);
  return { steps: result.steps, stats: result.attackerStats, base };
}

test("the shared pattern rejects unusable stack values", () => {
  const shape = { id: "x", key: "x", label: "X", duration: 3, buildOn: [{ event: "on-hit" as const }] };
  assert.throws(() => stackThenProc({ ...shape, required: Number.NaN }), /invalid stack values/);
  assert.throws(() => stackThenProc({ ...shape, required: 3, maximum: 2 }), /invalid stack values/);
});

test("Spellblade empowers one hit after a cast, then waits for its cooldown", () => {
  for (const [id, type, bonus] of [[3057, "physical", (base: number) => base], [3078, "physical", (base: number) => 2 * base], [6662, "physical", (base: number) => 1.5 * base], [3100, "magic", (base: number, ap: number) => 0.75 * base + 0.45 * ap]] as const) {
    const plain = run(67, [["AA"]], { ap: 100 });
    const { steps, base } = run(67, [["R", 0, "miss"], ["AA", 0.2], ["AA", 0.2], ["R", 0.2, "miss"], ["AA", 0.2], ["R", 1.5, "miss"], ["AA", 0.2]], { items: [id], ap: 100, quick: true });
    const extra = [1, 2, 4, 6].map((index) => steps[index].preMitigation.total - plain.steps[0].preMitigation.total);
    // Final Hour adds attack damage in every step, so compare against the unempowered second attack.
    closeTo(extra[0] - extra[1], bonus(base, 100));
    closeTo(extra[2], extra[1]);
    closeTo(extra[3] - extra[1], bonus(base, 100));
    assert.ok(steps[1].preMitigation[type] > steps[2].preMitigation[type]);
  }
});

test("Spellblade expires, survives a miss, and never doubles with a second Spellblade item", () => {
  const { base } = run(67, [["AA"]]);
  const total = (steps: Step[], ids: number[]) => run(67, steps, { items: ids }).steps.at(-1)!.preMitigation.total;
  // Tumble itself adds damage, so the same combo without the item is the baseline.
  const gain = (steps: Step[], ids = [3057]) => total(steps, ids) - total(steps, []);
  closeTo(gain([["Q"], ["WAIT", 10.1], ["AA"]]), 0);
  closeTo(gain([["Q"], ["AA", 0.1, "miss"], ["AA", 0.1]]), base);
  closeTo(gain([["Q"], ["AA", 0.1]], [3057, 3057]), base);
});

test("abilities that apply on-hit effects consume Spellblade and carry on-hit items", () => {
  const plain = run(81, [["Q"]], { ap: 100 }).steps[0].preMitigation;
  const { steps, base } = run(81, [["Q"], ["AA", 0.1]], { items: [3057, 3115], ap: 100 });
  closeTo(steps[0].preMitigation.physical - plain.physical, base);
  closeTo(steps[0].preMitigation.magic - plain.magic, 15 + 0.15 * 100);
  closeTo(steps[1].preMitigation.physical, base);
  const noOnHit = run(103, [["Q"]], { items: [3115], ap: 100 }).steps[0].preMitigation.total;
  closeTo(noOnHit, run(103, [["Q"]], { ap: 100 }).steps[0].preMitigation.total);
});

test("Blade of the Ruined King uses current health and separate melee and ranged values", () => {
  const ranged = run(67, [["AA"], ["AA", 0.1]], { items: [3153] });
  closeTo(ranged.steps[0].preMitigation.physical, ranged.base + 0.06 * 1000);
  closeTo(ranged.steps[1].preMitigation.physical, ranged.base + 0.06 * (1000 - ranged.steps[0].healthDamage));
  const melee = run(2, [["AA"]], { items: [3153] });
  closeTo(melee.steps[0].preMitigation.physical, melee.base + 0.09 * 1000);
  closeTo(run(2, [["AA", 0, "miss"]], { items: [3153] }).steps[0].preMitigation.total, 0);
});

test("Electrocute needs three hits within three seconds of the first and picks its type by contribution", () => {
  const proc = (steps: Step[], build = {}) => {
    const withRune = run(103, steps, { runes: [8112], ...build }).steps.map((step) => step.preMitigation);
    return run(103, steps, build).steps.map((step, index) => ({ physical: withRune[index].physical - step.preMitigation.physical, magic: withRune[index].magic - step.preMitigation.magic }));
  };
  const quick = proc([["AA"], ["Q", 0.5], ["AA", 0.5], ["AA", 0.1], ["AA", 0.1], ["AA", 0.1]]);
  assert.deepEqual(quick.map((step) => Math.round(step.magic)), [0, 0, 70, 0, 0, 0]);
  // The window belongs to the first hit: refreshing it would wrongly trigger here.
  assert.ok(proc([["AA"], ["AA", 1.6], ["AA", 1.6]]).every((step) => Math.abs(step.magic) + Math.abs(step.physical) < 0.01));
  const base = champions.get(103)!.stats.attackDamage;
  closeTo(proc([["AA"], ["AA", 0.1], ["AA", 0.1]], { ad: base + 50, ap: 20 })[2].physical, 70 + 5 + 1);
  // More AP than bonus AD, but the AD ratio contributes more.
  closeTo(proc([["AA"], ["AA", 0.1], ["AA", 0.1]], { ad: base + 50, ap: 80 })[2].physical, 70 + 5 + 4);
});

test("Press the Attack refreshes its stacks and amplifies only later damage", () => {
  const { steps, base } = run(2, [["AA"], ["AA", 3.5], ["AA", 3.5], ["AA", 0.5], ["WAIT", 5.1], ["AA"]], { runes: [8005] });
  closeTo(steps[2].preMitigation.total, base + 40);
  closeTo(steps[3].preMitigation.total, base * 1.08);
  closeTo(steps[5].preMitigation.total, base);
  closeTo(run(2, [["AA"], ["AA", 4.1], ["AA", 0.1]], { runes: [8005] }).steps[2].preMitigation.total, base);
});

test("Coup de Grace amplifies damage only after the target drops below 40% health", () => {
  const { steps, base } = run(2, [["AA"], ["AA", 0.1]], { runes: [8014], health: 410 });
  closeTo(steps[0].preMitigation.total, base);
  closeTo(steps[1].preMitigation.total, base * 1.08);
  closeTo(run(2, [["AA"]], { runes: [8014], health: 399 }).steps[0].preMitigation.total, base * 1.08);
});

test("equal AD and AP fall back to the champion's adaptive type", () => {
  assert.equal(champions.get(103)!.stats.adaptiveType, "magic");
  assert.equal(champions.get(67)!.stats.adaptiveType, "physical");
  assert.equal(prefersAbilityPower(0, 0, "magic"), true);
  assert.equal(prefersAbilityPower(0, 0, "physical"), false);
  assert.equal(prefersAbilityPower(20, 21, "physical"), true);
});

test("current data labels an item or rune as modeled only when it has an effect", () => {
  const { patch } = read<{ patch: string }>("../public/data/current.json");
  const current = [...read<ItemDefinition[]>(`../public/data/${patch}/items.json`), ...read<RuneDefinition[]>(`../public/data/${patch}/runes.json`)];
  for (const entry of current) {
    const hasEffect = Boolean(entry.effectPrograms?.length || entry.staticModifiers?.length);
    // Something that is only partly covered may still have a working part, and it always says what is missing.
    if (entry.classification === "partial") assert.ok(hasEffect && /Not counted yet/.test(entry.coverageNote ?? ""), entry.name);
    else if (entry.classification !== "stat-only") assert.equal(entry.classification === "modeled", hasEffect, entry.name);
  }
  for (const name of ["Sheen", "Trinity Force", "Lich Bane", "Iceborn Gauntlet", "Blade of The Ruined King", "Nashor's Tooth", "Electrocute", "Press the Attack", "Coup de Grace"]) {
    assert.equal(current.find((entry) => entry.name === name)?.classification, "modeled", name);
  }
  for (const [source, name] of Object.entries(abilitiesApplyingOnHit)) {
    const [, id, key] = source.split(":");
    const spell = read<ChampionDefinition>(`../public/data/${patch}/champions/${id}.json`).spells.find((entry) => entry.key === key);
    assert.equal(spell?.name, name, `${source} changed, so recheck it on the wiki`);
    assert.equal(spell?.appliesOnHit, true);
  }
});

test("Gangplank Q reads its referenced description, deals damage, and applies on-hit effects", () => {
  const spell = champions.get(41)!.spells.find((entry) => entry.key === "Q")!;
  assert.equal(spell.damageType, "physical");
  assert.doesNotMatch(spell.description, /\{\{/);
  const { steps, base } = run(41, [["Q"]]);
  closeTo(steps[0].preMitigation.physical, 10 + base);
  closeTo(run(41, [["Q"]], { items: [3057] }).steps[0].preMitigation.physical, 10 + base + base);
});

test("crowd control without damage counts once for Electrocute, and a miss does not", () => {
  const last = (steps: Step[], runeIds: number[]) => run(45, steps, { runes: runeIds }).steps.at(-1)!.preMitigation.total;
  const gain = (steps: Step[]) => last(steps, [8112]) - last(steps, []);
  closeTo(gain([["E"], ["AA", 0.2], ["AA", 0.2]]), 70);
  closeTo(gain([["E", 0, "miss"], ["AA", 0.2], ["AA", 0.2]]), 0);
  closeTo(gain([["E"], ["AA", 0.2]]), 0);
  // It is not a damaging hit, so Scorch must not start from it.
  closeTo(run(45, [["E"], ["WAIT", 2]], { runes: [8237] }).steps.reduce((sum, step) => sum + step.healthDamage, 0), 0);
});

test("item penetration applies, combines by multiplying, and never goes below zero", () => {
  const physical = (ids: number[], armor: number) => run(67, [["AA"]], { items: ids, armor }).steps[0].healthDamage;
  const { base } = run(67, [["AA"]]);
  closeTo(physical([3033], 100), base * 100 / (100 + 70));
  closeTo(run(67, [], { items: [3036, 3033] }).stats.percentArmorPen, 100 - 65 * 70 / 100);
  const magic = (ids: number[], magicResist: number) => run(103, [["Q", 0, "normal", { returnHit: false }]], { items: ids, magicResist }).steps[0].healthDamage;
  const plain = magic([], 0);
  closeTo(magic([3135], 100), plain * 100 / 160);
  closeTo(magic([3020], 50), plain * 100 / (100 + 50 - items.get(3020)!.stats.flatMagicPen));
  closeTo(magic([3020, 4645], 5), plain);
});

test("critical strikes use the champion's own value and Infinity Edge adds to it", () => {
  const { steps, base } = run(67, [["AA", 0, "crit"]]);
  closeTo(steps[0].preMitigation.total, base * 2);
  closeTo(run(67, [["AA", 0, "crit"]], { items: [3031] }).steps[0].preMitigation.total, base * 2.3);
  assert.equal(champions.get(22)!.stats.critDamage, 100);
});

test("Rabadon's Deathcap raises total ability power, including power gained during the fight", () => {
  closeTo(run(103, [], { items: [3089], derived: true }).stats.abilityPower, 130 * 1.3);
  const magic = (ids: number[], runeIds: number[]) => run(103, [["Q"], ["AA", 0.5], ["AA", 0.5], ["Q", 0.5]], { items: ids, runes: runeIds, derived: true, quick: true }).steps.at(-1)!.preMitigation.magic;
  closeTo((magic([3089], [8010]) - magic([3089], [])) / (magic([3135], [8010]) - magic([3135], [])), 1.3);
});

test("current data applies every penetration and crit stat in the shop text", () => {
  const { patch } = read<{ patch: string }>("../public/data/current.json");
  for (const item of read<ItemDefinition[]>(`../public/data/${patch}/items.json`)) {
    for (const line of item.statsText ?? []) {
      const match = line.match(/^([\d.]+)(%?)\s*(Armor Penetration|Magic Penetration|Critical Strike Damage|Adaptive Force)$/);
      if (!match) continue;
      const { stats } = item;
      const value = match[3] === "Critical Strike Damage" ? stats.critDamagePercent
        : match[3] === "Adaptive Force" ? stats.adaptiveForce
        : match[3] === "Armor Penetration" ? stats.percentArmorPen
        : match[3] === "Magic Penetration" ? (match[2] ? stats.percentMagicPen : stats.flatMagicPen) : undefined;
      assert.ok(value !== undefined, item.name);
      closeTo(value, Number(match[1]));
    }
  }
  for (const [source, entry] of Object.entries(crowdControlWithoutDamage)) {
    const [, id, key] = source.split(":");
    const spell = read<ChampionDefinition>(`../public/data/${patch}/champions/${id}.json`).spells.find((candidate) => candidate.key === key);
    assert.equal(spell?.name, entry.name, source);
    assert.equal(Boolean(spell?.appliesCrowdControl), entry.effect === "applies", source);
  }
});

test("an ability that names several damage types uses the type of the formula in use", () => {
  const spell = champions.get(103)!.spells.find((entry) => entry.key === "Q")!;
  assert.equal(spell.damageType, "magic");
  const [firstHit, bothHits] = [false, true].map((returnHit) => run(103, [["Q", 0, "normal", { returnHit }]], { magicResist: 100 }).steps[0]);
  closeTo(firstHit.healthDamage, firstHit.preMitigation.magic / 2);
  assert.equal(firstHit.preMitigation.true, 0);
  // The orb comes back as true damage, which ignores magic resist.
  closeTo(bothHits.healthDamage, firstHit.healthDamage + firstHit.preMitigation.magic);
});
