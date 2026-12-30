import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { withoutAttackTimer } from "./champion-fixture";
import { defaultScenario } from "../src/features/calculator/defaults";
import { withGearOptions } from "../src/domain/gear-options";
import type { ChampionDefinition, ItemDefinition, RuneDefinition } from "../src/domain/model";
import { simulate } from "../src/domain/simulate";

const read = <T,>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const { patch } = read<{ patch: string }>("../public/data/current.json");
const load = (folder: string) => ({
  items: new Map(read<ItemDefinition[]>(`${folder}/items.json`).map((item) => [item.id, item])),
  runes: new Map(read<RuneDefinition[]>(`${folder}/runes.json`).map((rune) => [rune.id, rune])),
  champions: new Map([67, 81, 86, 103, 157, 427].filter((id) => existsSync(new URL(`${folder}/champions/${id}.json`, import.meta.url))).map((id) => [id, withoutAttackTimer(read<ChampionDefinition>(`${folder}/champions/${id}.json`))])),
});
const pinned = load("./fixtures/16.16");
const current = load(`../public/data/${patch}`);
const closeTo = (actual: number, expected: number, label = "") => assert.ok(Math.abs(actual - expected) < 0.01, `${label} ${actual} is not close to ${expected}`);

const [VAYNE, EZREAL, GAREN, AHRI, YASUO, IVERN] = [67, 81, 86, 103, 157, 427];
type Step = [key: string, delay?: number, parameters?: Record<string, boolean | number | string>, outcome?: "normal" | "miss" | "crit"];
type Build = { items?: number[]; runes?: number[]; shards?: number[]; ad?: number; ap?: number; level?: number; inputs?: Record<string, boolean | number>; ownHealth?: number; derived?: boolean };
type Target = Omit<Build, "ownHealth"> & { health?: number; maxHealth?: number; armor?: number; magicResist?: number; championId?: number };

/** 100 attack damage at level 1 against 2000 health without resistances, so every number can be checked by hand. */
function run(championId: number, steps: Step[], build: Build = {}, target: Target = {}, data = pinned, continueAfterLethal = true) {
  const scenario = defaultScenario("16.16");
  const gear = [...(build.items ?? []).map((id) => data.items.get(id)!), ...[...(build.runes ?? []), ...(build.shards ?? [])].map((id) => data.runes.get(id)!)];
  const champions = new Map(data.champions).set(championId, withGearOptions(data.champions.get(championId)!, gear));
  const side = (entry: Build) => ({ level: entry.level ?? 1, itemIds: entry.items ?? [], runeIds: entry.runes ?? [], shardIds: entry.shards ?? [], inputs: entry.inputs ?? {} });
  Object.assign(scenario.attacker, side(build), { championId, currentHealth: build.ownHealth ?? null, abilityRanks: { Q: 1, W: 0, E: 1, R: 1 }, overrides: build.derived ? {} : { attackDamage: build.ad ?? 100, abilityPower: build.ap ?? 0 } });
  Object.assign(scenario.defender, side(target), { championId: target.championId ?? VAYNE, currentHealth: target.health ?? null, overrides: target.derived ? {} : { maxHealth: target.maxHealth ?? 2000, armor: target.armor ?? 0, magicResist: target.magicResist ?? 0 } });
  scenario.settings.continueAfterLethal = continueAfterLethal;
  scenario.combo = steps.map(([key, delay = 0, parameters = {}, outcome = "normal"], index) => ({ id: `s${index}`, actionId: `unresolved:${key}`, kind: key === "AA" ? "attack" : key === "WAIT" ? "wait" : "ability", key, delay, enabled: true, outcome, parameters }));
  return simulate(scenario, champions, data.items, data.runes);
}
const attacks = (count: number, delay = 0.5): Step[] => Array.from({ length: count }, () => ["AA", delay]);
const dealt = (result: ReturnType<typeof run>) => result.steps.map((step) => step.healthDamage);
const total = (result: ReturnType<typeof run>) => dealt(result).reduce((left, right) => left + right, 0);
const same = (actual: number[], expected: number[]) => { assert.equal(actual.length, expected.length, actual.join(", ")); actual.forEach((value, index) => closeTo(value, expected[index], `step ${index + 1}:`)); };
/** One hit of Ahri Q deals 35 magic damage here. */
const oneOrb: Step = ["Q", 0, { returnHit: false }];

test("Kraken Slayer hits on the third attack and grows with missing health", () => {
  // Ranged at level 1: 120, up to 75% more. The target misses 200 of 2000 health. Vayne's own third hit is not there without W.
  same(dealt(run(VAYNE, attacks(4), { items: [6672] })), [100, 100, 100 + 120 * 1.075, 100]);
});

test("Black Cleaver lowers armor for the attack that adds the stack and stops at five", () => {
  const armor = (stacks: number) => 100 * 100 / (200 - 6 * stacks);
  same(dealt(run(VAYNE, attacks(7), { items: [3071] }, { armor: 100 })), [1, 2, 3, 4, 5, 5, 5].map(armor));
});

test("Terminus takes turns between resistances and penetration, and only for the attacker", () => {
  // 30 + 10% of 40 bonus attack damage on hit. Every second attack adds 10% penetration for the next one.
  const hit = (penetration: number) => 100 * 100 / (200 - penetration) + 34;
  same(dealt(run(VAYNE, attacks(7), { items: [3302] }, { armor: 100 })), [0, 0, 10, 10, 20, 20, 30].map(hit));
  same(dealt(run(VAYNE, attacks(4), {}, { items: [3302] })), [100, 100, 100, 100]);
});

test("Guinsoo's Rageblade repeats on-hit effects on every third attack at full stacks", () => {
  same(dealt(run(VAYNE, attacks(8), { items: [3124, 1043] })), [145, 145, 145, 145, 145, 145, 190, 145]);
});

test("Lord Dominik's Regards grows with the target's bonus health up to its cap", () => {
  const base = pinned.champions.get(VAYNE)!.stats.health;
  closeTo(dealt(run(VAYNE, [["AA"]], { items: [3036] }, { maxHealth: base + 750 }))[0], 107.5);
  closeTo(dealt(run(VAYNE, [["AA"]], { items: [3036] }, { maxHealth: 5000 }))[0], 115);
});

test("Shadowflame and Coup de Grace look at the target's health, Sundered Sky at the critical strike", () => {
  closeTo(dealt(run(AHRI, [oneOrb], { items: [4645] }, { health: 700 }))[0], 35 * 1.2);
  closeTo(dealt(run(AHRI, [oneOrb], { items: [4645] }, { health: 900 }))[0], 35);
  same(dealt(run(VAYNE, attacks(2), { items: [6610] })), [160, 100]);
  // An attack that already strikes critically gains nothing.
  closeTo(dealt(run(VAYNE, [["AA", 0, {}, "crit"]], { items: [6610] }))[0], 200);
});

test("Liandry's Torment burns for its share of max health and grows with the fight", () => {
  // Six ticks of 1% of 2000 health. A tick after one, two and three full seconds is 2%, 4% and 6% stronger.
  const result = run(AHRI, [oneOrb, ["WAIT", 3.5]], { items: [6653] });
  closeTo(total(result), 35 + 20 * (1 + 2 * 1.02 + 2 * 1.04 + 1.06));
});

test("Stormsurge needs a quarter of the target's health in a short time and does nothing for a target that owns it", () => {
  closeTo(total(run(VAYNE, [["AA"], ["WAIT", 3]], { items: [4646] }, { maxHealth: 400 })), 100 + 125);
  closeTo(total(run(VAYNE, [["AA"], ["WAIT", 3]], { items: [4646] }, { maxHealth: 401 })), 100);
  closeTo(total(run(VAYNE, [["AA"], ["WAIT", 3]], {}, { items: [4646], maxHealth: 400 })), 100);
});

test("The Collector finishes a target below its limit, but not at it", () => {
  // 5% of 2000 is 100.
  assert.equal(run(VAYNE, [["AA"]], { items: [6676] }, { health: 199 }).steps[0].targetHealth, 0);
  assert.equal(run(VAYNE, [["AA"]], { items: [6676] }, { health: 200 }).steps[0].targetHealth, 100);
});

test("an item used on a step waits for its cooldown, and item haste shortens that", () => {
  const use = { passiveUseProfaneHydra: true };
  const seconds = pinned.items.get(6698)!.effectPrograms!.length && 10;
  same(dealt(run(VAYNE, [["AA", 0, use], ["AA", 1, use], ["AA", seconds, use]], { items: [6698] })), [180, 100, 180]);
  // Cosmic Insight gives 10 item haste: 10 / 1.1 is 9.09 seconds.
  const second = (wait: number, runes: number[]) => dealt(run(VAYNE, [["AA", 0, use], ["AA", wait, use]], { items: [6698], runes }))[1];
  same([second(9.2, []), second(9.2, [8347]), second(9, [8347])], [100, 180, 100]);
});

test("two items with the same named effect work once, and their stats both count", () => {
  const single = run(VAYNE, attacks(3), {}, { items: [3047] });
  same(dealt(single), [90, 90, 90]);
  same(dealt(run(VAYNE, attacks(3), {}, { items: [3047, 3174] })).slice(0, 1), [90]);
  const glory = (items: number[]) => run(AHRI, [], { items, derived: true, inputs: { "item:1082:GloryStack": 10, "item:3041:GloryStack": 10 } }).attackerStats.abilityPower;
  assert.equal(glory([1082]), 15 + 40);
  assert.equal(glory([1082, 3041]) - glory([1082]), pinned.items.get(3041)!.stats.abilityPower);
});

test("defensive items protect the target: critical strikes, attacks, spell shields and stasis", () => {
  closeTo(dealt(run(VAYNE, [["AA", 0, {}, "crit"]], {}, { items: [3143] }))[0], 200 * 0.7);
  // Rock Solid blocks 15, but never more than 20% of the attack.
  closeTo(dealt(run(VAYNE, [["AA"]], {}, { items: [3082] }))[0], 85);
  closeTo(dealt(run(VAYNE, [["AA"]], { ad: 50 }, { items: [3082] }))[0], 40);
  same(dealt(run(AHRI, [oneOrb, ["Q", 10, { returnHit: false }]], {}, { items: [3102] })), [0, 35]);
  const stasis = (used: boolean) => dealt(run(VAYNE, [["AA", 1], ["AA", 1], ["AA", 1]], {}, { items: [3157], inputs: { "item:3157:UseZhonyaSHourglass": used } }));
  same(stasis(true), [0, 0, 100]);
  same(stasis(false), [100, 100, 100]);
});

test("Death's Dance takes part of the damage later, and all of it in the end", () => {
  // A ranged target holds back 10%.
  same(dealt(run(VAYNE, [["AA"], ["WAIT", 4]], {}, { items: [6333] })), [90, 10 / 3, 10 / 3, 10 / 3, 0]);
  // A melee target holds back 30%.
  closeTo(dealt(run(VAYNE, [["AA"], ["WAIT", 4]], {}, { items: [6333], championId: GAREN }))[0], 70);
});

test("shields grow with Spirit Visage and shrink under Serpent's Fang, and a magic shield ignores attacks", () => {
  // Kaenic Rookern: 15% of 2000 health as a magic shield.
  const absorbed = (items: number[], targetItems: number[], step: Step = oneOrb) => run(AHRI, [step], { items, ap: 3000 }, { items: targetItems, maxHealth: 4000 }).steps[0].shieldAbsorbed;
  closeTo(absorbed([], [2504]), 600);
  closeTo(absorbed([], [2504, 3065]), 750);
  closeTo(absorbed([], [2504], ["AA"]), 0);
  // Ranged champions weaken a shield by 35% before their first hit, but never a magic shield.
  closeTo(absorbed([6695], [2504]), 600);
  const full = (items: number[]) => run(VAYNE, [["AA"]], { items, ad: 300 }, { items: [1103], inputs: { "item:1103:MosstomperShield": true } }).steps[0].shieldAbsorbed;
  same([full([]), full([6695])], [200, 130]);
});

test("a lifeline shield comes before the hit that would lower health too far, once", () => {
  // Immortal Shieldbow on a ranged target at level 1. 350 health drops below 30% of 1000 with this attack.
  const result = run(VAYNE, attacks(2, 0.2), {}, { items: [6673], health: 350, maxHealth: 1000 });
  assert.equal(result.steps[0].healthDamage, 0);
  assert.equal(result.steps[0].shieldAbsorbed, 100);
  // Magic damage only for Maw of Malmortius.
  assert.equal(run(VAYNE, [["AA"]], {}, { items: [3156], health: 350, maxHealth: 1000 }).steps[0].healthDamage, 100);
  assert.equal(run(AHRI, [oneOrb], { ap: 200 }, { items: [3156], health: 350, maxHealth: 1000 }).steps[0].healthDamage, 0);
});

test("Bone Plating lowers the three hits after the first, within its time", () => {
  same(dealt(run(VAYNE, attacks(5, 0.3), {}, { runes: [8473] })), [100, 70, 70, 70, 100]);
  same(dealt(run(VAYNE, [["AA"], ["AA", 2]], {}, { runes: [8473] })), [100, 100]);
  same(dealt(run(VAYNE, attacks(2, 0.3), {}, { runes: [8473], inputs: { "rune:8473:Ready": false } })), [100, 100]);
});

test("runes that depend on health: Cut Down, Last Stand and Dark Harvest", () => {
  // 900 of 1000 health left counts, 600 does not.
  same(dealt(run(VAYNE, attacks(6), { runes: [8017] }, { maxHealth: 1000 })), [108, 108, 108, 108, 100, 100]);
  const own = run(VAYNE, []).attackerStats.maxHealth;
  const stand = (share: number) => dealt(run(VAYNE, [["AA"]], { runes: [8299], ownHealth: own * share }))[0];
  same([stand(1), stand(0.6), stand(0.45), stand(0.3), stand(0.1)], [100, 105, 108, 111, 111]);
  // 30 + 10% of 40 bonus attack damage + 11 for each soul, then a cooldown of 35 seconds.
  same(dealt(run(VAYNE, attacks(2), { runes: [8128], inputs: { "rune:8128:Soul": 5 } }, { health: 900 })), [100 + 34 + 55, 100]);
  same(dealt(run(VAYNE, attacks(1), { runes: [8128] }, { health: 1100 })), [100]);
});

test("runes that need time: First Strike ends after three seconds and Grasp needs four", () => {
  same(dealt(run(VAYNE, attacks(5, 1), { runes: [8369] })), [107, 107, 107, 100, 100]);
  const maxHealth = run(GAREN, []).attackerStats.maxHealth;
  same(dealt(run(GAREN, attacks(6, 1), { runes: [8437] })), [100, 100, 100, 100, 100 + 0.035 * maxHealth, 100]);
  assert.equal(dealt(run(VAYNE, attacks(4), { runes: [9923] })).filter((amount) => amount > 100).length, 3);
});

test("Arcane Comet and Summon Aery land after a delay and use the adaptive type", () => {
  // Level 1: 15 and 10, both with 10% of the bonus attack damage or 5% of the ability power.
  const [comet, aery] = [8229, 8214].map((id) => run(AHRI, [oneOrb, ["WAIT", 2]], { runes: [id], ap: 200, ad: 53 }).steps[1]);
  closeTo(comet.preMitigation.magic, 15 + 10);
  closeTo(comet.timestamp, 0.825);
  closeTo(aery.preMitigation.magic, 10 + 10);
});

test("growing effects follow the entered number and share the minutes played", () => {
  const stats = (build: Build) => run(VAYNE, [], { ...build, derived: true }).attackerStats;
  const plain = stats({});
  // Gathering Storm at 30 minutes is 48 adaptive force, or 28.8 attack damage.
  closeTo(stats({ runes: [8236], inputs: { "game:minutes": 35 } }).attackDamage - plain.attackDamage, 28.8);
  closeTo(stats({ runes: [8236], inputs: { "game:minutes": 9 } }).attackDamage, plain.attackDamage);
  // Conditioning: 8 more, and then 3% of everything.
  closeTo(stats({ runes: [8429], inputs: { "game:minutes": 12 } }).armor, plain.armor + 8 + 0.03 * plain.armor);
  // Overgrowth: 3 health for every 8.
  closeTo(stats({ runes: [8451], inputs: { "rune:8451:LifeEssence": 20 } }).maxHealth, plain.maxHealth + 6);
  closeTo(stats({ runes: [8210], level: 8 }).abilityHaste ?? 0, 10);
  closeTo(stats({ runes: [8210], level: 4 }).abilityHaste ?? 0, 0);
  closeTo(stats({ shards: [5007] }).abilityHaste ?? 0, 8);
});

test("mana items turn mana into other stats, also when the mana was collected", () => {
  const power = (id: number, inputs = {}) => run(AHRI, [], { items: [id], inputs, derived: true }).attackerStats.abilityPower;
  // Archangel's Staff: 70 ability power and 1% of the bonus mana.
  closeTo(power(3003), 70 + 6);
  closeTo(power(3003, { "item:3003:Manaflow": 360 }), 70 + 9.6);
  closeTo(power(3040), 70 + 20);
});

test("options of an item or rune appear on the steps they belong to, and shared ones appear once", () => {
  const vayne = withGearOptions(pinned.champions.get(VAYNE)!, [6698, 3094, 3087].map((id) => pinned.items.get(id)!));
  const attack = vayne.actions.find((action) => action.kind === "attack")!;
  assert.equal(attack.parameters.filter((entry) => entry.label === "Energized").length, 1);
  assert.ok(attack.parameters.some((entry) => entry.label === "Use Profane Hydra"));
  assert.equal(vayne.actions.find((action) => action.key === "Q")!.parameters.some((entry) => entry.label === "Energized"), false);
  assert.equal(withGearOptions(vayne, []), vayne);
});

test("current data gives every item and rune a specific outcome", () => {
  for (const entry of [...current.items.values(), ...current.runes.values()]) {
    assert.ok(entry.coverageNote, entry.name);
    assert.doesNotMatch(entry.coverageNote, /complete reviewed|Uses the numbers of this patch|undefined|NaN|\u2014/, entry.name);
    if (entry.classification === "partial") assert.match(entry.coverageNote, /Not counted yet/, entry.name);
    if (entry.classification === "modeled") assert.doesNotMatch(entry.coverageNote, /Not counted yet/, entry.name);
  }
});

test("current data runs every modeled item and rune on both sides, with every option and setting", () => {
  const steps = (options: Record<string, boolean | number | string>): Step[] => ["Q", "AA", "E", "AA", "R", "AA", "AA", "AA", "Q", "WAIT"].map((key) => [key, 0.7, options]);
  for (const [kind, entries] of [["items", current.items], ["runes", current.runes]] as const) {
    for (const entry of entries.values()) {
      if (!entry.effectPrograms?.length) continue;
      const options = Object.fromEntries((entry.actionParameters ?? []).map(({ definition }) => [definition.id, definition.type === "boolean" ? true : definition.type === "number" ? definition.max ?? 1 : definition.defaultValue])) as Record<string, boolean | number | string>;
      const inputs = Object.fromEntries((entry.inputs ?? []).map((input) => [input.id, input.type === "boolean" ? true : input.type === "number" ? input.max ?? 10 : 0])) as Record<string, boolean | number>;
      for (const [attacker, target] of [[{ [kind]: [entry.id], inputs }, {}], [{}, { [kind]: [entry.id], inputs }]]) {
        for (const champion of [VAYNE, AHRI]) {
          const result = run(champion, steps(options), { ...attacker, level: 9 }, { ...target, level: 9, armor: 50, magicResist: 50 }, current);
          assert.ok(result.steps.every((step) => Number.isFinite(step.healthDamage) && step.healthDamage >= 0), entry.name);
        }
      }
    }
  }
});

test("damage that is still ticking stops at the kill, unless the combo goes on", () => {
  const full = run(AHRI, [oneOrb], { items: [2503] });
  const kill = (health: number, goesOn: boolean) => run(AHRI, [oneOrb, ["AA", 10]], { items: [2503] }, { health }, pinned, goesOn);
  assert.ok(full.steps.length > 3);
  // The orb kills, so nothing burns and the attack never comes.
  assert.deepEqual(kill(10, false).steps.map((step) => step.id), ["s0"]);
  // The first tick kills, so the ones after it are gone too.
  const byBurn = kill(dealt(full)[0] + 1, false);
  assert.equal(byBurn.steps.length, 2);
  assert.equal(byBurn.lethalStepId, byBurn.steps[1].id);
  assert.equal(kill(10, true).steps.length, full.steps.length + 1);
  // Arcane Comet is still in the air when the orb kills.
  const comet = (goesOn: boolean) => run(AHRI, [oneOrb], { runes: [8229] }, { health: 10 }, pinned, goesOn).steps.length;
  assert.deepEqual([comet(false), comet(true)], [1, 2]);
});

test("a spell shield also stops the burn, the stacks and the comet of the ability it blocks", () => {
  const build = { items: [2503, 8010], runes: [8229] };
  const blocked = run(AHRI, [oneOrb, ["WAIT", 5]], build, { items: [3102] });
  assert.equal(total(blocked), 0);
  assert.equal(blocked.steps.length, 2);
  // The next ability starts from nothing, as if the first was never cast.
  const later = run(AHRI, [oneOrb, ["Q", 5, { returnHit: false }]], build, { items: [3102], magicResist: 50 });
  const fresh = run(AHRI, [oneOrb], build, { magicResist: 50 });
  closeTo(total(later), total(fresh));
  // Without the shield ready, or with a miss, nothing is used up.
  assert.ok(total(run(AHRI, [oneOrb], build, { items: [3102], inputs: { "item:3102:SpellShieldReady": false } })) > 35);
  same(dealt(run(AHRI, [["Q", 0, { returnHit: false }, "miss"], ["Q", 10, { returnHit: false }]], {}, { items: [3102] })), [0, 0]);
});

/** Without cooldowns, so one ability can hit at any moment. */
const quick = { ...pinned, champions: new Map([...pinned.champions].map(([id, entry]) => [id, { ...entry, spells: entry.spells.map((spell) => ({ ...spell, cooldown: [0, 0, 0, 0, 0] })) }])) };

test("Bloodletter's Curse gives at most one stack every 0.3 seconds", () => {
  const second = (delay: number) => dealt(run(AHRI, [oneOrb, ["Q", delay, { returnHit: false }], ["Q", 1, { returnHit: false }]], { items: [8010] }, { magicResist: 100 }, quick));
  const after = (stacks: number) => 35 * 100 / (200 - 7.5 * stacks);
  same(second(0.5), [0, 1, 2].map(after));
  same(second(0.1), [0, 1, 1].map(after));
});

test("Flesheater counts every attack, but one ability only once a second", () => {
  const after = (raw: number, stacks: number) => raw * 100 / (200 - 3 * stacks);
  same(dealt(run(VAYNE, attacks(3, 0.1), { items: [667112] }, { armor: 100 })), [0, 1, 2].map((stacks) => after(100, stacks)));
  const orbs = (delay: number) => dealt(run(AHRI, [oneOrb, ["Q", delay, { returnHit: false }], ["Q", 0.1, { returnHit: false }]], { items: [667112] }, { magicResist: 100 }, quick));
  same(orbs(0.5), [0, 1, 1].map((stacks) => after(35, stacks)));
  same(orbs(1.1), [0, 1, 2].map((stacks) => after(35, stacks)));
});

test("Guardian's Horn blocks 15 of a hit and a quarter of that from damage over time", () => {
  closeTo(dealt(run(VAYNE, [["AA"]], {}, { items: [2051] }))[0], 85);
  const burn = (items: number[]) => run(AHRI, [oneOrb], { items: [6653] }, { items, maxHealth: 2000 }).steps.at(-1)!.healthDamage;
  closeTo(burn([]) - burn([2051]), 15 / 4);
});

test("Randuin's Omen also softens critical strikes of abilities", () => {
  const spin = (items: number[], criticalHits: number) => total(run(GAREN, [["E", 0, { criticalHits }], ["WAIT", 4]], {}, { items }));
  closeTo(spin([3143], 0), spin([], 0));
  // Every spin strikes critically, or only some of them.
  closeTo(spin([3143], 50), spin([], 50) * 0.7);
  const extra = spin([], 3) - spin([], 0);
  assert.ok(extra > 0);
  const share = (spin([], 3) - spin([3143], 3)) / 0.3;
  assert.ok(share > extra && share < spin([], 3), `${share}`);
});

test("Immortal Path and Revitalize strengthen shields once health is low", () => {
  // Revitalize adds 5% heal and shield power, and 10% more below 40% health. Immortal Path starts below half.
  const shield = (items: number[], runes: number[], health = 700) => run(VAYNE, [["AA"], ["AA", 0.1]], { ad: 9000 }, { items: [3053, ...items], runes, health }).steps[0].shieldAbsorbed;
  const plain = shield([], []);
  assert.ok(plain > 0);
  closeTo(shield([3168], []), plain * 1.12);
  closeTo(shield([], [8453]), plain * 1.05 * 1.1);
  closeTo(shield([3168], [], 1100), plain);
  closeTo(shield([], [8453], 900), plain * 1.05);
});

test("Imperial Mandate shortens only the cooldown of a cast that immobilizes", () => {
  const seconds = (parameters: Record<string, boolean>) => run(AHRI, [["E", 0, parameters], ["E"]], { items: [4005] }).steps[1].waited!;
  const haste = 100 * (seconds({}) / seconds({ passiveImmobilizes: true }) - 1) * (1 + (pinned.items.get(4005)!.stats.abilityHaste ?? 0) / 100);
  assert.ok(Math.abs(haste - 20) < 0.2, `${haste}`);
});

test("an attack reset gives Hail of Blades one more attack", () => {
  // Tumble resets the attack, and Condemn does not.
  const strong = (key: string) => run(VAYNE, [["AA"], [key, 0.1], ...attacks(4)], { runes: [9923] }).steps.filter((step) => step.preMitigation.true > 0).length;
  assert.deepEqual([strong("E"), strong("Q")], [3, 4]);
});

test("Plated Steelcaps lower basic attack damage of abilities, but no other ability, on-hit or true damage", () => {
  const kept = (champion: number, steps: Step[], build: Build = {}) => total(run(champion, steps, build, { items: [3047] })) / total(run(champion, steps, build));
  closeTo(kept(EZREAL, [["Q"]]), 0.9);
  closeTo(kept(YASUO, [["Q"]]), 0.9);
  closeTo(kept(EZREAL, [["R"]]), 1);
  closeTo(kept(AHRI, [oneOrb]), 1);
  // Two attacks of Daisy count, and her shockwave does not.
  const smash = (items: number[]) => run(IVERN, [["R"], ["WAIT", 3.5]], {}, { items }).steps.filter((step) => step.label === "Daisy").map((step) => step.postMitigation.total);
  assert.deepEqual(smash([3047]).map((value, index) => Number((value / smash([])[index]).toFixed(3))), [0.9, 0.9, 1]);
  // Recurve Bow adds 15 on hit, which the boots leave alone.
  const bow = pinned.items.has(1043) ? [1043] : [];
  const plain = dealt(run(VAYNE, [["AA"]], { items: bow }))[0];
  closeTo(dealt(run(VAYNE, [["AA"]], { items: bow }, { items: [3047] }))[0], plain - 10);
  // The bonus damage of Decisive Strike is part of the attack.
  closeTo(kept(GAREN, [["Q"], ["AA", 0.1]]), 0.9);
});

test("Warden's Mail blocks once per cast, for the first hit only", () => {
  const blocked = (champion: number, steps: Step[], build: Build = {}) => total(run(champion, steps, build)) - total(run(champion, steps, build, { items: [3082] }));
  closeTo(blocked(EZREAL, [["Q"]]), 15);
  closeTo(blocked(EZREAL, [["R"]]), 0);
  closeTo(blocked(VAYNE, attacks(3)), 45);
});

test("Randuin's Omen makes the bonus of Shadowflame smaller", () => {
  closeTo(dealt(run(AHRI, [oneOrb], { items: [4645] }, { health: 700, items: [3143] }))[0], 35 * (1 + 0.2 * 0.7));
});

test("Protoplasm Harness gives health before the damage lands and heals over five seconds", () => {
  // Level 1: 100 health and 100 healing, plus 175% of the bonus armor and magic resist, which are zero here.
  const left = (steps: Step[], health = 700) => run(VAYNE, steps, { ad: 200 }, { items: [2525], health }).steps.at(-1)!.targetHealth;
  closeTo(left([["AA"]]), 700 + 100 - 200);
  closeTo(left([["AA"], ["WAIT", 2.5]]), 600 + 50);
  // The extra max health is gone after five seconds, but health below the maximum stays.
  closeTo(left([["AA"], ["WAIT", 10]]), 600 + 100);
  // It only works once, and not above 30% health.
  closeTo(left([["AA"], ["AA", 6]]), 700 - 200);
  closeTo(left([["AA"]], 900), 700);
  // It saves a target that the hit would have killed.
  assert.equal(run(VAYNE, [["AA"]], { ad: 200 }, { items: [2525], health: 150 }).lethalStepId, null);
});

test("Sword of the Divine adds the chosen part of half the critical strike chance", () => {
  const crit = (roll?: number) => dealt(run(VAYNE, [["AA", 0, {}, "crit"]], { items: [663060], inputs: roll === undefined ? {} : { "excoriate:roll": roll } }))[0];
  // 50% critical strike chance gives up to 25% more critical strike damage.
  closeTo(crit(0), 200);
  closeTo(crit(100), 225);
  closeTo(crit(), 212.5);
});

test("Aery needs the entered time to come back, and ticks of an ability send her out too", () => {
  const sent = (steps: Step[], back = 0) => run(VAYNE, steps, { runes: [8214], inputs: { "rune:8214:AeryReturn": back } }).steps.filter((step) => /Aery/.test(step.label)).length;
  assert.deepEqual([sent([["AA"], ["AA", 2.5]]), sent([["AA"], ["AA", 2.5]], 1), sent([["AA"], ["AA", 3.5]], 1)], [2, 1, 2]);
  const spin = run(GAREN, [["E"]], { runes: [8214] }).steps.filter((step) => /Aery/.test(step.label));
  assert.equal(spin.length, 2);
});

test("Jack Of All Trades counts the attack damage of Sterak's Gage as a stat of the item", () => {
  const haste = (items: number[]) => run(VAYNE, [], { items, runes: [8316], derived: true }).attackerStats.abilityHaste ?? 0;
  // Health, tenacity and attack damage.
  closeTo(haste([3053]), 3);
});

test("bonus attack speed shortens the cooldown of Steel Tempest instead of haste", () => {
  const ready = (delay: number, items: number[]) => run(YASUO, [["Q"], ["Q", delay]], { items, derived: true }).steps[1].waited === undefined;
  assert.deepEqual([ready(3.9, []), ready(4.05, [])], [false, true]);
  assert.ok(ready(3.7, [1043]) && !ready(3, [1043]));
});
