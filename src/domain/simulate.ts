import {
  addDamage,
  damageVector,
  emptyDamage,
  type AbilityDamageDefinition,
  type ActionDefinition,
  type ActionParameterDefinition,
  type ChampionDefinition,
  type DamageCondition,
  type DamageType,
  type DamageVector,
  type EffectEvent,
  type ItemDefinition,
  type ResolvedStats,
  type RuneDefinition,
  type ScenarioV2,
  type SimulationResult,
  type SpellDefinition,
  type StepTrigger,
} from "./model";
import { evaluateFormula, type FormulaContext } from "./formula";
import {
  absorbRuntimeShield,
  applyRuntimeResistanceModifiers,
  applyRuntimeStatModifiers,
  createEffectRuntimeState,
  executeEffectEvent,
  expireRuntimeState,
  applyRuntimeDamageModifiers,
  applyRuntimeDamageTaken,
  applyRuntimeFlatReduction,
  type EffectEventContext,
  type EffectRuntimeState,
} from "./effect-runtime";
import { describeFormula } from "./describe-formula";
import { formulaStats } from "./formula-stats";
import { mitigateDamage } from "./mitigation";
import { validateScenario } from "./scenario";
import { resolveStats } from "./stats";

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

/** Adds up every part of an ability that the chosen options switch on. */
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
  const active = damage.parts.filter((part) => !part.when?.some((condition) => !matchesCondition(condition, parameters, definitions))
    && !(part.belowHealth !== undefined && healthShare >= part.belowHealth) && !(part.aboveHealth !== undefined && healthShare < part.aboveHealth))
    .map((part) => {
      const own = { ...context, inputs, ...(part.rankOf ? { spellRank: Math.max(1, (ranks[part.rankOf] ?? 0) + (part.freeRanks ?? 0)) } : {}) };
      return { part, own, hits: part.hits ? Math.max(0, Math.floor(evaluateFormula(part.hits, own) + 1e-6)) : 1 };
    });
  const canCrit = active.reduce((count, { part, hits }) => count + (part.crit ? hits : 0), 0);
  const critShare = critChance ?? Math.min(1, Math.max(0, Number(inputs.criticalHits ?? 0)) / Math.max(1, canCrit));
  for (const { part, own, hits } of active) {
    const normal = evaluateFormula(part.formula, own);
    const amount = (part.crit ? normal + (evaluateFormula(part.crit, own) - normal) * critShare : normal) * hits;
    if (!hits || !Number.isFinite(amount)) continue;
    if (part.onHit) {
      const strength = evaluateFormula(part.onHit, own);
      for (let hit = 1; hit <= hits; hit += 1) onHits.push({ strength, dealt: addDamage(total, packet(part.damageType, amount * hit / hits)) });
    }
    total = addDamage(total, packet(part.damageType, amount));
    for (let hit = 0; hit < hits; hit += 1) instances.push(packet(part.damageType, amount / hits));
    terms.push(`${part.label ? `${part.label}: ` : ""}${describeFormula(part.formula)} ${part.damageType}${hits > 1 ? ` x ${hits}` : ""}`);
  }
  return { damage: total, instances, onHits, formula: terms.join("; ") || "No damage with the chosen options." };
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
      conditions: Object.fromEntries(Object.entries({ ...inputs, ...parameters }).map(([key, value]) => [key, Boolean(value)])),
    };
    if (spell.damage) return combinedAbilityDamage(spell.damage, context, parameters, spell.actionParameters ?? [], defender.maxHealth > 0 ? targetCurrentHealth / defender.maxHealth : 0, critChance, ranks);
    const amount = evaluateFormula(primaryCalculation!.formula, context);
    if (Number.isFinite(amount)) return { damage: packet(spell.damageType, amount * hitCount), instances: Array.from({ length: hitCount }, () => packet(spell.damageType, amount)), onHits: [], formula: `${describeFormula(primaryCalculation!.formula)}${hitCount > 1 ? ` x ${hitCount} hits` : ""}` };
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
  return { damage: packet(spell.damageType, amount * hitCount), instances: Array.from({ length: hitCount }, () => packet(spell.damageType, amount)), onHits: [], formula: `${hitCount > 1 ? `${hitCount} x (` : ""}${terms.join(" + ")}${hitCount > 1 ? ")" : ""}` };
}

function programsFor(champion: ChampionDefinition, items: ItemDefinition[], runes: RuneDefinition[]) {
  return [
    ...champion.effectPrograms,
    ...items.flatMap((item) => item.effectPrograms ?? []),
    ...runes.flatMap((rune) => rune.effectPrograms ?? []),
  ];
}

function sourceKey(sourceId: string) {
  return sourceId.split(":").at(-1) ?? sourceId;
}

function actionDefinition(champion: ChampionDefinition, actionId: string, key: string, kind: "attack" | "ability") {
  return champion.actions.find((entry) => entry.id === actionId)
    ?? champion.actions.find((entry) => entry.kind === kind && entry.key === key);
}

function cooldownValues(champion: ChampionDefinition, ranks: Record<string, number>) {
  return Object.fromEntries(champion.spells.flatMap((spell) => {
    const seconds = rankValue(spell.cooldown, Math.max(1, ranks[spell.key] ?? 1));
    return [[`cooldown:${spell.key}`, seconds], [`base-cooldown:${spell.key}`, seconds]];
  }));
}

function applyMultipliers(damage: DamageVector, state: EffectRuntimeState, timestamp: number) {
  return applyRuntimeDamageModifiers(damage, state, "attacker", timestamp);
}

function mitigate(damage: DamageVector, attacker: ResolvedStats, defender: ResolvedStats, state: EffectRuntimeState, timestamp: number) {
  return applyRuntimeDamageTaken(mitigateDamage(damage, attacker, defender), state, "defender", timestamp);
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
  const preMitigation = applyMultipliers(node.preMitigation, state, timestamp);
  return { ...node, preMitigation, postMitigation: mitigate(applyRuntimeFlatReduction(preMitigation, state, "defender"), attacker, defender, state, timestamp) };
}

const damageLeaves = (nodes: StepTrigger[]): DamageVector[] => nodes.flatMap((node) => node.children?.length ? damageLeaves(node.children) : node.kind === "damage" ? [node.preMitigation] : []);
const minus = (left: DamageVector, right: DamageVector) => damageVector(Math.max(0, left.physical - right.physical), Math.max(0, left.magic - right.magic), Math.max(0, left.true - right.true));

/** Fixed reductions count per hit, so the step is split into its listed effects and the hits of the action itself. */
function afterFlatReductions(pre: DamageVector, effects: StepTrigger[], hits: DamageVector[], state: EffectRuntimeState, timestamp: number) {
  if (!state.flatReductions.size) return pre;
  const leaves = damageLeaves(effects);
  const own = minus(pre, leaves.reduce(addDamage, emptyDamage()));
  const scaled = hits.length ? hits.map((hit) => applyMultipliers(hit, state, timestamp)) : [own];
  const removed = [...leaves, ...(own.total > 0.0001 ? scaled : [])].reduce((total, hit) => addDamage(total, minus(hit, applyRuntimeFlatReduction(hit, state, "defender"))), emptyDamage());
  return minus(pre, removed);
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

function singleDamageType(damage: DamageVector): DamageType | undefined {
  const types = (["physical", "magic", "true"] as const).filter((type) => damage[type] > 0);
  return types.length === 1 ? types[0] : undefined;
}

export function simulate(
  scenario: ScenarioV2,
  championIndex: Map<number, ChampionDefinition>,
  itemIndex: Map<number, ItemDefinition>,
  runeIndex: Map<number, RuneDefinition>,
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

  /** Takes damage off the target, then checks kill thresholds and a second health bar. */
  const takeDamage = (post: DamageVector, at: number, attacker: ResolvedStats, defender: ResolvedStats, id: string) => {
    const absorbed = absorbRuntimeShield(runtime, "defender", post);
    let healthDamage = Math.max(0, post.total - absorbed);
    const healthBefore = health;
    health = Math.max(0, health - healthDamage);
    let overkill = Math.max(0, healthDamage - healthBefore);
    const nodes: StepTrigger[] = [];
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
    return { absorbed, healthDamage, overkill, nodes };
  };

  const resolveScheduledPackets = (until: number) => {
    const due = runtime.scheduledPackets.filter((scheduled) => scheduled.executeAt <= until).sort((left, right) => left.executeAt - right.executeAt);
    runtime.scheduledPackets = runtime.scheduledPackets.filter((scheduled) => scheduled.executeAt > until);
    for (const scheduled of due) {
      const attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", scheduled.executeAt);
      const defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", scheduled.executeAt), runtime, "defender", scheduled.executeAt);
      const pre = applyMultipliers(scheduled.raw, runtime, scheduled.executeAt);
      const post = mitigate(applyRuntimeFlatReduction(pre, runtime, "defender"), attacker, defender, runtime, scheduled.executeAt);
      const { absorbed, healthDamage, overkill, nodes } = takeDamage(post, scheduled.executeAt, attacker, defender, scheduled.id);
      steps.push({
        id: scheduled.id,
        timestamp: scheduled.executeAt,
        label: scheduled.label,
        preMitigation: pre,
        postMitigation: post,
        shieldAbsorbed: absorbed,
        healthDamage,
        targetHealth: health,
        overkill,
        triggers: [{ source: scheduled.source, label: scheduled.label, kind: "damage", preMitigation: pre, postMitigation: post, note: scheduled.note }, ...nodes],
        warnings: [],
        formula: scheduled.note,
      });
    }
  };

  for (const action of scenario.combo) {
    if (!action.enabled) continue;
    if (lethalStepId && !scenario.settings.continueAfterLethal) break;
    timestamp += Math.max(0, action.delay);
    resolveScheduledPackets(timestamp);
    if (lethalStepId && !scenario.settings.continueAfterLethal) break;
    const expired = expireRuntimeState(runtime, timestamp);
    const triggers: StepTrigger[] = [...expired];
    const stepWarnings: string[] = [];
    let attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", timestamp);
    let defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", timestamp), runtime, "defender", timestamp);
    let pre = emptyDamage();
    let formula = "No damage";
    let connectedAttack = false;
    let connectedAbility = false;
    let source: string | undefined;
    let definition: ActionDefinition | undefined;
    let criticalMultiplier = 1;
    let hits: DamageVector[] = [];
    let onHits: Array<{ strength: number; dealt: DamageVector }> = [];
    const sharedEventValues: Record<string, boolean | number | string> = {
      ...cooldownValues(attackerChampion, scenario.attacker.abilityRanks),
      hitCount: Math.max(1, Number(action.parameters.hitCount ?? 1)),
      ranged: attackerChampion.stats.attackRange > 300,
      conquerorStacks: attackerChampion.stats.attackRange > 300 ? 1 : 2,
      elapsed: Math.max(0, action.delay),
    };

    if (action.delay > 0) {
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
    const actionStart = executeEffectEvent(attackerPrograms, runtime, eventContext("action-start", timestamp, action, undefined, action.outcome !== "miss", attacker, defender, health, scenario, sharedEventValues));
    const defenderActionStart = executeEffectEvent(defenderPrograms, runtime, defenderEventContext("action-start", timestamp, action, undefined, action.outcome !== "miss", defender, attacker, scenario, sharedEventValues));
    pre = addDamage(pre, actionStart.damage);
    triggers.push(...actionStart.nodes, ...defenderActionStart.nodes);
    attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", timestamp);
    defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", timestamp), runtime, "defender", timestamp);

    if (action.kind === "wait") {
      formula = `Advanced combat state by ${action.delay.toFixed(2)} seconds.`;
    } else if (action.kind === "attack") {
      definition = actionDefinition(attackerChampion, action.actionId, action.key, "attack");
      source = definition?.sourceId;
      if (action.outcome === "miss") {
        formula = "The basic attack was explicitly selected to miss.";
      } else {
        connectedAttack = true;
        let attackDamage = attacker.attackDamage;
        if (scenario.randomnessMode === "expected") {
          criticalMultiplier = 1 + Math.max(0, Math.min(100, attacker.critChance)) / 100 * (attacker.critDamage / 100 - 1);
          attackDamage *= criticalMultiplier;
          formula = `Total AD weighted by ${attacker.critChance.toFixed(1)}% critical chance.`;
        } else if (action.outcome === "crit") {
          criticalMultiplier = attacker.critDamage / 100;
          attackDamage *= criticalMultiplier;
          formula = `Total AD x ${attacker.critDamage.toFixed(0)}% selected critical strike.`;
        } else {
          formula = "One basic attack using current total AD.";
        }
        const earlier = pre;
        pre = addDamage(earlier, packet("physical", attackDamage));
        const critShare = scenario.randomnessMode === "expected" ? Math.max(0, Math.min(100, attacker.critChance)) / 100 : action.outcome === "crit" ? 1 : 0;
        let onHitRepeats = 0;
        const land = (event: "basic-attack-hit" | "on-hit") => {
          const effects = executeEffectEvent(attackerPrograms, runtime, eventContext(event, timestamp, action, source, true, attacker, defender, health, scenario, { ...sharedEventValues, criticalMultiplier, critShare }));
          if (effects.replacedAttack) {
            pre = addDamage(earlier, effects.replacedAttack);
            formula = "The attack is replaced by a champion effect, listed below.";
          }
          pre = addDamage(pre, effects.damage);
          triggers.push(...effects.nodes);
          return effects.onHitRepeats;
        };
        onHitRepeats += land("basic-attack-hit");
        land("on-hit");
        for (let strike = 0; strike < onHitRepeats; strike += 1) land("on-hit");
      }
    } else if (action.kind === "ability") {
      definition = actionDefinition(attackerChampion, action.actionId, action.key, "ability");
      source = definition?.sourceId;
      const key = source ? sourceKey(source) : action.key === "Q2" ? "Q" : action.key;
      const spell = attackerChampion.spells.find((candidate) => candidate.key === key);
      const rank = Math.max(1, scenario.attacker.abilityRanks[key] ?? 1);
      if (!definition || !spell) {
        formula = "Ability definition unavailable.";
        stepWarnings.push(`${action.key} is not present in this champion snapshot.`);
      } else if (spell.castable === false) {
        formula = `${spell.name} is passive and cannot be cast.`;
      } else {
        source = definition.sourceId;
        const cooldown = rankValue(spell.cooldown, rank);
        const readyAt = runtime.cooldownReadyAt[source] ?? 0;
        const continuesCast = spell.damage?.recasts?.some((condition) => matchesCondition(condition, action.parameters, spell.actionParameters ?? [])) ?? false;
        if (!continuesCast && timestamp < readyAt) stepWarnings.push(`${spell.name} was used ${(readyAt - timestamp).toFixed(2)} seconds before its modeled cooldown ended. Sandbox execution continued.`);
        if (!continuesCast && definition.cooldownPolicy !== "consume-or-expire") runtime.cooldownReadyAt[source] = timestamp + cooldown;
        const cast = executeEffectEvent(attackerPrograms, runtime, eventContext("cast", timestamp, action, source, action.outcome !== "miss", attacker, defender, health, scenario, sharedEventValues));
        pre = addDamage(pre, cast.damage);
        triggers.push(...cast.nodes);
        attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", timestamp);
        defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", timestamp), runtime, "defender", timestamp);
        const armsState = attackerPrograms.some((entry) => entry.sourceId === source && entry.template === "arm-next-hit");
        if (action.outcome === "miss") {
          formula = `${spell.name} was explicitly selected to miss.`;
        } else if (armsState || !spell.damageType) {
          formula = armsState ? `${spell.name} armed a timed effect and dealt no immediate damage.` : `${spell.name} does not create an immediate damage packet.`;
          if (spell.classification === "unsupported" || spell.classification === "partial") stepWarnings.push(spell.coverageNote);
        } else if (spell.classification === "unsupported") {
          formula = `${spell.name} has an unsupported damage structure.`;
          stepWarnings.push(spell.coverageNote);
        } else {
          const critChance = scenario.randomnessMode === "expected" ? Math.max(0, Math.min(100, attacker.critChance)) / 100 : null;
          const direct = genericAbilityDamage(spell, rank, attacker, defender, health, scenario.attacker.level, Math.max(1, Number(action.parameters.hitCount ?? 1)), scenario.attacker.inputs, action.parameters, critChance, scenario.attacker.abilityRanks);
          onHits = direct.onHits;
          pre = addDamage(pre, direct.damage);
          hits = [...direct.instances];
          formula = direct.formula;
          for (let repeat = 0; repeat < cast.castRepeats; repeat += 1) {
            const left = Math.max(0, health - mitigate(applyMultipliers(direct.damage, runtime, timestamp), attacker, defender, runtime, timestamp).total);
            const again = genericAbilityDamage(spell, rank, attacker, defender, left, scenario.attacker.level, Math.max(1, Number(action.parameters.hitCount ?? 1)), scenario.attacker.inputs, action.parameters, critChance, scenario.attacker.abilityRanks);
            pre = addDamage(pre, again.damage);
            hits.push(...again.instances);
            formula += `; cast again: ${again.formula}`;
          }
          connectedAbility = direct.damage.total > 0;
          if (spell.classification !== "modeled") stepWarnings.push(spell.coverageNote);
        }
        const hitEvents: EffectEvent[] = connectedAbility
          ? spell.appliesOnHit ? ["ability-hit", "on-hit"] : ["ability-hit"]
          : spell.appliesCrowdControl && action.outcome !== "miss" ? ["crowd-control-hit"] : [];
        for (const event of hitEvents) {
          const land = (landed: EffectEvent) => {
            const hit = executeEffectEvent(attackerPrograms, runtime, eventContext(landed, timestamp, action, source, true, attacker, defender, health, scenario, { ...sharedEventValues, criticalMultiplier }));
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
      }
    }

    const connected = connectedAttack || connectedAbility;
    const before = executeEffectEvent(attackerPrograms, runtime, eventContext("before-damage", timestamp, action, source, connected, attacker, defender, health, scenario, sharedEventValues));
    pre = addDamage(pre, before.damage);
    triggers.push(...before.nodes);
    const incomingType = singleDamageType(pre);
    const defenderBefore = executeEffectEvent(defenderPrograms, runtime, defenderEventContext("before-damage", timestamp, action, source, connected, defender, attacker, scenario, sharedEventValues, incomingType, health));
    triggers.push(...defenderBefore.nodes);
    attacker = applyRuntimeStatModifiers(baseAttacker, runtime, "attacker", timestamp);
    defender = applyRuntimeResistanceModifiers(applyRuntimeStatModifiers(baseDefender, runtime, "defender", timestamp), runtime, "defender", timestamp);
    pre = applyMultipliers(pre, runtime, timestamp);
    const resolvedTriggers = triggers.map((trigger) => resolveNodeMitigation(trigger, attacker, defender, runtime, timestamp));
    const post = mitigate(afterFlatReductions(pre, resolvedTriggers, hits, runtime, timestamp), attacker, defender, runtime, timestamp);
    const { absorbed, healthDamage, overkill, nodes: damageNodes } = takeDamage(post, timestamp, attacker, defender, action.id);
    resolvedTriggers.push(...damageNodes);

    const after = executeEffectEvent(attackerPrograms, runtime, eventContext("after-damage", timestamp, action, source, connected, attacker, defender, health, scenario, sharedEventValues));
    const defenderAfter = executeEffectEvent(defenderPrograms, runtime, defenderEventContext("after-damage", timestamp, action, source, connected, defender, attacker, scenario, sharedEventValues, incomingType, health));
    const complete = executeEffectEvent(attackerPrograms, runtime, eventContext("action-complete", timestamp, action, source, connected, attacker, defender, health, scenario, sharedEventValues));
    resolvedTriggers.push(...after.nodes, ...defenderAfter.nodes, ...complete.nodes);
    if (health <= 0 && healthDamage > 0) {
      const death = executeEffectEvent(attackerPrograms, runtime, eventContext("target-death", timestamp, action, source, connected, attacker, defender, health, scenario, sharedEventValues));
      resolvedTriggers.push(...death.nodes);
    }

    steps.push({
      id: action.id,
      timestamp,
      label: action.label ?? definition?.label ?? (action.kind === "wait" ? "Wait" : action.key),
      preMitigation: pre,
      postMitigation: post,
      shieldAbsorbed: absorbed,
      healthDamage,
      targetHealth: health,
      overkill,
      triggers: resolvedTriggers,
      warnings: stepWarnings,
      formula,
    });
  }

  if (scenario.settings.resolvePendingDamage && runtime.scheduledPackets.length) resolveScheduledPackets(Math.max(...runtime.scheduledPackets.map((scheduled) => scheduled.executeAt)));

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
  if (incompleteRunes.length) warnings.push(`Partially modeled or unsupported rune effects: ${[...new Set(incompleteRunes.map((rune) => rune.name))].join(", ")}.`);
  const incompleteItems = [...attackerItems, ...defenderItems].filter((item) => item.classification === "unsupported" || item.classification === "partial");
  if (incompleteItems.length) warnings.push(`Partially modeled or unsupported item effects: ${[...new Set(incompleteItems.map((item) => item.name))].join(", ")}. Their structured stats are still applied.`);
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
