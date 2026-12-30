import { evaluateFormula, type FormulaContext, type FormulaNode } from "./formula";
import {
  addDamage,
  damageVector,
  emptyDamage,
  type ComboAction,
  type DamageType,
  type DamageVector,
  type EffectCondition,
  type EffectEvent,
  type EffectOperation,
  type EffectProgramDefinition,
  type ResolvedStats,
  type RuntimeStat,
  type StateScope,
  type StepTrigger,
} from "./model";
import { formulaStats } from "./formula-stats";
import { prefersAbilityPower } from "./stats";

export type RuntimeSide = "attacker" | "defender";

type RuntimeStateValue = {
  key: string;
  scope: StateScope;
  side: RuntimeSide;
  sourceId: string;
  value: number;
  expiresAt: number | null;
  label: string;
};

type RuntimeStatModifier = {
  key: string;
  side: RuntimeSide;
  sourceId: string;
  stat: RuntimeStat;
  mode: "flat" | "percent";
  formula: FormulaNode;
  rank: number;
  level: number;
  expiresAt: number | null;
  activeWhileState?: string;
  activeWhileShield?: string;
  fromBase?: boolean;
  inputs: Record<string, boolean | number | string>;
  label: string;
};

type RuntimeAmplifier = {
  key: string;
  side: RuntimeSide;
  damageType?: DamageType;
  applies: "dealt" | "taken";
  as?: DamageType;
  amount: number;
  expiresAt: number | null;
  label: string;
};

type RuntimeResistanceModifier = {
  key: string;
  side: RuntimeSide;
  stat: "armor" | "magicResist";
  mode: "flat-reduction" | "percent-reduction";
  amount: number;
  expiresAt: number | null;
  label: string;
};

export type ScheduledRuntimePacket = {
  id: string;
  replaceKey?: string;
  executeAt: number;
  label: string;
  raw: DamageVector;
  source: StepTrigger["source"];
  note: string;
};

export type EffectRuntimeState = {
  values: Map<string, RuntimeStateValue>;
  statModifiers: Map<string, RuntimeStatModifier>;
  amplifiers: Map<string, RuntimeAmplifier>;
  resistanceModifiers: Map<string, RuntimeResistanceModifier>;
  cooldownReadyAt: Record<string, number>;
  scheduledPackets: ScheduledRuntimePacket[];
  executes: Map<string, { side: RuntimeSide; label: string; amount: number; damageType?: DamageType; countShields: boolean; expiresAt: number; source: StepTrigger["source"] }>;
  flatReductions: Map<string, { side: RuntimeSide; amount: number; maximumShare: number; damageType?: DamageType; expiresAt: number | null }>;
  secondHealth: Partial<Record<RuntimeSide, { label: string; amount: number }>>;
  shields: Record<RuntimeSide, number>;
  /** Shields for one damage type are kept here only, because the totals above absorb everything. */
  shieldEntries: Map<string, { side: RuntimeSide; amount: number; damageType?: DamageType; expiresAt: number; label: string; source: StepTrigger["source"] }>;
};

export type EffectEventContext = {
  event: EffectEvent;
  timestamp: number;
  side: RuntimeSide;
  action?: ComboAction;
  sourceId?: string;
  hit: boolean;
  damageType?: DamageType;
  attacker: ResolvedStats;
  defender: ResolvedStats;
  targetCurrentHealth: number;
  targetId: number | string;
  ranks: Record<string, number>;
  level: number;
  inputs: Record<string, boolean | number | string>;
  /** Health left on the owning side, when it changes during the combo. */
  ownHealthShare?: number;
  eventValues?: Record<string, boolean | number | string>;
};

export type EffectExecution = {
  damage: DamageVector;
  /** What the current attack deals instead of its plain damage. */
  replacedAttack?: DamageVector;
  /** Extra strikes that apply on-hit effects again. */
  onHitRepeats: number;
  /** Extra times the current ability lands. */
  castRepeats: number;
  nodes: StepTrigger[];
};

export function createEffectRuntimeState(startingAttackerShield = 0, startingDefenderShield = 0): EffectRuntimeState {
  return {
    values: new Map(),
    statModifiers: new Map(),
    amplifiers: new Map(),
    resistanceModifiers: new Map(),
    cooldownReadyAt: {},
    scheduledPackets: [],
    executes: new Map(),
    flatReductions: new Map(),
    secondHealth: {},
    shields: {
      attacker: Math.max(0, startingAttackerShield),
      defender: Math.max(0, startingDefenderShield),
    },
    shieldEntries: new Map(),
  };
}

export function absorbRuntimeShield(state: EffectRuntimeState, side: RuntimeSide, incoming: DamageVector) {
  let typed = 0;
  for (const type of ["physical", "magic", "true"] as const) {
    let left = Math.max(0, incoming[type]);
    for (const [key, entry] of state.shieldEntries) {
      if (entry.side !== side || entry.damageType !== type) continue;
      const consumed = Math.min(entry.amount, left);
      entry.amount -= consumed;
      left -= consumed;
      typed += consumed;
      if (entry.amount <= 0) state.shieldEntries.delete(key);
    }
  }
  const absorbed = Math.min(state.shields[side], Math.max(0, incoming.total - typed));
  state.shields[side] -= absorbed;
  let generatedShieldDamage = absorbed;
  const entries = [...state.shieldEntries.entries()]
    .filter(([, entry]) => entry.side === side && !entry.damageType)
    .sort((left, right) => left[1].expiresAt - right[1].expiresAt);
  for (const [key, entry] of entries) {
    if (generatedShieldDamage <= 0) break;
    const consumed = Math.min(entry.amount, generatedShieldDamage);
    entry.amount -= consumed;
    generatedShieldDamage -= consumed;
    if (entry.amount <= 0) state.shieldEntries.delete(key);
  }
  return typed + absorbed;
}

function packet(type: DamageType, amount: number) {
  if (type === "physical") return damageVector(amount, 0, 0);
  if (type === "magic") return damageVector(0, amount, 0);
  return damageVector(0, 0, amount);
}

function triggerSource(program: EffectProgramDefinition): StepTrigger["source"] {
  if (program.owner === "item") return "item";
  if (program.owner === "rune") return "rune";
  return program.sourceId.endsWith(":P") ? "passive" : "champion";
}

function scopedKey(program: EffectProgramDefinition, side: RuntimeSide, scope: StateScope, key: string, targetId: number | string = "target") {
  if (scope === "participant") return `${side}:participant:${key}`;
  if (scope === "target") return `${side === "attacker" ? "defender" : "attacker"}:target:${targetId}:${key}`;
  if (scope === "source") return `${side}:${program.sourceId}:${key}`;
  return `${side}:${program.sourceId}:target:${targetId}:${key}`;
}

function getStateValue(state: EffectRuntimeState, program: EffectProgramDefinition, context: EffectEventContext, key: string, scope: StateScope = "source-target") {
  return state.values.get(scopedKey(program, context.side, scope, key, context.targetId));
}

function rankFor(program: EffectProgramDefinition, context: EffectEventContext) {
  if (!program.rankSource || program.rankSource === "P") return 1;
  return Math.max(1, (context.ranks[program.rankSource] ?? (program.freeRanks ? 0 : 1)) + (program.freeRanks ?? 0));
}

/** The target's resistance before this side's flat reductions, so a growing reduction is not taken from its own result. */
function unreducedResistance(target: ResolvedStats, state: EffectRuntimeState, side: RuntimeSide, stat: "armor" | "magicResist") {
  return [...state.resistanceModifiers.values()]
    .filter((entry) => entry.side !== side && entry.stat === stat && entry.mode === "flat-reduction")
    .reduce((total, entry) => total + entry.amount, target[stat]);
}

function formulaContext(
  state: EffectRuntimeState,
  program: EffectProgramDefinition,
  context: EffectEventContext,
  stats = context.attacker,
): FormulaContext {
  const values: Record<string, number> = {};
  for (const entry of state.values.values()) {
    if (entry.side === context.side && (entry.sourceId === program.sourceId || entry.scope === "participant")) values[entry.key] = entry.value;
  }
  return {
    spellRank: rankFor(program, context),
    championLevel: context.level,
    effects: {},
    named: {},
    stats: formulaStats(stats),
    targetStats: {
      currentHealth: context.targetCurrentHealth,
      maxHealth: context.defender.maxHealth,
      bonusHealth: context.defender.bonusHealth ?? 0,
      missingHealth: Math.max(0, context.defender.maxHealth - context.targetCurrentHealth),
      missingHealthShare: context.defender.maxHealth > 0 ? Math.max(0, 1 - context.targetCurrentHealth / context.defender.maxHealth) : 0,
      armor: unreducedResistance(context.defender, state, context.side, "armor"),
      magicResist: unreducedResistance(context.defender, state, context.side, "magicResist"),
    },
    counters: values,
    state: values,
    inputs: Object.fromEntries(Object.entries({ ...context.inputs, ...context.action?.parameters }).filter((entry): entry is [string, boolean | number | string] => entry[1] !== undefined)),
    event: context.eventValues,
    conditions: Object.fromEntries(Object.entries({ ...context.inputs, ...context.action?.parameters, ...context.eventValues })
      .map(([key, value]) => [key, Boolean(value)])),
  };
}

function evaluate(
  node: FormulaNode,
  state: EffectRuntimeState,
  program: EffectProgramDefinition,
  context: EffectEventContext,
  stats = context.attacker,
) {
  return evaluateFormula(node, formulaContext(state, program, context, stats));
}

function compare(actual: boolean | number | string | undefined, operator: "eq" | "neq" | "gte" | "lt", expected: boolean | number | string) {
  if (operator === "eq") return actual === expected;
  if (operator === "neq") return actual !== expected;
  if (typeof actual !== "number" || typeof expected !== "number") return false;
  return operator === "gte" ? actual >= expected : actual < expected;
}

function matchesCondition(condition: EffectCondition, state: EffectRuntimeState, program: EffectProgramDefinition, context: EffectEventContext) {
  if (condition.type === "action-kind") return context.action?.kind === condition.value;
  if (condition.type === "action-id") return context.action?.actionId === condition.value;
  if (condition.type === "source-id") return context.sourceId === condition.value;
  if (condition.type === "rank-at-least") return (context.ranks[condition.sourceId] ?? 0) >= condition.value;
  if (condition.type === "hit") return context.hit === condition.value;
  if (condition.type === "target-champion") return condition.value;
  if (condition.type === "target-health") return compare(context.targetCurrentHealth / Math.max(1, context.defender.maxHealth), condition.operator, condition.value);
  if (condition.type === "level") return compare(context.level, condition.operator, condition.value);
  if (condition.type === "own-health") return compare(context.ownHealthShare ?? context.attacker.currentHealth / Math.max(1, context.attacker.maxHealth), condition.operator, condition.value);
  if (condition.type === "damage-type") return context.damageType === condition.value;
  if (condition.type === "state-active") return Boolean(getStateValue(state, program, context, condition.key, condition.scope));
  if (condition.type === "state-inactive") return !getStateValue(state, program, context, condition.key, condition.scope);
  if (condition.type === "state-value") {
    return compare(getStateValue(state, program, context, condition.key, condition.scope)?.value, condition.operator, condition.value);
  }
  return compare(
    context.action?.parameters[condition.key] ?? context.inputs[condition.key],
    condition.operator,
    condition.value,
  );
}

function durationExpiry(duration: FormulaNode | undefined, state: EffectRuntimeState, program: EffectProgramDefinition, context: EffectEventContext) {
  if (!duration) return null;
  return context.timestamp + Math.max(0, evaluate(duration, state, program, context));
}

function stateNode(source: StepTrigger["source"], label: string, note: string): StepTrigger {
  return { source, label, note, kind: "state", preMitigation: emptyDamage(), postMitigation: emptyDamage() };
}

function resolveDamageType(operation: Extract<EffectOperation, { type: "damage" }>, stats: ResolvedStats): DamageType {
  if (operation.damageType !== "adaptive") return operation.damageType;
  const weights = operation.adaptive;
  const magic = weights
    ? prefersAbilityPower(stats.bonusAttackDamage * weights.attackDamage, stats.abilityPower * weights.abilityPower, weights.tie)
    : prefersAbilityPower(stats.bonusAttackDamage, stats.abilityPower, stats.adaptiveType);
  return magic ? "magic" : "physical";
}

/** Some abilities apply on-hit effects at a part of their strength. Only damage is reduced, stacks still count in full. */
const onHitStrength = (context: EffectEventContext) => context.event === "on-hit" ? Number(context.eventValues?.onHitStrength ?? 1) : 1;

function executeOperation(
  operation: EffectOperation,
  state: EffectRuntimeState,
  program: EffectProgramDefinition,
  context: EffectEventContext,
  nodes: StepTrigger[],
  execution: Pick<EffectExecution, "replacedAttack" | "onHitRepeats" | "castRepeats"> & { replacement?: StepTrigger },
) {
  const source = triggerSource(program);
  const scope = "scope" in operation ? operation.scope ?? "source-target" : "source-target";
  if (operation.type === "set-state" || operation.type === "increment-state") {
    const key = scopedKey(program, context.side, scope, operation.key, context.targetId);
    const existing = state.values.get(key);
    const previous = existing?.value ?? 0;
    const raw = operation.type === "set-state"
      ? evaluate(operation.value, state, program, context)
      : previous + evaluate(operation.amount, state, program, context);
    const maximum = operation.type === "increment-state" && operation.maximum
      ? evaluate(operation.maximum, state, program, context)
      : Number.POSITIVE_INFINITY;
    const value = Math.min(maximum, raw);
    state.values.set(key, {
      key: operation.key,
      scope,
      side: context.side,
      sourceId: program.sourceId,
      value,
      expiresAt: existing && operation.type === "increment-state" && operation.keepDuration
        ? existing.expiresAt
        : durationExpiry(operation.duration, state, program, context),
      label: operation.label,
    });
    nodes.push(stateNode(source, operation.label, `${operation.key} is now ${Number(value.toFixed(4))}.`));
    return emptyDamage();
  }
  if (operation.type === "consume-state") {
    const key = scopedKey(program, context.side, scope, operation.key, context.targetId);
    const consumed = state.values.get(key)?.value ?? 0;
    state.values.delete(key);
    nodes.push(stateNode(source, operation.label, `Consumed ${Number(consumed.toFixed(4))} from ${operation.key}.`));
    return emptyDamage();
  }
  if (operation.type === "decrement-state") {
    const key = scopedKey(program, context.side, scope, operation.key, context.targetId);
    const entry = state.values.get(key);
    if (!entry) return emptyDamage();
    const amount = Math.max(0, evaluate(operation.amount, state, program, context));
    const value = Math.max(0, entry.value - amount);
    if (value <= 0) state.values.delete(key);
    else {
      entry.value = value;
      if (operation.refreshDuration) entry.expiresAt = durationExpiry(operation.refreshDuration, state, program, context);
    }
    nodes.push(stateNode(source, operation.label, value <= 0
      ? `${operation.key} was fully consumed.`
      : `${operation.key} has ${Number(value.toFixed(4))} remaining.`));
    return emptyDamage();
  }
  if (operation.type === "extend-state") {
    const entry = getStateValue(state, program, context, operation.key, scope);
    if (!entry || entry.expiresAt === null) return emptyDamage();
    const change = evaluate(operation.duration, state, program, context);
    entry.expiresAt = Math.max(context.timestamp, entry.expiresAt + change);
    nodes.push(stateNode(source, operation.label, `${operation.key} duration was ${change < 0 ? "shortened" : "extended"}.`));
    return emptyDamage();
  }
  if (operation.type === "damage") {
    let amount = evaluate(operation.formula, state, program, context);
    if (operation.critical === "attack") amount *= Number(context.eventValues?.criticalMultiplier ?? 1);
    amount *= onHitStrength(context);
    const raw = packet(resolveDamageType(operation, context.attacker), Math.max(0, amount));
    nodes.push({ source, label: operation.label, kind: "damage", preMitigation: raw, postMitigation: emptyDamage(), note: operation.formulaLabel });
    return raw;
  }
  if (operation.type === "replace-attack") {
    const raw = operation.parts.reduce((total, part) => {
      const amount = Math.max(0, evaluate(part.formula, state, program, context));
      return addDamage(total, packet(part.damageType, part.critical === "attack" ? amount * Number(context.eventValues?.criticalMultiplier ?? 1) : amount));
    }, emptyDamage());
    // Only the last replacement counts, for example when an ability changes an attack that a passive already changed.
    if (execution.replacement) Object.assign(execution.replacement, { kind: "state", preMitigation: emptyDamage(), note: `Replaced by ${operation.label}.` });
    execution.replacedAttack = raw;
    execution.replacement = { source, label: operation.label, kind: "damage", preMitigation: raw, postMitigation: emptyDamage(), note: `Replaces the plain attack: ${operation.formulaLabel}` };
    nodes.push(execution.replacement);
    return emptyDamage();
  }
  if (operation.type === "repeat-on-hit") {
    execution.onHitRepeats += 1;
    nodes.push(stateNode(source, operation.label, "On-hit effects apply once more."));
    return emptyDamage();
  }
  if (operation.type === "destroy-shields") {
    const side = context.side === "attacker" ? "defender" : "attacker";
    const lost = state.shields[side] + [...state.shieldEntries.values()].filter((entry) => entry.side === side && entry.damageType).reduce((total, entry) => total + entry.amount, 0);
    state.shields[side] = 0;
    for (const [key, entry] of state.shieldEntries) if (entry.side === side) state.shieldEntries.delete(key);
    if (lost > 0) nodes.push(stateNode(source, operation.label, `Destroyed ${Number(lost.toFixed(2))} shield.`));
    return emptyDamage();
  }
  if (operation.type === "release-damage") {
    const key = scopedKey(program, context.side, "source-target", operation.key, context.targetId);
    const released = state.scheduledPackets.filter((scheduled) => scheduled.replaceKey === key);
    if (!released.length) return emptyDamage();
    state.scheduledPackets = state.scheduledPackets.filter((scheduled) => scheduled.replaceKey !== key);
    const raw = released.reduce((total, scheduled) => addDamage(total, scheduled.raw), emptyDamage());
    nodes.push({ source, label: operation.label, kind: "damage", preMitigation: raw, postMitigation: emptyDamage(), note: "What was left of the damage over time." });
    return raw;
  }
  if (operation.type === "repeat-cast") {
    execution.castRepeats += 1;
    nodes.push(stateNode(source, operation.label, "The ability is cast a second time."));
    return emptyDamage();
  }
  if (operation.type === "execute") {
    const amount = Math.max(0, evaluate(operation.formula, state, program, context));
    state.executes.set(`${context.side}:${program.sourceId}:${operation.key}`, {
      side: context.side, label: operation.label, amount, damageType: operation.damageType, countShields: operation.countShields ?? false, source,
      expiresAt: durationExpiry(operation.duration, state, program, context) ?? context.timestamp,
    });
    nodes.push(stateNode(source, operation.label, `Kills the target below ${Number(amount.toFixed(1))} health${operation.damageType ? `, less its reduction of ${operation.damageType} damage` : ""}.`));
    return emptyDamage();
  }
  if (operation.type === "flat-reduction") {
    const amount = Math.max(0, evaluate(operation.formula, state, program, context));
    state.flatReductions.set(`${context.side}:${program.sourceId}`, { side: context.side, amount, maximumShare: operation.maximumShare, damageType: operation.damageType, expiresAt: durationExpiry(operation.duration, state, program, context) });
    nodes.push(stateNode(source, operation.label, `Every ${operation.damageType ? `${operation.damageType} ` : ""}hit is reduced by ${Number(amount.toFixed(2))}.`));
    return emptyDamage();
  }
  if (operation.type === "second-health") {
    state.secondHealth[context.side] = { label: operation.label, amount: Math.max(1, evaluate(operation.formula, state, program, context)) };
    return emptyDamage();
  }
  if (operation.type === "shield") {
    const lockout = operation.lockoutKey ? getStateValue(state, program, context, operation.lockoutKey, "participant") : undefined;
    if (lockout) return emptyDamage();
    const amount = Math.max(0, evaluate(operation.formula, state, program, context));
    if (!operation.damageType) state.shields[context.side] += amount;
    const shieldKey = `${context.side}:${program.id}:${operation.label}`;
    const previousShield = state.shieldEntries.get(shieldKey);
    if (previousShield && !previousShield.damageType) state.shields[context.side] = Math.max(0, state.shields[context.side] - previousShield.amount);
    state.shieldEntries.set(shieldKey, {
      side: context.side,
      amount,
      damageType: operation.damageType,
      expiresAt: durationExpiry(operation.duration, state, program, context) ?? Number.POSITIVE_INFINITY,
      label: operation.label,
      source,
    });
    if (operation.lockoutKey && operation.lockoutDuration) {
      const key = scopedKey(program, context.side, "participant", operation.lockoutKey, context.targetId);
      state.values.set(key, {
        key: operation.lockoutKey,
        scope: "participant",
        side: context.side,
        sourceId: program.sourceId,
        value: 1,
        expiresAt: durationExpiry(operation.lockoutDuration, state, program, context),
        label: `${operation.label} Lockout`,
      });
    }
    nodes.push(stateNode(source, operation.label, `Granted a ${Number(amount.toFixed(2))} ${operation.damageType ? `${operation.damageType} damage ` : ""}shield ${operation.duration ? `for ${Number(evaluate(operation.duration, state, program, context).toFixed(2))} seconds` : "until it is broken"}.`));
    return emptyDamage();
  }
  if (operation.type === "stat-modifier") {
    const key = `${context.side}:${program.sourceId}:${operation.key}`;
    state.statModifiers.set(key, {
      key: operation.key,
      side: !operation.opponent ? context.side : context.side === "attacker" ? "defender" : "attacker",
      sourceId: program.sourceId,
      stat: operation.stat,
      mode: operation.mode,
      formula: operation.formula,
      rank: rankFor(program, context),
      level: context.level,
      expiresAt: durationExpiry(operation.duration, state, program, context),
      activeWhileState: operation.activeWhileState,
      activeWhileShield: operation.activeWhileShield,
      fromBase: operation.fromBase,
      inputs: context.inputs,
      label: operation.label,
    });
    nodes.push(stateNode(source, operation.label, `Applied a ${operation.stat} modifier.`));
    return emptyDamage();
  }
  if (operation.type === "damage-amplifier") {
    const amount = evaluate(operation.formula, state, program, context);
    state.amplifiers.set(`${context.side}:${program.sourceId}:${operation.key}`, {
      key: operation.key,
      side: context.side,
      damageType: operation.damageType,
      applies: operation.applies ?? "dealt",
      as: operation.as,
      amount,
      expiresAt: durationExpiry(operation.duration, state, program, context),
      label: operation.label,
    });
    nodes.push(stateNode(source, operation.label, `Applied ${Number((amount * 100).toFixed(2))}% ${operation.applies === "taken" ? "damage taken" : "damage amplification"}.`));
    return emptyDamage();
  }
  if (operation.type === "resistance-modifier") {
    const amount = evaluate(operation.formula, state, program, context);
    state.resistanceModifiers.set(`${context.side}:${program.sourceId}:${operation.key}`, {
      key: operation.key,
      // A reduction weakens the other side.
      side: context.side === "attacker" ? "defender" : "attacker",
      stat: operation.stat,
      mode: operation.mode,
      amount,
      expiresAt: durationExpiry(operation.duration, state, program, context),
      label: operation.label,
    });
    nodes.push(stateNode(source, operation.label, `Applied a ${operation.stat} reduction.`));
    return emptyDamage();
  }
  if (operation.type === "cooldown-modifier") {
    const amount = evaluate(operation.formula, state, program, context);
    const current = state.cooldownReadyAt[operation.sourceId] ?? context.timestamp;
    if (operation.mode === "set-total") state.cooldownReadyAt[operation.sourceId] = context.timestamp + Math.max(0, amount);
    else if (operation.mode === "at-most") state.cooldownReadyAt[operation.sourceId] = Math.min(current, context.timestamp + Math.max(0, amount));
    else if (operation.mode === "haste") {
      // The cooldown is already shortened by all other haste, and haste from every source adds up.
      const key = operation.sourceId.split(":").at(-1);
      const total = Number(context.eventValues?.[`cooldown:${key}`] ?? 0);
      const unhasted = Number(context.eventValues?.[`base-cooldown:${key}`] ?? total);
      if (total > 0 && unhasted > 0) state.cooldownReadyAt[operation.sourceId] = context.timestamp + total / (1 + Math.max(0, amount) * total / (100 * unhasted));
    } else if (operation.mode === "remaining-percent") state.cooldownReadyAt[operation.sourceId] = context.timestamp + Math.max(0, current - context.timestamp) * Math.max(0, 1 - amount);
    else if (operation.mode === "remaining-flat") state.cooldownReadyAt[operation.sourceId] = Math.max(context.timestamp, current - amount);
    else state.cooldownReadyAt[operation.sourceId] = context.timestamp + Math.max(0, amount);
    nodes.push(stateNode(source, operation.label, `${operation.sourceId} cooldown now ends at ${state.cooldownReadyAt[operation.sourceId].toFixed(2)} seconds.`));
    return emptyDamage();
  }
  if (operation.type === "schedule-damage") {
    const delay = Math.max(0, evaluate(operation.delay, state, program, context));
    const tickCount = Math.max(1, Math.floor(operation.tickCount ? evaluate(operation.tickCount, state, program, context) : 1));
    const tickInterval = Math.max(0, operation.tickInterval ? evaluate(operation.tickInterval, state, program, context) : 0);
    const amountPerTick = Math.max(0, evaluate(operation.formula, state, program, context)) * onHitStrength(context) / tickCount;
    const replacementKey = operation.replaceKey
      ? scopedKey(program, context.side, operation.scope ?? "source-target", operation.replaceKey, context.targetId)
      : undefined;
    const running = replacementKey && operation.keepTicks
      ? Math.min(...state.scheduledPackets.filter((scheduled) => scheduled.replaceKey === replacementKey).map((scheduled) => scheduled.executeAt))
      : Number.POSITIVE_INFINITY;
    const first = Math.min(running, context.timestamp + delay);
    const end = context.timestamp + delay + tickInterval * (tickCount - 1);
    const ticks = first < context.timestamp + delay && tickInterval > 0 ? Math.floor((end - first) / tickInterval + 1e-6) + 1 : tickCount;
    if (replacementKey) state.scheduledPackets = state.scheduledPackets.filter((scheduled) => scheduled.replaceKey !== replacementKey);
    for (let tick = 1; tick <= ticks; tick += 1) {
      const executeAt = first + tickInterval * (tick - 1);
      state.scheduledPackets.push({
        id: `${context.action?.id ?? program.id}:${operation.label}:${context.timestamp}:${tick}`,
        replaceKey: replacementKey,
        executeAt,
        label: ticks === 1 ? operation.label : `${operation.label} ${tick}/${ticks}`,
        raw: packet(operation.damageType, amountPerTick),
        source,
        note: operation.formulaLabel,
      });
    }
    const duration = end - context.timestamp;
    nodes.push(stateNode(source, `${operation.label} Scheduled`, `${ticks} packet${ticks === 1 ? "" : "s"} will resolve over ${duration.toFixed(2)} seconds.`));
    return emptyDamage();
  }
  nodes.push(stateNode(source, operation.label, operation.description));
  return emptyDamage();
}

export function executeEffectEvent(
  programs: EffectProgramDefinition[],
  state: EffectRuntimeState,
  context: EffectEventContext,
): EffectExecution {
  let damage = emptyDamage();
  const nodes: StepTrigger[] = [];
  const execution: Pick<EffectExecution, "replacedAttack" | "onHitRepeats" | "castRepeats"> & { replacement?: StepTrigger } = { onHitRepeats: 0, castRepeats: 0 };
  const triggers = programs
    .flatMap((program, declarationIndex) => program.triggers
      .filter((trigger) => trigger.event === context.event)
      .map((trigger) => ({ program, trigger, declarationIndex })))
    .sort((left, right) => left.trigger.priority - right.trigger.priority || left.declarationIndex - right.declarationIndex);
  for (const { program, trigger } of triggers) {
    if (!trigger.conditions.every((condition) => matchesCondition(condition, state, program, context))) continue;
    const children: StepTrigger[] = [];
    for (const operation of trigger.operations) damage = addDamage(damage, executeOperation(operation, state, program, context, children, execution));
    if (children.length) {
      nodes.push({
        source: triggerSource(program),
        label: program.label,
        note: `${trigger.event} effect program`,
        kind: "state",
        preMitigation: children.reduce((total, child) => addDamage(total, child.preMitigation), emptyDamage()),
        postMitigation: emptyDamage(),
        children,
      });
    }
  }
  const { replacedAttack, onHitRepeats, castRepeats } = execution;
  return { damage, nodes, replacedAttack, onHitRepeats, castRepeats };
}

export function expireRuntimeState(state: EffectRuntimeState, timestamp: number): StepTrigger[] {
  const nodes: StepTrigger[] = [];
  for (const [key, entry] of state.values) {
    if (entry.expiresAt === null || timestamp < entry.expiresAt) continue;
    state.values.delete(key);
    const label = entry.label.replace(/ (?:Armed|Attacks?|Stacks?|Cooldown|Active)$/, "");
    const source = entry.sourceId.startsWith("item:") ? "item" : entry.sourceId.startsWith("rune:") ? "rune" : entry.sourceId.endsWith(":P") ? "passive" : "champion";
    nodes.push(stateNode(source, `${label} Expired`, `${entry.key} expired.`));
  }
  for (const [key, entry] of state.statModifiers) {
    if (entry.expiresAt !== null && timestamp >= entry.expiresAt) {
      state.statModifiers.delete(key);
      nodes.push(stateNode("champion", `${entry.label} Expired`, `${entry.stat} returned to its unmodified value.`));
    }
  }
  for (const [key, entry] of state.amplifiers) if (entry.expiresAt !== null && timestamp >= entry.expiresAt) state.amplifiers.delete(key);
  for (const [key, entry] of state.flatReductions) if (entry.expiresAt !== null && timestamp >= entry.expiresAt) state.flatReductions.delete(key);
  for (const [key, entry] of state.resistanceModifiers) if (entry.expiresAt !== null && timestamp >= entry.expiresAt) state.resistanceModifiers.delete(key);
  for (const [key, entry] of state.shieldEntries) {
    if (timestamp < entry.expiresAt) continue;
    state.shieldEntries.delete(key);
    if (!entry.damageType) state.shields[entry.side] = Math.max(0, state.shields[entry.side] - entry.amount);
    nodes.push(stateNode(entry.source, `${entry.label} Expired`, `The ${Number(entry.amount.toFixed(2))} shield expired.`));
  }
  return nodes;
}

function modifierFormulaContext(base: ResolvedStats, modifier: RuntimeStatModifier, state: EffectRuntimeState): FormulaContext {
  const values = Object.fromEntries([...state.values.values()]
    .filter((entry) => entry.side === modifier.side)
    .map((entry) => [entry.key, entry.value]));
  return {
    spellRank: modifier.rank,
    championLevel: modifier.level,
    effects: {},
    named: {},
    stats: formulaStats(base),
    state: values,
    counters: values,
    inputs: modifier.inputs,
    conditions: {},
  };
}

export function applyRuntimeStatModifiers(base: ResolvedStats, state: EffectRuntimeState, side: RuntimeSide, timestamp: number) {
  let next = { ...base };
  for (const modifier of state.statModifiers.values()) {
    if (modifier.side !== side || (modifier.expiresAt !== null && timestamp >= modifier.expiresAt)) continue;
    if (modifier.activeWhileState && ![...state.values.values()].some((entry) => entry.side === side && entry.key === modifier.activeWhileState)) continue;
    if (modifier.activeWhileShield && ![...state.shieldEntries].some(([key, entry]) => key.startsWith(`${side}:${modifier.activeWhileShield}:`) && entry.amount > 0)) continue;
    const amount = evaluateFormula(modifier.formula, modifierFormulaContext(modifier.fromBase ? base : next, modifier, state));
    if (modifier.stat === "attackDamage") {
      const delta = modifier.mode === "percent" ? base.attackDamage * amount : amount;
      next = { ...next, attackDamage: next.attackDamage + delta, bonusAttackDamage: next.bonusAttackDamage + delta };
    } else if (modifier.stat === "abilityPower") {
      next = { ...next, abilityPower: next.abilityPower + (modifier.mode === "percent" ? base.abilityPower * amount : amount * (base.abilityPowerMultiplier ?? 1)) };
    } else if (modifier.stat === "armor") {
      const delta = modifier.mode === "percent" ? base.armor * amount : amount;
      // A loss lowers the resistance itself. Formulas that read bonus armor keep the full bonus.
      next = { ...next, armor: next.armor + delta, bonusArmor: (next.bonusArmor ?? 0) + Math.max(0, delta) };
    } else if (modifier.stat === "magicResist") {
      const delta = modifier.mode === "percent" ? base.magicResist * amount : amount;
      next = { ...next, magicResist: next.magicResist + delta, bonusMagicResist: (next.bonusMagicResist ?? 0) + Math.max(0, delta) };
    } else if (modifier.stat === "attackSpeed") {
      const attackSpeed = next.attackSpeed ?? 0;
      next = { ...next, attackSpeed: attackSpeed + (modifier.mode === "percent" ? (base.attackSpeed ?? 0) * amount : amount), bonusAttackSpeed: (next.bonusAttackSpeed ?? 0) + (modifier.mode === "percent" ? amount : 0) };
    } else if (modifier.stat === "maxHealth") {
      const delta = modifier.mode === "percent" ? base.maxHealth * amount : amount;
      const full = next.currentHealth >= next.maxHealth;
      const maxHealth = Math.max(1, next.maxHealth + delta);
      next = { ...next, maxHealth, bonusHealth: Math.max(0, (next.bonusHealth ?? 0) + delta), currentHealth: full ? maxHealth : Math.min(next.currentHealth, maxHealth) };
    } else if (modifier.stat === "mana") {
      const delta = modifier.mode === "percent" ? (base.mana ?? 0) * amount : amount;
      next = { ...next, mana: (next.mana ?? 0) + delta, bonusMana: (next.bonusMana ?? 0) + delta };
    } else if (modifier.stat === "critChance" || modifier.stat === "critDamage") {
      // Formulas use shares such as 0.25, while these stats are stored in percentage points.
      next = { ...next, [modifier.stat]: next[modifier.stat] + (modifier.mode === "percent" ? base[modifier.stat] * amount : amount * 100) };
    } else if (modifier.stat === "lethality") {
      next = { ...next, lethality: next.lethality + (modifier.mode === "percent" ? base.lethality * amount : amount) };
    } else if (modifier.stat === "percentArmorPen") {
      // Separate sources of penetration each work on the armor the others leave.
      next = { ...next, percentArmorPen: 100 - (100 - next.percentArmorPen) * (1 - amount) };
    } else if (modifier.stat === "percentMagicPen") {
      next = { ...next, percentMagicPen: 100 - (100 - next.percentMagicPen) * (1 - amount) };
    } else if (modifier.stat === "percentBonusArmorPen") {
      next = { ...next, percentBonusArmorPen: (next.percentBonusArmorPen ?? 0) + amount * 100 };
    } else if (modifier.stat === "healthLimit") {
      next = { ...next, currentHealth: Math.min(next.currentHealth, next.maxHealth * amount) };
    } else if (prefersAbilityPower(next.bonusAttackDamage, next.abilityPower, next.adaptiveType)) {
      next = { ...next, abilityPower: next.abilityPower + amount * (base.abilityPowerMultiplier ?? 1) };
    } else {
      const attackDamage = amount * 0.6;
      next = { ...next, attackDamage: next.attackDamage + attackDamage, bonusAttackDamage: next.bonusAttackDamage + attackDamage };
    }
  }
  return next;
}

function runtimeDamageMultiplier(state: EffectRuntimeState, applies: "dealt" | "taken", side: RuntimeSide, type: DamageType, timestamp: number) {
  let multiplier = 1;
  for (const entry of state.amplifiers.values()) {
    if (entry.applies !== applies || entry.side !== side || entry.as || (entry.expiresAt !== null && timestamp >= entry.expiresAt)) continue;
    if (!entry.damageType || entry.damageType === type) multiplier *= 1 + entry.amount;
  }
  return multiplier;
}

const multiplied = (damage: DamageVector, state: EffectRuntimeState, applies: "dealt" | "taken", side: RuntimeSide, timestamp: number) => damageVector(
  damage.physical * runtimeDamageMultiplier(state, applies, side, "physical", timestamp),
  damage.magic * runtimeDamageMultiplier(state, applies, side, "magic", timestamp),
  damage.true * runtimeDamageMultiplier(state, applies, side, "true", timestamp),
);

/** Changes to the damage a side receives. They belong to mitigation, like armor. */
export const applyRuntimeDamageTaken = (damage: DamageVector, state: EffectRuntimeState, side: RuntimeSide, timestamp: number) => multiplied(damage, state, "taken", side, timestamp);

/** Applies every multiplier on dealt damage, then adds damage that repeats a share of the hit as another type. */
export function applyRuntimeDamageModifiers(damage: DamageVector, state: EffectRuntimeState, side: RuntimeSide, timestamp: number) {
  let total = multiplied(damage, state, "dealt", side, timestamp);
  for (const entry of state.amplifiers.values()) {
    if (!entry.as || entry.side !== side || (entry.expiresAt !== null && timestamp >= entry.expiresAt)) continue;
    total = addDamage(total, packet(entry.as, (entry.damageType ? damage[entry.damageType] : damage.total) * entry.amount));
  }
  return total;
}

/** What is left of one hit after fixed reductions. One without a damage type is spread evenly over the types of the hit. */
export function applyRuntimeFlatReduction(incoming: DamageVector, state: EffectRuntimeState, side: RuntimeSide) {
  let damage = incoming;
  for (const { side: owner, damageType: type, amount, maximumShare } of state.flatReductions.values()) {
    if (owner !== side || !type) continue;
    const kept = { ...damage, [type]: damage[type] - Math.min(amount, damage[type] * maximumShare) };
    damage = damageVector(kept.physical, kept.magic, kept.true);
  }
  let left = damage.total;
  for (const entry of state.flatReductions.values()) if (entry.side === side && !entry.damageType) left -= Math.min(entry.amount, damage.total * entry.maximumShare);
  const share = damage.total > 0 ? Math.max(0, left) / damage.total : 1;
  return share === 1 ? damage : damageVector(damage.physical * share, damage.magic * share, damage.true * share);
}

export function applyRuntimeResistanceModifiers(base: ResolvedStats, state: EffectRuntimeState, side: RuntimeSide, timestamp: number) {
  let next = { ...base };
  for (const entry of state.resistanceModifiers.values()) {
    if (entry.side !== side || (entry.expiresAt !== null && timestamp >= entry.expiresAt)) continue;
    const current = next[entry.stat];
    next = { ...next, [entry.stat]: entry.mode === "flat-reduction" ? current - entry.amount : current * (1 - entry.amount) };
  }
  return next;
}
