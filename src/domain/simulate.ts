import {
  addDamage,
  damageVector,
  emptyDamage,
  type AbilityDamageDefinition,
  type ActionDefinition,
  type ActionParameterDefinition,
  type AmmoDefinition,
  type AttackReset,
  type ChampionDefinition,
  type ChampionStats,
  type DamageCondition,
  type DamageOverTime,
  type DamageOrigin,
  type DamageSource,
  type DamageType,
  type DamageVector,
  type EffectEvent,
  type EffectProgramDefinition,
  type EffectTriggerDefinition,
  type ItemDefinition,
  type ResolvedStats,
  type RuneDefinition,
  type ScenarioV2,
  type SimulationResult,
  type SpellDefinition,
  type StepTrigger,
  type SummonerSpellDefinition,
} from "./model";
import { evaluateFormula, type FormulaContext } from "./formula";
import {
  absorbRuntimeShield,
  applyRuntimeResistanceModifiers,
  applyRuntimeStatModifiers,
  comesFrom,
  createEffectRuntimeState,
  executeEffectEvent,
  expireRuntimeState,
  fadeRuntimeShields,
  healingShare,
  optionIsReady,
  readySummonAttack,
  applyRuntimeDamageModifiers,
  applyRuntimeDamageTaken,
  applyRuntimeFlatReduction,
  type EffectEventContext,
  type EffectRuntimeState,
} from "./effect-runtime";
import { describeFormula } from "./describe-formula";
import { decimal } from "./format";
import { formulaStats } from "./formula-stats";
import { mitigateDamage } from "./mitigation";
import { validateScenario } from "./scenario";
import { growthMultiplier, resolveStats } from "./stats";

function packet(type: DamageType | null, amount: number): DamageVector {
  if (type === "physical") return damageVector(amount, 0, 0);
  if (type === "magic") return damageVector(0, amount, 0);
  if (type === "true") return damageVector(0, 0, amount);
  return emptyDamage();
}

function rankValue(values: number[], rank: number, fallback = 0) {
  if (!values.length) return fallback;
  return values[Math.max(0, Math.min(values.length - 1, rank - 1))] ?? fallback;
}

/** An ultimate without damage of its own can be a change of form that a champion has from level 1. */
const isUnlearned = (spell: SpellDefinition, rank = 1) => rank <= 0
  && !(spell.key === "R" && (!spell.damageType || spell.damage?.parts.some((part) => part.freeRanks)));

function runePageWarnings(label: string, runes: RuneDefinition[]) {
  if (!runes.length) return [];
  const warnings: string[] = [];
  const treeRunes = runes.filter((rune) => rune.styleId > 0);
  const shards = runes.filter((rune) => rune.styleId === 0);
  const keystones = treeRunes.filter((rune) => rune.slotType === "kKeyStone");
  if (keystones.length > 1) warnings.push(`${label} rune page has more than one keystone.`);
  const styleGroups = new Map<number, RuneDefinition[]>();
  for (const rune of treeRunes) styleGroups.set(rune.styleId, [...(styleGroups.get(rune.styleId) ?? []), rune]);
  if (styleGroups.size > 2) warnings.push(`${label} rune page uses more than two rune trees.`);
  const styleCounts = [...styleGroups.values()].map((group) => group.length).sort((a, b) => b - a);
  if ((styleCounts[0] ?? 0) > 4 || (styleCounts[1] ?? 0) > 2) warnings.push(`${label} rune page exceeds the four primary and two secondary perk limits.`);
  for (const group of styleGroups.values()) {
    const occupied = new Set<number>();
    for (const rune of group) {
      if (occupied.has(rune.slot)) warnings.push(`${label} rune page selects multiple perks from ${rune.styleName} row ${rune.slot + 1}.`);
      occupied.add(rune.slot);
    }
  }
  if (shards.length > 3 || new Set(shards.map((rune) => rune.slot)).size !== shards.length) warnings.push(`${label} rune page has an impossible stat shard allocation.`);
  if (runes.some((rune) => rune.styleId < 0)) warnings.push(`${label} rune page contains an unassigned perk from the patch data.`);
  return warnings;
}

function statValue(stats: ResolvedStats, scaling: NonNullable<SpellDefinition["scalings"]>[number]) {
  if (scaling.stat === "attackDamage") {
    if (scaling.scope === "base") return stats.baseAttackDamage;
    if (scaling.scope === "bonus") return stats.bonusAttackDamage;
    return stats.attackDamage;
  }
  if (scaling.stat === "abilityPower") return scaling.scope === "base" ? 0 : stats.abilityPower;
  if (scaling.stat === "armor") {
    if (scaling.scope === "base") return stats.baseArmor ?? stats.armor;
    if (scaling.scope === "bonus") return stats.bonusArmor ?? 0;
    return stats.armor;
  }
  if (scaling.scope === "base") return stats.baseMagicResist ?? stats.magicResist;
  if (scaling.scope === "bonus") return stats.bonusMagicResist ?? 0;
  return stats.magicResist;
}

function matchesCondition(condition: DamageCondition, parameters: Record<string, boolean | number | string | undefined>, definitions: ActionParameterDefinition[]) {
  const value = parameters[condition.parameter] ?? definitions.find((entry) => entry.id === condition.parameter)?.defaultValue;
  return condition.values.some((expected) => expected === value);
}

type AbilityTick = { at: number; /** The ability only reaches the target after a delay. */ waits: boolean; label?: string; amount: (targetHealth: number) => DamageVector; onHits: Array<(targetHealth: number) => number> };

/** Adds up every part of an ability that the chosen options switch on. Parts that take time become ticks. */
function combinedAbilityDamage(
  damage: AbilityDamageDefinition,
  context: FormulaContext,
  parameters: Record<string, boolean | number | string | undefined>,
  definitions: ActionParameterDefinition[],
  healthShare: number,
  /** The share of hits that crit, or null when the player picks the number of critical hits. */
  critChance: number | null,
  ranks: Record<string, number>,
) {
  const inputs = { ...Object.fromEntries(definitions.map((entry) => [entry.id, entry.defaultValue])), ...context.inputs };
  let total = emptyDamage();
  const terms: string[] = [];
  const instances: DamageVector[] = [];
  const onHits: Array<{ strength: number; dealt: DamageVector }> = [];
  const ticks = new Map<number, AbilityTick>();
  const active = damage.parts.filter((part) => !part.when?.some((condition) => !matchesCondition(condition, parameters, definitions))
    && !(part.belowHealth !== undefined && healthShare >= part.belowHealth) && !(part.aboveHealth !== undefined && healthShare < part.aboveHealth))
    .map((part) => {
      const own = { ...context, inputs, ...(part.rankOf ? { spellRank: Math.max(1, (ranks[part.rankOf] ?? 0) + (part.freeRanks ?? 0)) } : {}) };
      return { part, own, hits: part.hits ? Math.max(0, Math.floor(evaluateFormula(part.hits, own) + 1e-6)) : 1 };
    });
  /** All damage of the cast, and the part of it that critical strikes deal. */
  const dealt = { all: 0, critical: 0 };
  const canCrit = active.reduce((count, { part, hits }) => count + (part.crit ? hits : 0), 0);
  const critShare = critChance ?? Math.min(1, Math.max(0, Number(inputs.criticalHits ?? 0)) / Math.max(1, canCrit));
  const delayOf = (over: DamageOverTime) => over.delay + (over.delayInput ? Math.max(0, Number(inputs[over.delayInput] ?? 0)) * (over.delayScale ?? 1) : 0);
  for (const { part, own, hits } of active) {
    const perHit = (at: FormulaContext) => {
      const normal = evaluateFormula(part.formula, at);
      return part.crit ? normal + (evaluateFormula(part.crit, at) - normal) * critShare : normal;
    };
    const amount = perHit(own) * hits;
    if (!hits || !Number.isFinite(amount)) continue;
    dealt.all += amount;
    if (part.crit) dealt.critical += evaluateFormula(part.crit, own) * critShare * hits;
    const text = `${part.label ? `${part.label}: ` : ""}${describeFormula(part.formula)} ${part.damageType}${hits > 1 ? ` x ${hits}` : ""}`;
    // A delay of zero seconds, such as an ability that is set off at once, is a normal hit.
    if (part.over && !(part.over.every === 0 && delayOf(part.over) <= 0)) {
      const { over } = part;
      const count = hits * (over.ticks ?? 1);
      const every = over.every ?? (over.lasts ?? 0) / Math.max(1, over.most ? Math.floor(evaluateFormula(over.most, own) + 1e-6) : hits);
      const delay = delayOf(over);
      const upfront = over.upfront ?? 0;
      const change = over.change ? evaluateFormula(over.change, own) : 0;
      const maxHealth = own.targetStats?.maxHealth ?? 0;
      const atHealth = (health: number): FormulaContext => ({ ...own, targetStats: {
        ...own.targetStats, currentHealth: health, missingHealth: Math.max(0, maxHealth - health), missingHealthShare: maxHealth > 0 ? Math.max(0, 1 - health / maxHealth) : 0,
      } });
      if (upfront > 0) {
        total = addDamage(total, packet(part.damageType, amount * upfront));
        instances.push(packet(part.damageType, amount * upfront));
      }
      for (let index = 0; index < count; index += 1) {
        const at = Number((delay + every * (index + (over.now ? 0 : 1))).toFixed(4));
        const share = (1 - upfront) * hits / count * (1 + change * index) / (1 + change * (count - 1) / 2);
        const earlier = ticks.get(at);
        ticks.set(at, {
          at,
          waits: delay > 0,
          label: earlier ? earlier.label : part.label,
          amount: (health) => addDamage(earlier?.amount(health) ?? emptyDamage(), packet(part.damageType, perHit(atHealth(health)) * share)),
          onHits: [...(earlier?.onHits ?? []), ...(part.onHit ? [(health: number) => evaluateFormula(part.onHit!, atHealth(health))] : [])],
        });
      }
      const end = delay + every * (count - (over.now ? 1 : 0));
      terms.push(`${text} ${count > 1 ? `in ${count} ticks until` : "after"} ${Number(end.toFixed(2))} seconds`);
      continue;
    }
    if (part.onHit) {
      const strength = evaluateFormula(part.onHit, own);
      for (let hit = 1; hit <= hits; hit += 1) onHits.push({ strength, dealt: addDamage(total, packet(part.damageType, amount * hit / hits)) });
    }
    total = addDamage(total, packet(part.damageType, amount));
    for (let hit = 0; hit < hits; hit += 1) instances.push(packet(part.damageType, amount / hits));
    terms.push(text);
  }
  return { damage: total, criticalDamageShare: dealt.all > 0 ? dealt.critical / dealt.all : 0, instances, onHits, ticks: [...ticks.values()].sort((left, right) => left.at - right.at), formula: terms.join("; ") || "No damage with the chosen options." };
}

function genericAbilityDamage(
  spell: SpellDefinition,
  rank: number,
  attacker: ResolvedStats,
  defender: ResolvedStats,
  targetCurrentHealth: number,
  championLevel: number,
  hitCount: number,
  inputs: Record<string, boolean | number | string>,
  parameters: Record<string, boolean | number | string | undefined>,
  critChance: number | null = null,
  ranks: Record<string, number> = {},
) {
  const primaryCalculation = spell.primaryCalculation ? spell.calculations?.[spell.primaryCalculation] : undefined;
  if (spell.damage || (primaryCalculation && primaryCalculation.unresolvedParts.length === 0)) {
    const numericInputs = Object.fromEntries(Object.entries(inputs).filter((entry): entry is [string, number] => typeof entry[1] === "number"));
    const context: FormulaContext = {
      spellRank: rank,
      championLevel,
      effects: {},
      named: numericInputs,
      stats: {
        ...formulaStats(attacker),
        ...numericInputs,
      },
      targetStats: {
        currentHealth: targetCurrentHealth,
        maxHealth: defender.maxHealth,
        bonusHealth: defender.bonusHealth ?? 0,
        missingHealth: Math.max(0, defender.maxHealth - targetCurrentHealth),
        missingHealthShare: defender.maxHealth > 0 ? Math.max(0, 1 - targetCurrentHealth / defender.maxHealth) : 0,
      },
      inputs: Object.fromEntries(Object.entries({ ...inputs, ...parameters }).filter((entry): entry is [string, boolean | number | string] => entry[1] !== undefined)),
      conditions: { ...Object.fromEntries(Object.entries({ ...inputs, ...parameters }).map(([key, value]) => [key, Boolean(value)])), ranged: Boolean(attacker.ranged) },
    };
    if (spell.damage) return combinedAbilityDamage(spell.damage, context, parameters, spell.actionParameters ?? [], defender.maxHealth > 0 ? targetCurrentHealth / defender.maxHealth : 0, critChance, ranks);
    const amount = evaluateFormula(primaryCalculation!.formula, context);
    if (Number.isFinite(amount)) return { damage: packet(spell.damageType, amount * hitCount), instances: Array.from({ length: hitCount }, () => packet(spell.damageType, amount)), onHits: [], ticks: [], formula: `${describeFormula(primaryCalculation!.formula)}${hitCount > 1 ? ` x ${hitCount} hits` : ""}` };
  }
  const base = rankValue(spell.baseDamage, rank);
  let amount = base;
  const terms = [base.toFixed(0)];
  if (spell.scalings?.length) {
    for (const scaling of spell.scalings) {
      const ratio = rankValue(scaling.values, rank);
      amount += statValue(attacker, scaling) * ratio;
      const scope = scaling.stat === "attackDamage" ? `${scaling.scope} AD` : scaling.stat === "abilityPower" ? "AP" : scaling.stat === "magicResist" ? "magic resist" : "armor";
      terms.push(`${(ratio * 100).toFixed(0)}% ${scope}`);
    }
  } else {
    amount += attacker.attackDamage * spell.ratioAD + attacker.abilityPower * spell.ratioAP + attacker.armor * spell.ratioArmor + attacker.magicResist * spell.ratioMagicResist;
  }
  return { damage: packet(spell.damageType, amount * hitCount), instances: Array.from({ length: hitCount }, () => packet(spell.damageType, amount)), onHits: [], ticks: [], formula: `${hitCount > 1 ? `${hitCount} x (` : ""}${terms.join(" + ")}${hitCount > 1 ? ")" : ""}` };
}

function programsFor(champion: ChampionDefinition, items: ItemDefinition[], runes: RuneDefinition[]) {
  const seen = new Set<string>();
  const holders = new Map<string, string>();
  // A unique passive works once, also when two items or two copies of an item carry it.
  const once = (program: EffectProgramDefinition) => {
    if (seen.has(program.id) || (program.unique && (holders.get(program.unique) ?? program.sourceId) !== program.sourceId)) return false;
    seen.add(program.id);
    if (program.unique) holders.set(program.unique, program.sourceId);
    return true;
  };
  return [
    ...champion.effectPrograms,
    ...items.flatMap((item) => item.effectPrograms ?? []).filter(once),
    ...runes.flatMap((rune) => rune.effectPrograms ?? []).filter(once),
  ];
}

function sourceKey(sourceId: string) {
  return sourceId.split(":").at(-1) ?? sourceId;
}

function actionDefinition(champion: ChampionDefinition, actionId: string, key: string, kind: "attack" | "ability") {
  return champion.actions.find((entry) => entry.id === actionId)
    ?? champion.actions.find((entry) => entry.kind === kind && entry.key === key);
}

/** Ability haste never reaches a full reduction: 100 haste halves the cooldown. */
function hastened(seconds: number, { key, cooldownByAttackSpeed: bySpeed, cooldownByResistance: byResistance, cooldownByStacks: byStacks, cooldownIgnoresHaste }: SpellDefinition, stats: ResolvedStats, inputs: ScenarioV2["attacker"]["inputs"]) {
  let cooldown = seconds;
  if (byResistance) cooldown -= (cooldown - byResistance.least) * Math.min(1, ((stats.bonusArmor ?? 0) + (stats.bonusMagicResist ?? 0)) / byResistance.at);
  if (byStacks) cooldown *= (1 - byStacks.share) ** Math.floor(Math.max(0, Number(inputs[byStacks.input] ?? 0)) / byStacks.per);
  if (bySpeed) return cooldown * (1 - Math.min(bySpeed.most, bySpeed.share * (stats.bonusAttackSpeed ?? 0)));
  if (cooldownIgnoresHaste) return cooldown;
  return cooldown * 100 / (100 + (stats.abilityHaste ?? 0) + ((key === "R" ? stats.ultimateHaste : stats.basicHaste) ?? 0));
}

function cooldownValues(champion: ChampionDefinition, { abilityRanks: ranks, inputs }: ScenarioV2["attacker"], stats: ResolvedStats) {
  return Object.fromEntries(champion.spells.flatMap((spell) => {
    const seconds = rankValue(spell.cooldown, Math.max(1, ranks[spell.key] ?? 1));
    const real = hastened(seconds, spell, stats, inputs);
    return [[`cooldown:${spell.key}`, real], [`base-cooldown:${spell.key}`, seconds], [`cooldown-share:${spell.key}`, seconds > 0 ? real / seconds : 1]];
  }));
}

const DIRECTIONS = ["up", "right", "down", "left"];
/** The direction a step names, or else the one that is ready first for a cast and last for a refresh. */
function directionOf(ability: string, chosen: unknown, readyAt: Record<string, number>, pick: "first" | "last") {
  const keys = DIRECTIONS.map((direction) => `${ability}:${direction}`);
  const named = keys[DIRECTIONS.indexOf(String(chosen))];
  if (named) return named;
  const order = [...keys].sort((left, right) => (readyAt[left] ?? 0) - (readyAt[right] ?? 0));
  return order.at(pick === "first" ? 0 : -1)!;
}

function applyMultipliers(damage: DamageVector, state: EffectRuntimeState, timestamp: number, from?: DamageOrigin) {
  return applyRuntimeDamageModifiers(damage, state, "attacker", timestamp, from);
}

function mitigate(damage: DamageVector, attacker: ResolvedStats, defender: ResolvedStats, state: EffectRuntimeState, timestamp: number, from?: DamageOrigin) {
  let left = mitigateDamage(damage, attacker, defender);
  const critical = state.critical?.from === from ? state.critical : undefined;
  if (critical && attacker.criticalBonusArmorPen) {
    const pierced = mitigateDamage(damage, { ...attacker, percentBonusArmorPen: (attacker.percentBonusArmorPen ?? 0) + attacker.criticalBonusArmorPen }, defender);
    left = damageVector(left.physical + (pierced.physical - left.physical) * critical.share, left.magic, left.true);
  }
  return applyRuntimeDamageTaken(left, state, "defender", timestamp, from);
}

function resolveNodeMitigation(node: StepTrigger, attacker: ResolvedStats, defender: ResolvedStats, state: EffectRuntimeState, timestamp: number): StepTrigger {
  if (node.children?.length) {
    const children = node.children.map((child) => resolveNodeMitigation(child, attacker, defender, state, timestamp));
    return {
      ...node,
      children,
      preMitigation: children.reduce((total, child) => addDamage(total, child.preMitigation), emptyDamage()),
      postMitigation: children.reduce((total, child) => addDamage(total, child.postMitigation), emptyDamage()),
    };
  }
  if (node.kind === "state") return node;
  const preMitigation = applyMultipliers(node.preMitigation, state, timestamp, node.from);
  return { ...node, preMitigation, postMitigation: mitigate(applyRuntimeFlatReduction(preMitigation, state, "defender"), attacker, defender, state, timestamp, node.from) };
}

type DamagePart = { damage: DamageVector; from: DamageOrigin };
/** Every separate amount the attacker's effects added to this step. */
const damageLeaves = (nodes: StepTrigger[]): DamagePart[] => nodes.flatMap((node) => node.children?.length ? damageLeaves(node.children) : node.kind === "damage" && node.from ? [{ damage: node.preMitigation, from: node.from }] : []);
const total = (parts: DamagePart[]) => parts.reduce((sum, part) => addDamage(sum, part.damage), emptyDamage());
const scaled = (damage: DamageVector, share: number) => share === 1 ? damage : damageVector(damage.physical * share, damage.magic * share, damage.true * share);
const minus = (left: DamageVector, right: DamageVector) => damageVector(Math.max(0, left.physical - right.physical), Math.max(0, left.magic - right.magic), Math.max(0, left.true - right.true));

/** Blocks that take a fixed amount off a whole step, after resistances. */
function afterBlocks(parts: DamagePart[], state: EffectRuntimeState, timestamp: number) {
  const nodes: StepTrigger[] = [];
  let left = parts;
  for (const [key, block] of state.blocks) {
    // An attack and what it adds are one hit. An ability can hit several times.
    const first = block.firstHit && !left.some((part) => part.from === "attack") ? left.find((part) => comesFrom(block.from, part.from) && part.damage.total > 0) : undefined;
    const covered = (part: DamagePart) => block.side === "defender" && comesFrom(block.from, part.from) && (first === undefined || part === first);
    const amount = total(left.filter(covered)).total;
    if (amount <= 0 || timestamp > block.expiresAt || block.charges <= 0) continue;
    const removed = Math.min(block.amount, amount * block.maximumShare);
    left = left.map((part) => covered(part) ? { ...part, damage: scaled(part.damage, 1 - removed / amount) } : part);
    if ((block.charges -= 1) <= 0) state.blocks.delete(key);
    nodes.push({ source: block.source, label: block.label, kind: "state", note: `Blocked ${removed.toFixed(1)} damage.`, preMitigation: emptyDamage(), postMitigation: emptyDamage() });
  }
  return { parts: left, nodes };
}

function eventContext(
  event: EffectEventContext["event"],
  timestamp: number,
  action: ScenarioV2["combo"][number] | undefined,
  sourceId: string | undefined,
  hit: boolean,
  attacker: ResolvedStats,
  defender: ResolvedStats,
  targetCurrentHealth: number,
  scenario: ScenarioV2,
  eventValues: Record<string, boolean | number | string> = {},
): EffectEventContext {
  return {
    event,
    timestamp,
    side: "attacker",
    action,
    sourceId,
    hit,
    attacker,
    defender,
    targetCurrentHealth,
    targetId: scenario.defender.championId,
    ranks: scenario.attacker.abilityRanks,
    level: scenario.attacker.level,
    inputs: scenario.attacker.inputs,
    eventValues,
  };
}

function defenderEventContext(
  event: EffectEventContext["event"],
  timestamp: number,
  action: ScenarioV2["combo"][number] | undefined,
  sourceId: string | undefined,
  hit: boolean,
  defender: ResolvedStats,
  attacker: ResolvedStats,
  scenario: ScenarioV2,
  eventValues: Record<string, boolean | number | string> = {},
  damageType?: DamageType,
  ownHealth?: number,
): EffectEventContext {
  return {
    event,
    timestamp,
    side: "defender",
    ownHealthShare: ownHealth === undefined ? undefined : ownHealth / Math.max(1, defender.maxHealth),
    action,
    sourceId,
    hit,
    damageType,
    attacker: defender,
    defender: attacker,
    targetCurrentHealth: attacker.currentHealth,
    targetId: scenario.attacker.championId,
    ranks: scenario.defender.abilityRanks,
    level: scenario.defender.level,
    inputs: scenario.defender.inputs,
    eventValues,
  };
}

/** Damage of the champion itself, not of its items, runes or summoner spells. */
const ownDamage = (part: DamagePart) => part.from !== "item" && part.from !== "rune" && part.from !== "summoner";

/** What a hit dealt, for effects that wait for one type of damage or for damage of the champion itself, or that repeat it. `raw` is the damage before any bonus or reduction. */
function dealtValues(parts: DamagePart[], raw: DamagePart[], hits: DamageVector[], healthAfter: number): Record<string, boolean | number> {
  const has = (type: DamageType, own = false) => parts.some((part) => part.damage[type] > 0 && (!own || ownDamage(part)));
  const count = (type: DamageType) => Math.max(has(type) ? 1 : 0, hits.filter((hit) => hit[type] > 0).length);
  return { dealt: parts.some((part) => part.damage.total > 0), physical: has("physical"), magic: has("magic"), true: has("true"), championMagic: has("magic", true), physicalHits: count("physical"), healthAfter,
    rawPhysical: total(raw).physical, rawMagic: total(raw).magic, championDamage: total(parts.filter(ownDamage)).total };
}

function singleDamageType(damage: DamageVector): DamageType | undefined {
  const types = (["physical", "magic", "true"] as const).filter((type) => damage[type] > 0);
  return types.length === 1 ? types[0] : undefined;
}

/** Seconds left for a summoner spell that was already used at these moments. Haste does not shorten the time between two charges. */
function summonerSpellWait({ cooldown, charges }: SummonerSpellDefinition, used: number[], at: number, haste = 0) {
  if (!used.length) return 0;
  const recharge = (charges?.recharge ?? cooldown) * 100 / (100 + haste);
  const allBack = used.reduce((full, time) => Math.max(full, time) + recharge, 0);
  return Math.max(0, allBack - recharge * ((charges?.most ?? 1) - 1) - at, charges ? used.at(-1)! + cooldown - at : 0);
}

/** The option that uses an item, and only the effects that belong to that use. Nothing else about the item is copied. */
function copiedItem(item: ItemDefinition, sourceId: string) {
  const option = item.actionParameters?.find(({ definition }) => definition.id.startsWith("passiveUse"))?.definition.id;
  const starts = (trigger: EffectTriggerDefinition) => trigger.conditions.some((condition) => condition.type === "parameter" && condition.key === option);
  const programs = (item.effectPrograms ?? []).map((program): EffectProgramDefinition => ({
    ...program, id: `${program.id}:copied`, sourceId: `${sourceId}:${program.sourceId}`,
    triggers: program.triggers.filter((trigger) => starts(trigger) || JSON.stringify(trigger).includes('"key":"used"')),
  }));
  const only = (keep: (trigger: EffectTriggerDefinition) => boolean) => programs.map((program) => ({ ...program, triggers: program.triggers.filter(keep) })).filter((program) => program.triggers.length);
  return {
    option,
    first: only((trigger) => trigger.event === "scenario-start"),
    // A copy has no cooldown of its own.
    use: only(starts).map((program) => ({ ...program, triggers: program.triggers.map((trigger) => ({ ...trigger, conditions: trigger.conditions.filter((condition) => condition.type !== "state-inactive") })) })),
    later: only((trigger) => !starts(trigger) && trigger.event !== "scenario-start"),
  };
}

/** Seconds to reload. Attack speed from levels and from everything else count differently. */
function reloadTime({ reload, faster }: AmmoDefinition, stats: ChampionStats, level: number, bonusAttackSpeed: number) {
  if (!faster) return reload;
  const fromLevels = stats.attackSpeedPerLevel * growthMultiplier(level) / 100;
  const other = Math.max(0, bonusAttackSpeed - fromLevels);
  return 1 / (1 / reload + (faster.first - 1 / reload) * Math.min(1, other / faster.bonus) + (faster.last - faster.first) * fromLevels / faster.growth);
}

/** A step that another step sets off by itself. */
type QueuedAction = ScenarioV2["combo"][number] & { causedBy?: string };

export function simulate(
  scenario: ScenarioV2,
  championIndex: Map<number, ChampionDefinition>,
  itemIndex: Map<number, ItemDefinition>,
  runeIndex: Map<number, RuneDefinition>,
  summonerIndex: Map<number, SummonerSpellDefinition> = new Map(),
): SimulationResult {
  const attackerChampion = championIndex.get(scenario.attacker.championId);
  const defenderChampion = championIndex.get(scenario.defender.championId);
  if (!attackerChampion || !defenderChampion) throw new Error("The selected champion data is unavailable for this patch.");
  const baseAttacker = resolveStats(scenario.attacker, attackerChampion, itemIndex, runeIndex);
  let baseDefender = resolveStats(scenario.defender, defenderChampion, itemIndex, runeIndex);
  const attackerItems = scenario.attacker.itemIds.map((id) => itemIndex.get(id)).filter(Boolean) as ItemDefinition[];
  const defenderItems = scenario.defender.itemIds.map((id) => itemIndex.get(id)).filter(Boolean) as ItemDefinition[];
  const attackerRunes = [...scenario.attacker.runeIds, ...(scenario.attacker.shardIds ?? []).filter((id): id is number => typeof id === "number")].map((id) => runeIndex.get(id)).filter(Boolean) as RuneDefinition[];
  const defenderRunes = [...scenario.defender.runeIds, ...(scenario.defender.shardIds ?? []).filter((id): id is number => typeof id === "number")].map((id) => runeIndex.get(id)).filter(Boolean) as RuneDefinition[];
  const attackerPrograms = programsFor(attackerChampion, attackerItems, attackerRunes);
  const defenderPrograms = programsFor(defenderChampion, defenderItems, defenderRunes);
  const runtime = createEffectRuntimeState(scenario.attacker.startingShield, scenario.defender.startingShield);
  let health = baseDefender.currentHealth;
  let timestamp = 0;
  let lethalStepId: string | null = null;
  const finished = () => lethalStepId !== null && !scenario.settings.continueAfterLethal;
  const steps: SimulationResult["steps"] = [];
  const warnings = [
    ...validateScenario(scenario),
    ...runePageWarnings("Attacker", attackerRunes),
    ...runePageWarnings("Target", defenderRunes),
  ];

  executeEffectEvent(attackerPrograms, runtime, eventContext("scenario-start", 0, undefined, undefined, false, baseAttacker, baseDefender, health, scenario));
  executeEffectEvent(defenderPrograms, runtime, {
    ...eventContext("scenario-start", 0, undefined, undefined, false, baseDefender, baseAttacker, baseAttacker.currentHealth, scenario),
    side: "defender",
    targetId: scenario.attacker.championId,
    ranks: scenario.defender.abilityRanks,
    level: scenario.defender.level,
    inputs: scenario.defender.inputs,
  });
  // While a second health bar holds, the target has that health. The champion's own bar waits behind it.
  let waitingDefender: ResolvedStats | null = null;
  const second = runtime.secondHealth.defender;
  if (second) {
    waitingDefender = baseDefender;
    baseDefender = { ...baseDefender, maxHealth: second.amount, currentHealth: second.amount * baseDefender.currentHealth / Math.max(1, baseDefender.maxHealth) };
  }
  const openingStats = {
    attacker: applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", 0),
    defender: applyRuntimeStatModifiers(baseDefender, runtime, "defender", 0),
  };
  health = openingStats.defender.currentHealth;
  runtime.targetHealth = { current: health, max: openingStats.defender.maxHealth, bonus: openingStats.defender.bonusHealth ?? 0 };

  let settledAt = 0;
  /** Brings the target's health up to date: healing since the last hit, and bonus health that ran out. */
  const settleHealth = (at: number) => {
    if (!runtime.healthGains.length || health <= 0) return;
    for (const gain of runtime.healthGains) if (gain.side === "defender") {
      const due = gain.heals * (gain.seconds > 0 ? Math.min(1, (at - gain.from) / gain.seconds) : 1) - gain.given;
      gain.given += due;
      health += due * healingShare(runtime, "defender", Math.max(settledAt, gain.from), at);
    }
    settledAt = at;
    const { maxHealth } = applyRuntimeStatModifiers(baseDefender, runtime, "defender", at);
    health = Math.min(health, maxHealth);
    runtime.targetHealth = { ...runtime.targetHealth, current: health, max: maxHealth };
  };

  /** Takes damage off the target, then checks kill thresholds and a second health bar. */
  const takeDamage = (post: DamageVector, at: number, attacker: ResolvedStats, defender: ResolvedStats, id: string) => {
    fadeRuntimeShields(runtime, at);
    const nodes: StepTrigger[] = [];
    if (post.total > 0) {
      const gains = runtime.healthGains.length;
      const shields = runtime.shields.defender + [...runtime.shieldEntries.values()].filter((entry) => entry.side === "defender" && entry.damageType)
        .reduce((sum, entry) => sum + Math.min(entry.amount, post[entry.damageType!]), 0);
      nodes.push(...executeEffectEvent(defenderPrograms, runtime, defenderEventContext("incoming-damage", at, undefined, undefined, true, defender, attacker, scenario, {
        healthAfter: (health - Math.max(0, post.total - shields)) / Math.max(1, defender.maxHealth), physical: post.physical > 0, magic: post.magic > 0,
      }, undefined, health)).nodes);
      // Bonus health comes with that much health, before the damage lands.
      health += runtime.healthGains.slice(gains).reduce((sum, gain) => sum + (gain.side === "defender" ? gain.amount : 0), 0);
    }
    const absorbed = absorbRuntimeShield(runtime, "defender", post);
    let healthDamage = Math.max(0, post.total - absorbed);
    const healthBefore = health;
    health = Math.max(0, health - healthDamage);
    let overkill = Math.max(0, healthDamage - healthBefore);
    for (const [key, entry] of runtime.executes) {
      if (entry.side === "attacker" && at <= entry.expiresAt && health > 0) {
        const threshold = entry.damageType ? mitigate(packet(entry.damageType, entry.amount), attacker, defender, runtime, at).total : entry.amount;
        if (health + (entry.countShields ? runtime.shields.defender : 0) < threshold) {
          nodes.push({ source: entry.source, label: entry.label, kind: "state", note: `Killed the target with ${health.toFixed(0)} health left.`, preMitigation: emptyDamage(), postMitigation: emptyDamage() });
          healthDamage += health;
          health = 0;
        }
      }
      if (at >= entry.expiresAt) runtime.executes.delete(key);
    }
    if (health <= 0 && healthDamage > 0 && waitingDefender) {
      healthDamage = healthBefore;
      overkill = 0;
      baseDefender = waitingDefender;
      waitingDefender = null;
      health = baseDefender.currentHealth;
      nodes.push({ source: "passive", label: `${second?.label} Lost`, kind: "state", note: `The target fights on with ${health.toFixed(0)} health.`, preMitigation: emptyDamage(), postMitigation: emptyDamage() });
      nodes.push(...executeEffectEvent(defenderPrograms, runtime, defenderEventContext("health-bar-lost", at, undefined, undefined, true, baseDefender, attacker, scenario, {}, undefined, health)).nodes);
    }
    if (!lethalStepId && health <= 0 && healthDamage > 0) lethalStepId = id;
    runtime.targetHealth = { current: health, max: waitingDefender || !second ? defender.maxHealth : baseDefender.maxHealth, bonus: defender.bonusHealth ?? 0 };
    if (post.total > 0) runtime.damageLog.push({ at, amount: post.total });
    return { absorbed, healthDamage, overkill, nodes };
  };

  /** Moves part of the damage to later true damage, when the target has an effect that does so. */
  const deferDamage = (post: DamageVector, at: number, id: string) => {
    let left = post;
    for (const entry of runtime.deferrals.values()) {
      const amount = (left.physical + left.magic) * entry.share;
      if (entry.side !== "defender" || amount <= 0) continue;
      left = damageVector(left.physical * (1 - entry.share), left.magic * (1 - entry.share), left.true);
      const ticks = Math.max(1, Math.round(entry.seconds));
      for (let tick = 1; tick <= ticks; tick += 1) runtime.scheduledPackets.push({
        id: `${id}:deferred:${tick}`, executeAt: at + entry.seconds * tick / ticks, label: `${entry.label} ${tick}/${ticks}`, raw: packet("true", amount / ticks), source: entry.source, settled: true,
        note: "Damage that was held back earlier.",
      });
    }
    return left;
  };

  const statsAt = (at: number) => ({
    attacker: applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", at),
    defender: applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", at), runtime, "defender", at),
  });
  const withoutRunes = attackerPrograms.filter((program) => program.owner !== "rune");

  /** Pets and clones only attack while the combo goes on. Damage that is already on its way still lands after it. */
  const resolveScheduledPackets = (until: number, fighting = true) => {
    while (!finished()) {
      if (fighting) readySummonAttack(runtime, until, statsAt, scenario.randomnessMode === "expected");
      const scheduled = runtime.scheduledPackets.filter((entry) => entry.executeAt <= until).sort((left, right) => left.executeAt - right.executeAt)[0];
      if (!scheduled) break;
      runtime.scheduledPackets = runtime.scheduledPackets.filter((entry) => entry !== scheduled);
      runtime.critical = undefined;
      settleHealth(scheduled.executeAt);
      let attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", scheduled.executeAt);
      let defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", scheduled.executeAt), runtime, "defender", scheduled.executeAt);
      const at = scheduled.executeAt;
      const { tick } = scheduled;
      const from = scheduled.from ?? "item";
      const { strike } = scheduled;
      let raw = tick ? tick.amount(health) : scheduled.raw;
      const reduced = (damage: DamageVector, source?: DamageOrigin) => mitigate(applyRuntimeFlatReduction(applyMultipliers(damage, runtime, at, source), runtime, "defender", scheduled.overTime), attacker, defender, runtime, at, source);
      const landed: StepTrigger[] = [];
      const run = (event: EffectEvent) => {
        const effects = executeEffectEvent(attackerPrograms, runtime, eventContext(event, at, tick!.action, tick!.sourceId, true, attacker, defender, health, scenario, tick!.values));
        landed.push(...effects.nodes);
        return effects.onHitRepeats;
      };
      if (strike) {
        const land = (event: EffectEvent, programs: EffectProgramDefinition[], values: Record<string, number> = {}) => {
          const effects = executeEffectEvent(programs, runtime, eventContext(event, at, strike.action, undefined, true, attacker, defender, health, scenario, { ranged: Boolean(attacker.ranged), ...values }));
          landed.push(...effects.nodes);
          return effects;
        };
        const hit = land("summon-hit", attackerPrograms);
        if (hit.replacedAttack) raw = emptyDamage();
        if (strike.onHit > 0 && !hit.withoutOnHit) land("on-hit", withoutRunes, { onHitStrength: strike.onHit });
      }
      const shield = tick?.lands ? runtime.spellShields.defender : undefined;
      if (tick && shield) {
        delete runtime.spellShields.defender;
        runtime.scheduledPackets = runtime.scheduledPackets.filter((entry) => entry.tick?.action.id !== tick.action.id);
        const note = `Stopped by ${shield.label}.`;
        steps.push({
          id: scheduled.id, causedBy: tick.action.id, timestamp: at, label: scheduled.label, preMitigation: emptyDamage(), postMitigation: emptyDamage(), shieldAbsorbed: 0, healthDamage: 0, targetHealth: health, overkill: 0,
          triggers: [{ source: shield.source, label: shield.label, kind: "state", preMitigation: emptyDamage(), postMitigation: emptyDamage(), note }], warnings: [], formula: note,
        });
        continue;
      }
      if (tick?.lands) {
        for (const event of tick.lands) for (let repeats = run(event); repeats > 0; repeats -= 1) run("on-hit");
        run("before-damage");
        landed.push(...executeEffectEvent(defenderPrograms, runtime, defenderEventContext("before-damage", at, tick.action, tick.sourceId, true, defender, attacker, scenario, tick.values, singleDamageType(raw), health)).nodes);
        attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", at);
        defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", at), runtime, "defender", at);
        // A target that blocks the ability when it lands is spared from the rest of it too.
        if (reduced(raw, scheduled.from).total <= 0) runtime.scheduledPackets = runtime.scheduledPackets.filter((entry) => entry.tick?.action.id !== tick.action.id);
      }
      for (const strength of tick?.onHits ?? []) {
        const left = Math.max(0, health - reduced(raw, scheduled.from).total);
        landed.push(...executeEffectEvent(attackerPrograms, runtime, eventContext("on-hit", at, tick!.action, tick!.sourceId, true, attacker, defender, left, scenario, { ...tick!.values, onHitStrength: strength(health) })).nodes);
      }
      const extra = damageLeaves(landed);
      const pre = scheduled.settled ? raw : total([{ damage: raw, from: scheduled.from }, ...extra].map((part) => ({ from, damage: applyMultipliers(part.damage, runtime, at, part.from) })));
      let parts: DamagePart[] = scheduled.settled ? [{ damage: pre, from }] : [{ damage: reduced(raw, scheduled.from), from }, ...extra.map((part) => ({ ...part, damage: reduced(part.damage, part.from) }))];
      const effectNodes = landed.map((node) => resolveNodeMitigation(node, attacker, defender, runtime, at));
      if (tick?.first || strike) {
        const blocked = afterBlocks(parts, runtime, at);
        parts = blocked.parts;
        effectNodes.push(...blocked.nodes);
      }
      const post = scheduled.settled ? pre : deferDamage(total(parts), at, scheduled.id);
      const { absorbed, healthDamage, overkill, nodes } = takeDamage(post, at, attacker, defender, scheduled.id);
      nodes.unshift(...effectNodes);
      if (!scheduled.settled && post.total > 0) {
        const values = { ranged: Boolean(attacker.ranged), ...(tick?.lands ? tick.values : { later: true }), ...(tick ? { tick: tick.number } : { effect: true }), ...dealtValues(parts, [{ damage: raw, from }, ...extra], [], health / Math.max(1, defender.maxHealth)) };
        nodes.push(...executeEffectEvent(attackerPrograms, runtime, eventContext("after-damage", at, tick?.lands ? tick.action : undefined, tick?.sourceId, Boolean(tick?.lands), attacker, defender, health, scenario, values)).nodes);
        if (tick?.lands) nodes.push(...executeEffectEvent(attackerPrograms, runtime, eventContext("action-complete", at, tick.action, tick.sourceId, true, attacker, defender, health, scenario, values)).nodes);
        nodes.push(...executeEffectEvent(defenderPrograms, runtime, defenderEventContext("after-damage", scheduled.executeAt, tick?.lands ? tick.action : undefined, tick?.lands ? tick.sourceId : undefined, Boolean(tick?.lands), defender, attacker, scenario, values, singleDamageType(post), health)).nodes);
      }
      steps.push({
        id: scheduled.id,
        ...(tick ? { causedBy: tick.action.id } : scheduled.source === "summoner" && scheduled.causedBy ? { causedBy: scheduled.causedBy } : strike?.action ? { causedBy: strike.action.id } : {}),
        timestamp: scheduled.executeAt,
        label: scheduled.label,
        preMitigation: pre,
        postMitigation: post,
        shieldAbsorbed: absorbed,
        healthDamage,
        targetHealth: health,
        overkill,
        triggers: [{ source: scheduled.source, label: scheduled.label, kind: "damage", preMitigation: tick || strike ? applyMultipliers(raw, runtime, at, scheduled.from) : pre, postMitigation: tick || strike ? parts[0].damage : post, note: scheduled.note, ...(scheduled.rank ? { rank: scheduled.rank } : {}) }, ...nodes],
        warnings: [],
        ...(scheduled.rank ? { rank: scheduled.rank } : {}),
        formula: scheduled.note,
      });
    }
  };

  const usedSummonerSpells = new Map<string, number[]>();
  /** Effects of a summoner spell, and what the champion, items and runes of that side do in response. */
  const castSummonerSpell = (spell: SummonerSpellDefinition, side: "attacker" | "defender", action: QueuedAction, values: Record<string, boolean | number | string>) => {
    const { attacker, defender } = statsAt(timestamp);
    const burns = spell.effectPrograms.some((program) => program.triggers.some((trigger) => trigger.operations.some((operation) => operation.type === "schedule-damage" && operation.tickCount)));
    const context = side === "attacker"
      ? eventContext("summoner-cast", timestamp, action, undefined, true, attacker, defender, health, scenario, { ...values, burns })
      : defenderEventContext("summoner-cast", timestamp, action, undefined, true, defender, attacker, scenario, { ...values, burns }, undefined, health);
    const effects = [spell.effectPrograms, side === "attacker" ? attackerPrograms : defenderPrograms].map((programs) => executeEffectEvent(programs, runtime, context));
    settleHealth(timestamp);
    return { damage: addDamage(effects[0].damage, effects[1].damage), nodes: effects.flatMap((effect) => effect.nodes) };
  };

  /** Damage that something else sets off is not a cast, and neither is the later part of one, such as Q2. */
  const continuesCast = (action: QueuedAction, definition: ActionDefinition, spell: SpellDefinition) => action.causedBy !== undefined || definition.key !== spell.key
    || (spell.damage?.recasts?.some((condition) => matchesCondition(condition, action.parameters, spell.actionParameters ?? [])) ?? false);

  /** The moment a step can happen, which is now when nothing holds it back. */
  const readyTime = (action: QueuedAction) => {
    if (action.kind === "summoner") {
      const spell = summonerIndex.get(Number(action.actionId.split(":").at(-1)));
      const side = action.caster ?? "attacker";
      return spell ? timestamp + summonerSpellWait(spell, usedSummonerSpells.get(`${side}:${spell.id}`) ?? [], timestamp, statsAt(timestamp)[side].summonerHaste) : timestamp;
    }
    if (action.kind === "attack") return Math.max(timestamp, timer.reloadedAt, attackReset(action) ? 0 : timer.readyAt);
    if (action.kind !== "ability") return timestamp;
    const definition = actionDefinition(attackerChampion, action.actionId, action.key, "ability");
    const spell = definition && attackerChampion.spells.find((candidate) => candidate.key === sourceKey(definition.sourceId));
    if (!definition || !spell || spell.castable === false || isUnlearned(spell, scenario.attacker.abilityRanks[spell.key]) || continuesCast(action, definition, spell)) return timestamp;
    const direction = spell.directions ? directionOf(definition.sourceId, action.parameters.direction, runtime.cooldownReadyAt, "first") : undefined;
    return Math.max(timestamp, runtime.cooldownReadyAt[definition.sourceId] ?? 0, direction ? runtime.cooldownReadyAt[direction] ?? 0 : 0);
  };

  const { attackSpeedLimits, ammo } = attackerChampion.stats;
  const timer = { readyAt: 0, reloadedAt: 0, lastAt: 0, shots: ammo?.shots ?? 0, twice: false };
  /** What makes the attack ready at once in this step: its ability, or an item it uses. */
  const attackReset = (action: QueuedAction, spell?: SpellDefinition) => {
    if (action.causedBy || action.kind === "summoner" || action.kind === "wait") return undefined;
    const reset = spell?.resetsAttack;
    if (reset && (!reset.when || matchesCondition(reset.when, action.parameters, spell!.actionParameters ?? []))) return reset;
    if (ammo?.loadedBy) return undefined;
    return attackerItems.flatMap((item) => item.actionParameters ?? []).map(({ definition }) => definition).find((option) => option.resetsAttack && action.parameters[option.id] === true
      && optionIsReady(attackerPrograms, runtime, eventContext("action-start", timestamp, action, undefined, true, baseAttacker, baseDefender, health, scenario), option.id))?.resetsAttack;
  };
  const resetAttack = (reset: AttackReset, key?: string) => {
    timer.readyAt = timestamp;
    timer.twice = reset.twice ?? false;
    if (!ammo || !key || !ammo.loadedBy?.includes(key)) return;
    timer.shots = timer.reloadedAt > timestamp ? 1 : Math.min(ammo.shots, timer.shots + 1);
    timer.reloadedAt = 0;
  };
  /** The attack of this step starts the wait for the next one, at the attack speed it leaves behind. */
  const startAttackTimer = () => {
    if (!attackSpeedLimits) return;
    const stats = statsAt(timestamp).attacker;
    const interval = 1 / Math.min(stats.attackSpeedCap ?? attackSpeedLimits.most, Math.max(attackSpeedLimits.least, stats.attackSpeed ?? 0));
    timer.readyAt = timer.twice || ammo?.freeShots ? timestamp : timestamp + interval;
    timer.twice = false;
    if (!ammo) return;
    if (ammo.idle && timestamp - timer.lastAt >= ammo.idle) timer.shots = ammo.shots;
    timer.lastAt = timestamp;
    timer.shots -= 1;
    if (timer.shots > 0) return;
    timer.shots = ammo.shots;
    timer.reloadedAt = timestamp + reloadTime(ammo, attackerChampion.stats, scenario.attacker.level, stats.bonusAttackSpeed ?? 0);
  };

  const queue: QueuedAction[] = [...scenario.combo];
  for (const [position, action] of queue.entries()) {
    if (!action.enabled) continue;
    if (finished()) break;
    runtime.critical = undefined;
    timestamp += Math.max(0, action.delay);
    resolveScheduledPackets(timestamp);
    if (finished()) break;
    settleHealth(timestamp);
    // Damage that lands during the wait can shorten it, so it goes from one hit to the next.
    const planned = timestamp;
    const waitedFor = action.kind !== "attack" ? "cooldown" : timer.reloadedAt > timestamp ? "reload" : "attack";
    for (let ready = readyTime(action); ready > timestamp && !finished(); ready = readyTime(action)) {
      timestamp = Math.min(ready, ...runtime.scheduledPackets.map((entry) => entry.executeAt).filter((at) => at > timestamp));
      resolveScheduledPackets(timestamp);
      settleHealth(timestamp);
    }
    if (finished()) break;
    const waited = timestamp - planned;
    const expired = expireRuntimeState(runtime, timestamp);
    const triggers: StepTrigger[] = [...expired];
    const stepWarnings: string[] = [];
    let unlearned = false;
    const pickedReset = action.kind === "attack" ? attackReset(action) : undefined;
    if (pickedReset) resetAttack(pickedReset);
    let attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", timestamp);
    let defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", timestamp), runtime, "defender", timestamp);
    let pre = emptyDamage();
    let formula = "No damage";
    let shownRank: number | undefined;
    let connectedAttack = false;
    let connectedAbility = false;
    let source: string | undefined;
    let definition: ActionDefinition | undefined;
    let criticalMultiplier = 1;
    let hits: DamageVector[] = [];
    let ticks: AbilityTick[] = [];
    /** Set when the ability only reaches the target later, and then sets off its effects there. */
    let lands: EffectEvent[] | undefined;
    let onHits: Array<{ strength: number; dealt: DamageVector }> = [];
    let attackValues: Record<string, number> = {};
    const sharedEventValues: Record<string, boolean | number | string> = {
      averaged: scenario.randomnessMode === "expected",
      ...cooldownValues(attackerChampion, scenario.attacker, attacker),
      hitCount: Math.max(1, Number(action.parameters.hitCount ?? 1)),
      ranged: attackerChampion.stats.attackRange > 300,
      conquerorStacks: attackerChampion.stats.attackRange > 300 && action.kind === "attack" ? 1 : 2,
      elapsed: Math.max(0, action.delay) + waited,
      resetsAttack: Boolean(pickedReset && !pickedReset.withoutHail),
    };

    if (action.delay > 0 || waited > 0) {
      const advanced = executeEffectEvent(attackerPrograms, runtime, eventContext("time-advanced", timestamp, action, undefined, false, attacker, defender, health, scenario, sharedEventValues));
      const defenderAdvanced = executeEffectEvent(defenderPrograms, runtime, defenderEventContext("time-advanced", timestamp, action, undefined, false, defender, attacker, scenario, sharedEventValues));
      pre = addDamage(pre, advanced.damage);
      triggers.push(...advanced.nodes, ...defenderAdvanced.nodes);
    }
    if (expired.length) {
      const expiry = executeEffectEvent(attackerPrograms, runtime, eventContext("expiry", timestamp, action, undefined, false, attacker, defender, health, scenario, sharedEventValues));
      const defenderExpiry = executeEffectEvent(defenderPrograms, runtime, defenderEventContext("expiry", timestamp, action, undefined, false, defender, attacker, scenario, sharedEventValues));
      pre = addDamage(pre, expiry.damage);
      triggers.push(...expiry.nodes, ...defenderExpiry.nodes);
    }
    const attacks = action.outcome !== "miss" && action.caster !== "defender";
    const actionStart = executeEffectEvent(action.causedBy ? [] : attackerPrograms, runtime, eventContext("action-start", timestamp, action, undefined, attacks, attacker, defender, health, scenario, sharedEventValues));
    const defenderActionStart = executeEffectEvent(action.causedBy ? [] : defenderPrograms, runtime, defenderEventContext("action-start", timestamp, action, undefined, attacks, defender, attacker, scenario, sharedEventValues));
    pre = addDamage(pre, actionStart.damage);
    triggers.push(...actionStart.nodes, ...defenderActionStart.nodes);
    attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", timestamp);
    defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", timestamp), runtime, "defender", timestamp);

    if (action.kind === "wait") {
      formula = `Waited ${decimal(action.delay)} seconds.`;
    } else if (action.kind === "summoner") {
      const spell = summonerIndex.get(Number(action.actionId.split(":").at(-1)));
      const side = action.caster ?? "attacker";
      if (!spell) {
        formula = "Summoner spell unavailable.";
        stepWarnings.push(`${action.key} is not present in this patch.`);
      } else {
        const key = `${side}:${spell.id}`;
        const used = usedSummonerSpells.get(key) ?? [];
        usedSummonerSpells.set(key, [...used, timestamp]);
        const shield = side === "attacker" && spell.stoppedBySpellShield ? runtime.spellShields.defender : undefined;
        if (shield) {
          delete runtime.spellShields.defender;
          formula = `${spell.name} was stopped by ${shield.label}.`;
          triggers.push({ source: shield.source, label: shield.label, kind: "state", preMitigation: emptyDamage(), postMitigation: emptyDamage(), note: `Stopped ${spell.name}.` });
        } else {
          formula = spell.coverageNote;
          const cast = castSummonerSpell(spell, side, action, sharedEventValues);
          pre = addDamage(pre, cast.damage);
          triggers.push(...cast.nodes);
        }
        for (const follower of side === "attacker" ? attackerChampion.spells : []) {
          if (!follower.followsSummonerSpells || !(scenario.attacker.abilityRanks[follower.key] > 0)) continue;
          const definition = actionDefinition(attackerChampion, "", follower.key, "ability");
          queue.splice(position + 1, 0, {
            id: `${action.id}:${follower.key}`, causedBy: action.id, kind: "ability", actionId: definition?.id ?? "", key: follower.key, delay: 0, enabled: true, outcome: "normal",
            parameters: Object.fromEntries((definition?.parameters ?? []).map((parameter) => [parameter.id, parameter.defaultValue])),
          });
        }
      }
    } else if (action.kind === "attack") {
      definition = actionDefinition(attackerChampion, action.actionId, action.key, "attack");
      source = definition?.sourceId;
      if (action.outcome === "miss") {
        formula = "This attack was set to miss.";
      } else {
        connectedAttack = true;
        let attackDamage = attacker.attackDamage;
        if (scenario.randomnessMode === "expected") {
          criticalMultiplier = 1 + Math.max(0, Math.min(100, attacker.critChance)) / 100 * (attacker.critDamage / 100 - 1);
          attackDamage *= criticalMultiplier;
          formula = `${decimal(attacker.attackDamage)} AD x ${decimal(criticalMultiplier)}, the average with ${decimal(attacker.critChance)}% critical chance`;
        } else if (action.outcome === "crit") {
          criticalMultiplier = attacker.critDamage / 100;
          attackDamage *= criticalMultiplier;
          formula = `${decimal(attacker.attackDamage)} AD x ${decimal(attacker.critDamage)}% critical strike damage`;
        } else {
          formula = `${decimal(attacker.attackDamage)} AD`;
        }
        const chance = scenario.randomnessMode === "expected" ? Math.max(0, Math.min(100, attacker.critChance)) / 100 : action.outcome === "crit" ? 1 : 0;
        const sure = actionStart.criticalStrike;
        if (sure !== undefined) {
          // A critical strike by chance deals its usual damage. Every other attack gets the sure one.
          criticalMultiplier = chance * Math.max(sure, attacker.critDamage / 100) + (1 - chance) * sure;
          attackDamage = attacker.attackDamage * criticalMultiplier;
          formula = `${decimal(attacker.attackDamage)} AD x ${decimal(criticalMultiplier * 100)}%, a sure critical strike`;
        }
        const earlier = pre;
        pre = addDamage(earlier, packet("physical", attackDamage));
        const critShare = sure === undefined ? chance : 1;
        attackValues = { criticalMultiplier, critShare, criticalDamageShare: 1 - (1 - critShare) / criticalMultiplier };
        let onHitRepeats = 0;
        let appliesOnHit = true;
        let onHitShare = 1;
        const land = (event: "basic-attack-hit" | "on-hit") => {
          const effects = executeEffectEvent(attackerPrograms, runtime, eventContext(event, timestamp, action, source, true, attacker, defender, health, scenario, { ...sharedEventValues, criticalMultiplier, critShare, ...(onHitShare === 1 ? {} : { onHitStrength: onHitShare }) }));
          if (effects.replacedAttack) {
            pre = addDamage(earlier, effects.replacedAttack);
            appliesOnHit = !effects.withoutOnHit;
            onHitShare = effects.onHitShare ?? 1;
            // Items that work with attacks lose the same share as on-hit effects.
            if (onHitShare !== 1) for (const group of effects.nodes) for (const node of group.children ?? []) {
              if (node.kind !== "damage" || (node.from !== "item" && node.from !== "basic item")) continue;
              const lost = scaled(node.preMitigation, 1 - onHitShare);
              node.preMitigation = minus(node.preMitigation, lost);
              group.preMitigation = minus(group.preMitigation, lost);
              effects.damage = minus(effects.damage, lost);
            }
            formula = "The attack is replaced by a champion effect, listed below.";
          }
          pre = addDamage(pre, effects.damage);
          triggers.push(...effects.nodes);
          return effects.onHitRepeats;
        };
        onHitRepeats += land("basic-attack-hit");
        if (appliesOnHit) onHitRepeats += land("on-hit");
        for (let strike = 0; appliesOnHit && strike < onHitRepeats; strike += 1) land("on-hit");
      }
    } else if (action.kind === "ability") {
      definition = actionDefinition(attackerChampion, action.actionId, action.key, "ability");
      source = definition?.sourceId;
      const key = source ? sourceKey(source) : action.key === "Q2" ? "Q" : action.key;
      const spell = attackerChampion.spells.find((candidate) => candidate.key === key);
      const rank = Math.max(1, scenario.attacker.abilityRanks[key] ?? 1);
      if (!definition || !spell) {
        formula = "Ability definition unavailable.";
        stepWarnings.push(`${action.key} is not an ability of this champion.`);
      } else if (spell.castable === false) {
        formula = `${spell.name} is passive and cannot be cast.`;
      } else if (action.causedBy === undefined && isUnlearned(spell, scenario.attacker.abilityRanks[key])) {
        unlearned = true;
        formula = `${spell.name} has no skill points, so it does nothing.`;
      } else {
        shownRank = rank;
        source = definition.sourceId;
        const cooldown = hastened(rankValue(spell.cooldown, rank), spell, attacker, scenario.attacker.inputs);
        const direction = spell.directions ? directionOf(source, action.parameters.direction, runtime.cooldownReadyAt, "first") : undefined;
        const continues = continuesCast(action, definition, spell);
        const reset = attackReset(action, spell);
        if (reset) resetAttack(reset, spell.key);
        sharedEventValues.resetsAttack = Boolean(reset && !reset.withoutHail);
        if (!continues && definition.cooldownPolicy !== "consume-or-expire") runtime.cooldownReadyAt[source] = timestamp + cooldown;
        if (spell.directions && direction) runtime.cooldownReadyAt[direction] = timestamp + rankValue(spell.directions.cooldown, rank) / (1 + spell.directions.hastePerAttackSpeed * (attacker.bonusAttackSpeed ?? 0));
        const critChance = scenario.randomnessMode === "expected" ? Math.max(0, Math.min(100, attacker.critChance)) / 100 : null;
        const strike = (targetHealth: number) => genericAbilityDamage(spell, rank, attacker, defender, targetHealth, scenario.attacker.level, Math.max(1, Number(action.parameters.hitCount ?? 1)), scenario.attacker.inputs, action.parameters, critChance, scenario.attacker.abilityRanks);
        // Effects of the cast that already reach the target.
        const touches = (trigger: EffectTriggerDefinition) => trigger.event === "cast"
          && (trigger.conditions.some((condition) => condition.type === "hit" && condition.value) || trigger.operations.some((operation) => operation.type === "damage" || operation.type === "schedule-damage"));
        const armsState = attackerPrograms.some((entry) => entry.sourceId === source && entry.template === "arm-next-hit");
        const reaches = () => {
          if (attackerPrograms.some((entry) => entry.sourceId === source && entry.triggers.some(touches))) return true;
          // An ability that readies the next attack has not reached anyone yet.
          if (armsState) return false;
          if (!spell.damageType || spell.classification === "unsupported") return Boolean(spell.appliesCrowdControl);
          const first = strike(health);
          if (first.damage.total <= 0 && first.ticks[0]?.waits) return false;
          return first.damage.total > 0 || first.ticks.length > 0 || Boolean(spell.appliesCrowdControl);
        };
        const shield = action.outcome !== "miss" && runtime.spellShields.defender && reaches() ? runtime.spellShields.defender : undefined;
        const missed = action.outcome === "miss" || Boolean(shield);
        if (spell.refreshesDirectionOf && !missed) runtime.cooldownReadyAt[directionOf(source.replace(/[^:]+$/, spell.refreshesDirectionOf), action.parameters.direction, runtime.cooldownReadyAt, "last")] = timestamp;
        if (shield) {
          delete runtime.spellShields.defender;
          triggers.push({ source: shield.source, label: shield.label, kind: "state", preMitigation: emptyDamage(), postMitigation: emptyDamage(), note: `Stopped ${spell.name} and everything it would have started.` });
        }
        // Items and runes respond to such a cast as they do to an attack.
        const asAttack = spell.countsAsAttack ?? false;
        const casting = action.causedBy ? [] : asAttack ? attackerPrograms.filter((program) => program.owner === "champion") : attackerPrograms;
        const cast = executeEffectEvent(shield ? casting.map((entry) => entry.sourceId === source ? { ...entry, triggers: entry.triggers.filter((trigger) => !touches(trigger)) } : entry) : casting, runtime, eventContext("cast", timestamp, action, source, !missed, attacker, defender, health, scenario, { ...sharedEventValues, startsCooldown: !continues }));
        pre = addDamage(pre, cast.damage);
        triggers.push(...cast.nodes);
        attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", timestamp);
        defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", timestamp), runtime, "defender", timestamp);
        if (missed) {
          formula = shield ? `${spell.name} was stopped by ${shield.label}.` : `${spell.name} missed.`;
        } else if (armsState || !spell.damageType) {
          formula = armsState ? `${spell.name} readies a later hit and deals no damage itself.` : `${spell.name} deals no damage itself.`;
          if (spell.classification === "unsupported" || spell.classification === "partial") stepWarnings.push(spell.coverageNote);
        } else if (spell.classification === "unsupported") {
          formula = `The damage of ${spell.name} is not included yet.`;
          stepWarnings.push(spell.coverageNote);
        } else {
          const direct = strike(health);
          if ("criticalDamageShare" in direct) attackValues = { criticalDamageShare: direct.criticalDamageShare };
          onHits = direct.onHits;
          ticks = direct.ticks;
          pre = addDamage(pre, direct.damage);
          hits = [...direct.instances];
          formula = direct.formula;
          for (let repeat = 0; repeat < cast.castRepeats; repeat += 1) {
            const left = Math.max(0, health - mitigate(applyMultipliers(direct.damage, runtime, timestamp), attacker, defender, runtime, timestamp).total);
            const again = strike(left);
            pre = addDamage(pre, again.damage);
            hits.push(...again.instances);
            formula += `; cast again: ${again.formula}`;
          }
          if (asAttack) {
            const chance = critChance ?? (Number(action.parameters.criticalHits ?? 0) > 0 ? 1 : 0);
            criticalMultiplier = 1 + chance * (attacker.critDamage / 100 - 1);
            attackValues = { ...attackValues, criticalMultiplier, critShare: chance };
          }
          if (direct.damage.total <= 0 && ticks[0]?.waits) lands = spell.appliesOnHit ? ["ability-hit", "on-hit"] : ["ability-hit"];
          connectedAbility = !lands && (direct.damage.total > 0 || ticks.length > 0);
          if (spell.classification !== "modeled") stepWarnings.push(spell.coverageNote);
        }
        const hitEvents: EffectEvent[] = connectedAbility
          ? asAttack ? ["ability-hit", "basic-attack-hit", "on-hit"] : spell.appliesOnHit ? ["ability-hit", "on-hit"] : ["ability-hit"]
          : !lands && spell.appliesCrowdControl && !missed ? ["crowd-control-hit"] : [];
        const gear = attackerPrograms.filter((program) => program.owner !== "champion");
        for (const event of hitEvents) {
          const land = (landed: EffectEvent) => {
            const responding = !asAttack || landed === "on-hit" ? attackerPrograms : landed === "basic-attack-hit" ? gear : casting;
            const hit = executeEffectEvent(responding, runtime, eventContext(landed, timestamp, action, source, true, attacker, defender, health, scenario, { ...sharedEventValues, ...(asAttack ? attackValues : {}), criticalMultiplier }));
            pre = addDamage(pre, hit.damage);
            triggers.push(...hit.nodes);
            return hit.onHitRepeats;
          };
          for (let landed = 0; landed <= cast.castRepeats; landed += 1) {
            const repeats = land(event);
            for (let strike = 0; strike < repeats; strike += 1) land("on-hit");
          }
        }
        // Every hit applies on-hit effects by itself, against the health the earlier ones left.
        let extra = emptyDamage();
        for (const { strength, dealt } of connectedAbility ? onHits : []) {
          const left = Math.max(0, health - mitigate(applyMultipliers(addDamage(dealt, extra), runtime, timestamp), attacker, defender, runtime, timestamp).total);
          const hit = executeEffectEvent(attackerPrograms, runtime, eventContext("on-hit", timestamp, action, source, true, attacker, defender, left, scenario, { ...sharedEventValues, criticalMultiplier, onHitStrength: strength }));
          extra = addDamage(extra, hit.damage);
          triggers.push(...hit.nodes);
        }
        pre = addDamage(pre, extra);
        const [copiedKind, copiedId] = String(action.parameters.copied ?? "none").split(":");
        const copiedSpell = copiedKind === "summoner" ? summonerIndex.get(Number(copiedId)) : undefined;
        const item = copiedKind === "item" ? itemIndex.get(Number(copiedId)) : undefined;
        if (copiedSpell) {
          const copy = castSummonerSpell(copiedSpell, "attacker", action, sharedEventValues);
          pre = addDamage(pre, copy.damage);
          triggers.push(...copy.nodes);
          formula += `; ${copiedSpell.name}: ${copiedSpell.coverageNote}`;
        } else if (item) {
          const { option, first, use, later } = copiedItem(item, source);
          const using = { ...action, parameters: { ...action.parameters, ...(option ? { [option]: true } : {}) } };
          for (const [event, programs] of [["scenario-start", first], ["action-start", use]] as const) {
            const copy = executeEffectEvent(programs, runtime, eventContext(event, timestamp, using, undefined, true, attacker, defender, health, scenario, sharedEventValues));
            pre = addDamage(pre, copy.damage);
            triggers.push(...copy.nodes);
          }
          for (const program of later) if (!attackerPrograms.some(({ id }) => id === program.id)) attackerPrograms.push(program);
          formula += `; ${item.name} is used`;
        }
      }
    }

    const connected = connectedAttack || connectedAbility;
    const before = executeEffectEvent(attackerPrograms, runtime, eventContext("before-damage", timestamp, action, source, connected, attacker, defender, health, scenario, sharedEventValues));
    pre = addDamage(pre, before.damage);
    triggers.push(...before.nodes);
    const incomingType = singleDamageType(pre);
    const defenderBefore = executeEffectEvent(defenderPrograms, runtime, defenderEventContext("before-damage", timestamp, action, source, connected, defender, attacker, scenario, { ...sharedEventValues, ...attackValues }, incomingType, health));
    triggers.push(...defenderBefore.nodes);
    attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", timestamp);
    defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", timestamp), runtime, "defender", timestamp);
    runtime.targetHealth = { current: health, max: defender.maxHealth, bonus: defender.bonusHealth ?? 0 };
    // Some effects change or block damage from one source only, so the action itself and every effect are followed separately.
    const effects = damageLeaves(triggers);
    const own = minus(pre, total(effects));
    const slot: DamageSource = action.kind === "ability" && source ? sourceKey(source) as DamageSource : "attack";
    const basic = action.kind === "ability" ? attackerChampion.spells.find((spell) => spell.key === slot)?.basicDamage : undefined;
    const ownSource: DamageOrigin = basic && (basic === true || basic.values.includes(String(action.parameters[basic.parameter] ?? ""))) ? `basic ${slot}` : slot;
    if (attackValues.criticalDamageShare) runtime.critical = { from: ownSource, share: attackValues.criticalDamageShare };
    // A cast that the target blocks leaves nothing behind. Anything else lands in its own time.
    if (ticks.length && source && (lands || mitigate(ticks[0].amount(health), attacker, defender, runtime, timestamp, ownSource).total > 0)) {
      const name = definition?.label ?? action.key;
      const cast = { action, sourceId: source, values: sharedEventValues };
      runtime.scheduledPackets.push(...ticks.map((tick, index) => ({
        id: `${action.id}:tick:${index + 1}`, executeAt: timestamp + tick.at, raw: emptyDamage(), source: "champion" as const, from: ownSource, note: formula, ...(shownRank ? { rank: shownRank } : {}), ...(ticks.length > 1 ? { overTime: true } : {}),
        label: ticks.length > 1 ? `${name} ${index + 1}/${ticks.length}` : tick.label ? `${name}: ${tick.label}` : name,
        tick: { ...cast, number: index + 1, first: index === 0 && own.total <= 0.0001, amount: tick.amount, onHits: tick.onHits, ...(index === 0 && lands ? { lands } : {}) },
      })));
    }
    const ownParts = own.total <= 0.0001 ? [] : ((runtime.flatReductions.size || [...runtime.blocks.values()].some((block) => block.firstHit)) && hits.length ? hits : [own]).map((damage): DamagePart => ({ damage, from: ownSource }));
    const dealt = [...ownParts, ...effects].map((part): DamagePart => ({ ...part, damage: applyMultipliers(part.damage, runtime, timestamp, part.from) }));
    pre = total(dealt);
    const resolvedTriggers = triggers.map((trigger) => resolveNodeMitigation(trigger, attacker, defender, runtime, timestamp));
    // Fixed reductions count per hit.
    const blocked = afterBlocks(dealt.map((part): DamagePart => ({ ...part, damage: mitigate(applyRuntimeFlatReduction(part.damage, runtime, "defender"), attacker, defender, runtime, timestamp, part.from) })), runtime, timestamp);
    const post = deferDamage(total(blocked.parts), timestamp, action.id);
    const { absorbed, healthDamage, overkill, nodes: damageNodes } = takeDamage(post, timestamp, attacker, defender, action.id);
    resolvedTriggers.push(...blocked.nodes, ...damageNodes);
    Object.assign(sharedEventValues, attackValues, dealtValues(blocked.parts, [...ownParts, ...effects], hits, health / Math.max(1, defender.maxHealth)));

    const after = executeEffectEvent(attackerPrograms, runtime, eventContext("after-damage", timestamp, action, source, connected, attacker, defender, health, scenario, sharedEventValues));
    const defenderAfter = executeEffectEvent(defenderPrograms, runtime, defenderEventContext("after-damage", timestamp, action, source, connected, defender, attacker, scenario, sharedEventValues, incomingType, health));
    const complete = executeEffectEvent(attackerPrograms, runtime, eventContext("action-complete", timestamp, action, source, connected, attacker, defender, health, scenario, sharedEventValues));
    resolvedTriggers.push(...after.nodes, ...defenderAfter.nodes, ...complete.nodes);
    if (health <= 0 && healthDamage > 0) {
      const death = executeEffectEvent(attackerPrograms, runtime, eventContext("target-death", timestamp, action, source, connected, attacker, defender, health, scenario, sharedEventValues));
      resolvedTriggers.push(...death.nodes);
    }

    if (action.kind === "attack") startAttackTimer();
    steps.push({
      id: action.id,
      ...(action.causedBy ? { causedBy: action.causedBy } : {}),
      timestamp,
      label: action.caster === "defender" ? `Target's ${action.label ?? action.key}` : action.label ?? definition?.label ?? (action.kind === "wait" ? "Wait" : action.key),
      preMitigation: pre,
      postMitigation: post,
      shieldAbsorbed: absorbed,
      healthDamage,
      targetHealth: health,
      overkill,
      triggers: resolvedTriggers,
      warnings: stepWarnings,
      ...(waited > 0 ? { waited, waitedFor } : {}),
      ...(unlearned ? { unlearned } : {}),
      ...(shownRank ? { rank: shownRank } : {}),
      formula,
    });
    // Damage that this step sets off at once.
    resolveScheduledPackets(timestamp);
  }

  while (scenario.settings.resolvePendingDamage && !finished() && runtime.scheduledPackets.length) resolveScheduledPackets(Math.max(...runtime.scheduledPackets.map((scheduled) => scheduled.executeAt)), false);

  const totals = steps.reduce((total, step) => ({
    preMitigation: addDamage(total.preMitigation, step.preMitigation),
    postMitigation: addDamage(total.postMitigation, step.postMitigation),
    shieldAbsorbed: total.shieldAbsorbed + step.shieldAbsorbed,
    healthDamage: total.healthDamage + step.healthDamage,
  }), { preMitigation: emptyDamage(), postMitigation: emptyDamage(), shieldAbsorbed: 0, healthDamage: 0 });

  const outdated = [
    ...[attackerChampion, defenderChampion].flatMap((champion) => [champion.passive, ...champion.spells]
      .filter((source) => source?.review?.status?.state === "needs-review").map((source) => `${champion.name} ${source?.key} - ${source?.name}`)),
    ...[...attackerItems, ...defenderItems, ...attackerRunes, ...defenderRunes].filter((entry) => entry.reviewStatus?.state === "needs-review").map((entry) => entry.name),
  ];
  if (outdated.length) warnings.push(`Changed since last review, so results may be out of date: ${[...new Set(outdated)].join(", ")}.`);
  const incompleteRunes = [...attackerRunes, ...defenderRunes].filter((rune) => rune.classification === "unsupported" || rune.classification === "partial");
  if (incompleteRunes.length) warnings.push(`Runes that are not fully included yet: ${[...new Set(incompleteRunes.map((rune) => rune.name))].join(", ")}.`);
  const incompleteItems = [...attackerItems, ...defenderItems].filter((item) => item.classification === "unsupported" || item.classification === "partial");
  if (incompleteItems.length) warnings.push(`Items that are not fully included yet: ${[...new Set(incompleteItems.map((item) => item.name))].join(", ")}. Their stats do count.`);
  return {
    steps,
    totals,
    attackerStats: applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", 0),
    defenderStats: applyRuntimeStatModifiers(baseDefender, runtime, "defender", 0),
    openingStats,
    lethalStepId,
    warnings,
  };
}
