import { evaluateFormula, type FormulaContext, type FormulaNode } from "./formula";
import {
  addDamage,
  damageVector,
  emptyDamage,
  type ComboAction,
  type DamageOrigin,
  type DamageSource,
  type DamageType,
  type DamageVector,
  type EffectCondition,
  type EffectEvent,
  type EffectOperation,
  type EffectProgramDefinition,
  type EffectTriggerDefinition,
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
  /** When this run of the state began. Renewing it does not change this. */
  startedAt: number;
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
  asBase?: boolean;
  /** Started during the combo. Health entered for the start already holds everything from before it. */
  during?: boolean;
  last?: boolean;
  attackSpeedCap?: number | "gain";
  inputs: Record<string, boolean | number | string>;
  label: string;
};

type RuntimeAmplifier = {
  key: string;
  side: RuntimeSide;
  damageType?: DamageType;
  applies: "dealt" | "taken";
  as?: DamageType;
  from?: Array<DamageSource | "basic">;
  critical?: boolean;
  everything?: boolean;
  amount: number;
  /** Replaces the fixed amount when it follows health or time. */
  amountAt?: (timestamp: number) => number;
  expiresAt: number | null;
  label: string;
};

type RuntimeResistanceModifier = {
  key: string;
  side: RuntimeSide;
  stat: "armor" | "magicResist";
  mode: "flat-reduction" | "percent-reduction";
  amount: number;
  startsAt: number;
  expiresAt: number | null;
  label: string;
};

export type ScheduledRuntimePacket = {
  id: string;
  replaceKey?: string;
  /** The combo step that started it. */
  causedBy?: string;
  executeAt: number;
  label: string;
  raw: DamageVector;
  source: StepTrigger["source"];
  from?: DamageOrigin;
  /** One of several ticks. */
  overTime?: boolean;
  /** Damage that was already reduced once and is only paid later. */
  settled?: boolean;
  /** One tick of an ability. The amount is worked out when it lands, because it can depend on the target's health. */
  tick?: {
    number: number;
    /** The cast itself dealt nothing, so this is the first hit the target feels. */
    first: boolean;
    amount: (targetHealth: number) => DamageVector;
    onHits: Array<(targetHealth: number) => number>;
    action: ComboAction;
    sourceId: string;
    values: Record<string, boolean | number | string>;
    /** What hitting the target sets off, for an ability that only reaches it now and not when it was cast. */
    lands?: EffectEvent[];
  };
  note: string;
  rank?: number;
  /** One attack of a pet or clone. */
  strike?: { action?: ComboAction; onHit: number };
};

type Summon = { operation: Extract<EffectOperation, { type: "summon" }>; program: EffectProgramDefinition; context: EffectEventContext; nextAt: number; endsAt: number; count: number };

type RuntimeShield = { side: RuntimeSide; amount: number; damageType?: DamageType; expiresAt: number; fadesFrom?: number; label: string; source: StepTrigger["source"] };

export type EffectRuntimeState = {
  values: Map<string, RuntimeStateValue>;
  statModifiers: Map<string, RuntimeStatModifier>;
  amplifiers: Map<string, RuntimeAmplifier>;
  resistanceModifiers: Map<string, RuntimeResistanceModifier>;
  cooldownReadyAt: Record<string, number>;
  scheduledPackets: ScheduledRuntimePacket[];
  summons: Map<string, Summon>;
  executes: Map<string, { side: RuntimeSide; label: string; amount: number; damageType?: DamageType; countShields: boolean; expiresAt: number; source: StepTrigger["source"] }>;
  /** The target's health right now, for amounts that are worked out at every hit. */
  targetHealth: { current: number; max: number; bonus: number };
  damageLog: Array<{ at: number; amount: number }>;
  /** The share of the current step's own damage that critical strikes deal. */
  critical?: { from: DamageOrigin; share: number };
  blocks: Map<string, { side: RuntimeSide; label: string; source: StepTrigger["source"]; amount: number; maximumShare: number; from?: Array<DamageSource | "basic">; firstHit?: boolean; charges: number; expiresAt: number }>;
  deferrals: Map<string, { side: RuntimeSide; label: string; source: StepTrigger["source"]; share: number; seconds: number }>;
  shieldReductions: Partial<Record<RuntimeSide, { share: number; expiresAt: number }>>;
  /** Health a side gained for a while, and healing that is still coming in. */
  healthGains: Array<{ side: RuntimeSide; amount: number; heals: number; given: number; from: number; seconds: number }>;
  /** How much less healing a side gets. */
  wounds: Partial<Record<RuntimeSide, { share: number; expiresAt: number }>>;
  /** How much weaker effects that count as critical strikes are against a side. */
  softenedCriticals: Partial<Record<RuntimeSide, number>>;
  /** Ready to stop the next ability. */
  spellShields: Partial<Record<RuntimeSide, { label: string; source: StepTrigger["source"] }>>;
  shieldBoosts: Map<string, { side: RuntimeSide; below: number; share: number }>;
  flatReductions: Map<string, { side: RuntimeSide; amount: number; maximumShare: number; overTimeShare?: number; damageType?: DamageType; expiresAt: number | null }>;
  secondHealth: Partial<Record<RuntimeSide, { label: string; amount: number }>>;
  shields: Record<RuntimeSide, number>;
  /** Shields for one damage type are kept here only, because the totals above absorb everything. */
  shieldEntries: Map<string, RuntimeShield>;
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
  /** The strike that replaces the attack does not apply on-hit effects. */
  withoutOnHit?: boolean;
  /** The strike deals this share of the damage of on-hit effects. */
  onHitShare?: number;
  /** Extra strikes that apply on-hit effects again. */
  onHitRepeats: number;
  /** Extra times the current ability lands. */
  castRepeats: number;
  /** The attack strikes critically for at least this multiple of its damage. */
  criticalStrike?: number;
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
    summons: new Map(),
    executes: new Map(),
    targetHealth: { current: 0, max: 0, bonus: 0 },
    damageLog: [],
    blocks: new Map(),
    deferrals: new Map(),
    shieldReductions: {},
    healthGains: [],
    wounds: {},
    softenedCriticals: {},
    spellShields: {},
    shieldBoosts: new Map(),
    flatReductions: new Map(),
    secondHealth: {},
    shields: {
      attacker: Math.max(0, startingAttackerShield),
      defender: Math.max(0, startingDefenderShield),
    },
    shieldEntries: new Map(),
  };
}

/** Shields that fade lose the same amount every second until they are gone. */
export function fadeRuntimeShields(state: EffectRuntimeState, timestamp: number) {
  for (const entry of state.shieldEntries.values()) {
    if (entry.fadesFrom === undefined || timestamp <= entry.fadesFrom) continue;
    const left = entry.amount * Math.max(0, entry.expiresAt - timestamp) / (entry.expiresAt - entry.fadesFrom);
    if (!entry.damageType) state.shields[entry.side] = Math.max(0, state.shields[entry.side] - (entry.amount - left));
    entry.amount = left;
    entry.fadesFrom = Math.min(timestamp, entry.expiresAt - 1e-9);
  }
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
  if (program.owner === "rune" || program.owner === "summoner") return program.owner;
  return program.sourceId.endsWith(":P") ? "passive" : "champion";
}

const isBasic = (from: DamageOrigin) => from === "attack" || from.startsWith("basic ");
/** Whether damage comes from one of these sources. */
export const comesFrom = (sources: Array<DamageSource | "basic"> | undefined, from: DamageOrigin | undefined) => !sources
  || (from !== undefined && (sources.includes(from.replace("basic ", "") as DamageSource) || (sources.includes("basic") && isBasic(from))));

function damageSource(program: EffectProgramDefinition): DamageSource {
  if (program.owner !== "champion") return program.owner;
  const slot = program.sourceId.split(":").at(-1);
  return slot === "Q" || slot === "W" || slot === "E" || slot === "R" ? slot : slot === "AA" ? "attack" : "P";
}

function scopedKey(program: EffectProgramDefinition, side: RuntimeSide, scope: StateScope, key: string, targetId: number | string = "target") {
  if (scope === "participant") return `${side}:participant:${key}`;
  if (scope === "target") return `${side === "attacker" ? "defender" : "attacker"}:target:${targetId}:${key}`;
  if (scope === "source") return `${side}:${program.sourceId}:${key}`;
  return `${side}:${program.sourceId}:target:${targetId}:${key}`;
}

function getStateValue(state: EffectRuntimeState, program: EffectProgramDefinition, context: EffectEventContext, key: string, scope: StateScope = "source-target") {
  const entry = state.values.get(scopedKey(program, context.side, scope, key, context.targetId));
  return entry && entry.expiresAt !== null && context.timestamp >= entry.expiresAt ? undefined : entry;
}

function rankFor(program: EffectProgramDefinition, context: EffectEventContext) {
  if (!program.rankSource || program.rankSource === "P") return 1;
  return Math.max(1, (context.ranks[program.rankSource] ?? (program.freeRanks ? 0 : 1)) + (program.freeRanks ?? 0));
}

/** The rank behind the values of an ability. Passives, items and runes do not have one. */
const shownRank = (program: EffectProgramDefinition, context: EffectEventContext) => program.rankSource && program.rankSource !== "P" ? { rank: rankFor(program, context) } : {};

/** The target's resistance before this side's flat reductions, so a growing reduction is not taken from its own result. */
function unreducedResistance(target: ResolvedStats, state: EffectRuntimeState, side: RuntimeSide, stat: "armor" | "magicResist", timestamp: number) {
  return [...state.resistanceModifiers.values()]
    .filter((entry) => entry.side !== side && entry.stat === stat && entry.mode === "flat-reduction" && timestamp >= entry.startsAt)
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
    if (entry.expiresAt !== null && context.timestamp >= entry.expiresAt) continue;
    if (entry.side === context.side && (entry.sourceId === program.sourceId || entry.scope === "participant")) {
      values[entry.key] = entry.value;
      values[`since:${entry.key}`] = Math.max(0, context.timestamp - entry.startedAt);
    }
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
      armor: unreducedResistance(context.defender, state, context.side, "armor", context.timestamp),
      magicResist: unreducedResistance(context.defender, state, context.side, "magicResist", context.timestamp),
    },
    counters: values,
    state: values,
    inputs: Object.fromEntries(Object.entries({ ...context.inputs, ...context.action?.parameters }).filter((entry): entry is [string, boolean | number | string] => entry[1] !== undefined)),
    event: context.eventValues,
    conditions: {
      ...Object.fromEntries(Object.entries({ ...context.inputs, ...context.action?.parameters, ...context.eventValues }).map(([key, value]) => [key, Boolean(value)])),
      // The owner of the effect decides, which is not always the side that acts.
      ranged: Boolean(stats.ranged ?? context.eventValues?.ranged),
    },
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
  if (condition.type === "ability-key") return context.sourceId?.endsWith(`:${condition.value}`) ?? false;
  if (condition.type === "event-value") return compare(context.eventValues?.[condition.key], condition.operator, condition.value);
  if (condition.type === "side") return context.side === condition.value;
  if (condition.type === "recent-damage") {
    const dealt = state.damageLog.filter((entry) => entry.at >= context.timestamp - condition.seconds).reduce((total, entry) => total + entry.amount, 0);
    return context.defender.maxHealth > 0 && dealt / context.defender.maxHealth >= condition.share;
  }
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
    if (condition.key.startsWith("since:")) {
      const entry = getStateValue(state, program, context, condition.key.slice(6), condition.scope);
      return compare(entry && context.timestamp - entry.startedAt + 1e-6, condition.operator, condition.value);
    }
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

const otherSide = (side: RuntimeSide): RuntimeSide => side === "attacker" ? "defender" : "attacker";

/** How much stronger shields and heals are on the side that owns the effect. */
function receivedStrength(state: EffectRuntimeState, context: EffectEventContext) {
  const healthShare = context.ownHealthShare ?? context.attacker.currentHealth / Math.max(1, context.attacker.maxHealth);
  return [...state.shieldBoosts.values()].reduce((total, entry) => entry.side === context.side && healthShare < entry.below ? total * (1 + entry.share) : total, context.attacker.shieldStrength ?? 1);
}

/** What wounds leave of the healing a side gets between two moments. */
export function healingShare(state: EffectRuntimeState, side: RuntimeSide, from: number, to: number) {
  const wounds = state.wounds[side];
  if (!wounds) return 1;
  const wounded = to > from ? Math.max(0, Math.min(to, wounds.expiresAt) - from) / (to - from) : Number(to < wounds.expiresAt);
  return 1 - wounds.share * wounded;
}

const eventNotes: Record<EffectEvent, string> = {
  "scenario-start": "At the start of the fight",
  "action-start": "When the step starts",
  cast: "When an ability is used",
  "basic-attack-hit": "When an attack hits",
  "ability-hit": "When an ability hits",
  "on-hit": "On hit",
  "crowd-control-hit": "When crowd control hits",
  "before-damage": "Before damage is dealt",
  "after-damage": "After damage is dealt",
  "incoming-damage": "When taking damage",
  "action-complete": "When the step ends",
  "time-advanced": "As time passes",
  "summon-hit": "When a pet or clone hits",
  "summoner-cast": "When a summoner spell is used",
  expiry: "When it runs out",
  "health-bar-lost": "When a health bar runs out",
  "target-death": "When the target dies",
};

const statName = (stat: RuntimeStat) => stat.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);

function stateNode(source: StepTrigger["source"], label: string, note: string, internal = false): StepTrigger {
  const plain = label.replace(/(?: Armed State)? Consumed$/, " used up").replace(/ Armed(?: State)?$/, " ready");
  return { source, label: plain, note, kind: "state", ...(internal ? { internal: true as const } : {}), preMitigation: emptyDamage(), postMitigation: emptyDamage() };
}

function resolveDamageType(operation: Extract<EffectOperation, { type: "damage" | "schedule-damage" }>, stats: ResolvedStats): DamageType {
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
  execution: Pick<EffectExecution, "replacedAttack" | "withoutOnHit" | "onHitShare" | "onHitRepeats" | "castRepeats" | "criticalStrike"> & { replacement?: StepTrigger },
) {
  const source = triggerSource(program);
  const scope = "scope" in operation ? operation.scope ?? "source-target" : "source-target";
  if (operation.type === "set-state" || operation.type === "increment-state") {
    const key = scopedKey(program, context.side, scope, operation.key, context.targetId);
    const found = state.values.get(key);
    const existing = found && found.expiresAt !== null && context.timestamp >= found.expiresAt ? undefined : found;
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
      startedAt: existing?.startedAt ?? context.timestamp,
      expiresAt: existing && operation.type === "increment-state" && operation.keepDuration
        ? existing.expiresAt
        : durationExpiry(operation.duration, state, program, context),
      label: operation.label,
    });
    nodes.push(stateNode(source, operation.label, `Now at ${Number(value.toFixed(4))}.`, !(operation.type === "increment-state" && maximum > 1)));
    return emptyDamage();
  }
  if (operation.type === "consume-state") {
    const key = scopedKey(program, context.side, scope, operation.key, context.targetId);
    const consumed = state.values.get(key)?.value ?? 0;
    state.values.delete(key);
    nodes.push(stateNode(source, operation.label, `Used up ${Number(consumed.toFixed(4))}.`, true));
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
      ? "Fully used up."
      : `${Number(value.toFixed(4))} left.`, value <= 0));
    return emptyDamage();
  }
  if (operation.type === "extend-state") {
    const entry = getStateValue(state, program, context, operation.key, scope);
    if (!entry || entry.expiresAt === null) return emptyDamage();
    const change = evaluate(operation.duration, state, program, context);
    const most = operation.atMost ? Math.max(entry.expiresAt, context.timestamp + evaluate(operation.atMost, state, program, context)) : Number.POSITIVE_INFINITY;
    entry.expiresAt = Math.min(most, Math.max(context.timestamp, entry.expiresAt + change));
    nodes.push(stateNode(source, operation.label, `Lasts ${change < 0 ? "shorter" : "longer"}.`));
    return emptyDamage();
  }
  if (operation.type === "damage") {
    let amount = evaluate(operation.formula, state, program, context);
    if (operation.critical === "attack") amount *= Number(context.eventValues?.criticalMultiplier ?? 1);
    amount *= onHitStrength(context);
    const raw = packet(resolveDamageType(operation, context.attacker), Math.max(0, amount));
    nodes.push({ source, label: operation.label, kind: "damage", ...(context.side === "attacker" ? { from: operation.basic ? `basic ${damageSource(program)}` as const : damageSource(program) } : {}), preMitigation: raw, postMitigation: emptyDamage(), ...shownRank(program, context), note: operation.formulaLabel });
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
    execution.withoutOnHit = operation.withoutOnHit;
    execution.onHitShare = operation.onHitShare;
    execution.replacement = { source, label: operation.label, kind: "damage", ...(context.side === "attacker" ? { from: "attack" as const } : {}), preMitigation: raw, postMitigation: emptyDamage(), ...shownRank(program, context), note: `Replaces the plain attack: ${operation.formulaLabel}` };
    nodes.push(execution.replacement);
    return emptyDamage();
  }
  if (operation.type === "critical-strike") {
    const amount = evaluate(operation.formula, state, program, context);
    execution.criticalStrike = Math.max(execution.criticalStrike ?? 1, amount);
    nodes.push(stateNode(source, operation.label, `This attack strikes critically for ${Number((amount * 100).toFixed(1))}% damage.`));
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
      expiresAt: operation.stays ? Number.POSITIVE_INFINITY : durationExpiry(operation.duration, state, program, context) ?? context.timestamp,
    });
    nodes.push(stateNode(source, operation.label, `Kills the target below ${Number(amount.toFixed(1))} health${operation.damageType ? `, less its reduction of ${operation.damageType} damage` : ""}.`, context.event === "action-start"));
    return emptyDamage();
  }
  if (operation.type === "gain-health") {
    const amount = Math.max(0, evaluate(operation.formula, state, program, context));
    const heals = Math.max(0, evaluate(operation.heals, state, program, context));
    const seconds = Math.max(0.01, evaluate(operation.duration, state, program, context));
    state.healthGains.push({ side: context.side, amount, heals, given: 0, from: context.timestamp, seconds });
    state.statModifiers.set(`${context.side}:${program.sourceId}:gained-health`, {
      key: "gained-health", side: context.side, sourceId: program.sourceId, stat: "maxHealth", mode: "flat", formula: { type: "literal", value: amount },
      rank: rankFor(program, context), level: context.level, expiresAt: context.timestamp + seconds, inputs: context.inputs, label: operation.label,
    });
    nodes.push(stateNode(source, operation.label, `Gained ${amount.toFixed(0)} health and heals ${heals.toFixed(0)} over ${Number(seconds.toFixed(2))} seconds.`));
    return emptyDamage();
  }
  if (operation.type === "heal") {
    const amount = Math.max(0, evaluate(operation.formula, state, program, context)) * receivedStrength(state, context);
    state.healthGains.push({ side: context.side, amount: 0, heals: amount, given: 0, from: context.timestamp, seconds: 0 });
    nodes.push(stateNode(source, operation.label, `Heals ${(amount * healingShare(state, context.side, context.timestamp, context.timestamp)).toFixed(0)} health.`));
    return emptyDamage();
  }
  if (operation.type === "wounds") {
    const side = otherSide(context.side);
    const held = state.wounds[side];
    const active = held && context.timestamp < held.expiresAt ? held : undefined;
    const share = Math.max(active?.share ?? 0, Math.min(1, evaluate(operation.formula, state, program, context)));
    state.wounds[side] = { share, expiresAt: Math.max(active?.expiresAt ?? 0, durationExpiry(operation.duration, state, program, context)!) };
    if (!active) nodes.push(stateNode(source, operation.label, `Healing is ${Number((share * 100).toFixed(1))}% weaker.`));
    return emptyDamage();
  }
  if (operation.type === "cleanse") {
    // Only the attacker's side has damage that is still on its way.
    if (context.side === "defender") state.scheduledPackets = state.scheduledPackets.filter((entry) => entry.source !== "summoner");
    for (const key of state.amplifiers.keys()) if (key.startsWith(`${otherSide(context.side)}:summoner:`)) state.amplifiers.delete(key);
    nodes.push(stateNode(source, operation.label, "Removed what is left of summoner spells."));
    return emptyDamage();
  }
  if (operation.type === "soften-critical") {
    state.softenedCriticals[context.side] = Math.max(0, Math.min(1, evaluate(operation.formula, state, program, context)));
    return emptyDamage();
  }
  if (operation.type === "spell-shield") {
    state.spellShields[context.side] = { label: operation.label, source };
    return emptyDamage();
  }
  if (operation.type === "shield-boost") {
    state.shieldBoosts.set(`${context.side}:${program.sourceId}`, { side: context.side, below: operation.below, share: Math.max(0, evaluate(operation.formula, state, program, context)) });
    return emptyDamage();
  }
  if (operation.type === "flat-reduction") {
    const amount = Math.max(0, evaluate(operation.formula, state, program, context));
    state.flatReductions.set(`${context.side}:${program.sourceId}`, { side: context.side, amount, maximumShare: operation.maximumShare, overTimeShare: operation.overTimeShare, damageType: operation.damageType, expiresAt: durationExpiry(operation.duration, state, program, context) });
    nodes.push(stateNode(source, operation.label, `Every ${operation.damageType ? `${operation.damageType} ` : ""}hit is reduced by ${Number(amount.toFixed(2))}.`));
    return emptyDamage();
  }
  if (operation.type === "block") {
    const amount = Math.max(0, evaluate(operation.formula, state, program, context));
    state.blocks.set(`${context.side}:${program.sourceId}:${operation.key}`, {
      side: context.side, label: operation.label, source, amount, maximumShare: operation.maximumShare ?? 1, from: operation.from, firstHit: operation.firstHit,
      charges: operation.charges ? evaluate(operation.charges, state, program, context) : Number.POSITIVE_INFINITY,
      expiresAt: durationExpiry(operation.duration, state, program, context) ?? Number.POSITIVE_INFINITY,
    });
    nodes.push(stateNode(source, operation.label, `Blocks up to ${Number(amount.toFixed(1))} damage${operation.charges ? " of later hits" : " of every attack"}.`));
    return emptyDamage();
  }
  if (operation.type === "defer-damage") {
    state.deferrals.set(`${context.side}:${program.sourceId}`, { side: context.side, label: operation.label, source, share: evaluate(operation.share, state, program, context), seconds: evaluate(operation.seconds, state, program, context) });
    return emptyDamage();
  }
  if (operation.type === "shield-reduction") {
    const share = Math.max(0, Math.min(1, evaluate(operation.formula, state, program, context)));
    const other = context.side === "attacker" ? "defender" : "attacker";
    state.shieldReductions[other] = { share, expiresAt: durationExpiry(operation.duration, state, program, context)! };
    const before = state.shields[other];
    state.shields[other] *= 1 - share;
    for (const entry of state.shieldEntries.values()) if (entry.side === other && entry.damageType !== "magic") entry.amount *= 1 - share;
    nodes.push(stateNode(source, operation.label, before > 0 ? `Lowered the shield from ${before.toFixed(0)} to ${state.shields[other].toFixed(0)}.` : `New shields are ${Number((share * 100).toFixed(1))}% weaker.`));
    return emptyDamage();
  }
  if (operation.type === "second-health") {
    state.secondHealth[context.side] = { label: operation.label, amount: Math.max(1, evaluate(operation.formula, state, program, context)) };
    return emptyDamage();
  }
  if (operation.type === "shield") {
    const lockout = operation.lockoutKey ? getStateValue(state, program, context, operation.lockoutKey, "participant") : undefined;
    if (lockout) return emptyDamage();
    const weakened = operation.damageType === "magic" ? undefined : state.shieldReductions[context.side];
    const amount = Math.max(0, evaluate(operation.formula, state, program, context)) * receivedStrength(state, context) * (weakened && context.timestamp < weakened.expiresAt ? 1 - weakened.share : 1);
    if (!operation.damageType) state.shields[context.side] += amount;
    const shieldKey = `${context.side}:${program.id}:${operation.label}`;
    const previousShield = state.shieldEntries.get(shieldKey);
    if (previousShield && !previousShield.damageType) state.shields[context.side] = Math.max(0, state.shields[context.side] - previousShield.amount);
    state.shieldEntries.set(shieldKey, {
      side: context.side,
      amount,
      damageType: operation.damageType,
      expiresAt: durationExpiry(operation.duration, state, program, context) ?? Number.POSITIVE_INFINITY,
      ...(operation.fadesAfter === undefined ? {} : { fadesFrom: context.timestamp + operation.fadesAfter }),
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
        startedAt: context.timestamp,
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
      asBase: operation.asBase,
      during: context.event !== "scenario-start",
      last: operation.last,
      attackSpeedCap: operation.attackSpeedCap,
      inputs: context.inputs,
      label: operation.label,
    });
    nodes.push(stateNode(source, operation.label, `Changes ${statName(operation.stat)}.`));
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
      from: operation.from,
      critical: operation.critical,
      everything: operation.everything,
      amount,
      ...(operation.live ? { amountAt: (timestamp: number) => evaluate(operation.formula, state, program, {
        ...context, timestamp, ...(context.side === "attacker" ? { targetCurrentHealth: state.targetHealth.current, defender: { ...context.defender, maxHealth: state.targetHealth.max, bonusHealth: state.targetHealth.bonus } } : {}),
      }) } : {}),
      expiresAt: durationExpiry(operation.duration, state, program, context),
      label: operation.label,
    });
    if (!operation.live) nodes.push(stateNode(source, operation.label, `Applied ${Number((amount * 100).toFixed(2))}% ${operation.applies === "taken" ? "damage taken" : "damage amplification"}.`));
    return emptyDamage();
  }
  if (operation.type === "resistance-modifier") {
    const amount = evaluate(operation.formula, state, program, context);
    const startsAt = context.timestamp + (operation.delay ? Math.max(0, evaluate(operation.delay, state, program, context)) : 0);
    state.resistanceModifiers.set(`${context.side}:${program.sourceId}:${operation.key}`, {
      key: operation.key,
      // A reduction weakens the other side.
      side: context.side === "attacker" ? "defender" : "attacker",
      stat: operation.stat,
      mode: operation.mode,
      amount,
      startsAt,
      expiresAt: durationExpiry(operation.duration, state, program, { ...context, timestamp: startsAt }),
      label: operation.label,
    });
    nodes.push(stateNode(source, operation.label, `Lowers ${statName(operation.stat)}.`));
    return emptyDamage();
  }
  if (operation.type === "cooldown-modifier") {
    const amount = evaluate(operation.formula, state, program, context);
    const group = operation.sourceId === "basic-abilities" ? /:[QWE]$/ : operation.sourceId === "ultimate" ? /:R$/ : null;
    if (group) {
      const waiting = Object.keys(state.cooldownReadyAt).filter((key) => group.test(key) && state.cooldownReadyAt[key] > context.timestamp);
      for (const key of waiting) {
        const left = state.cooldownReadyAt[key] - context.timestamp;
        state.cooldownReadyAt[key] = context.timestamp + Math.max(0, operation.mode === "remaining-percent" ? left * (1 - amount) : left - amount);
      }
      if (waiting.length) nodes.push(stateNode(source, operation.label, `${waiting.map((key) => key.split(":").at(-1)).join(", ")} will be ready sooner.`));
      return emptyDamage();
    }
    // A second part of the same cast does not start a cooldown of its own.
    if (operation.sourceId === "this-ability" && (!context.sourceId || context.eventValues?.startsCooldown === false)) return emptyDamage();
    const target = operation.sourceId === "this-ability" ? context.sourceId! : operation.sourceId;
    const current = state.cooldownReadyAt[target] ?? context.timestamp;
    if (operation.mode === "set-total") state.cooldownReadyAt[target] = context.timestamp + Math.max(0, amount);
    else if (operation.mode === "at-most") state.cooldownReadyAt[target] = Math.min(current, context.timestamp + Math.max(0, amount));
    else if (operation.mode === "haste") {
      // The cooldown is already shortened by all other haste, and haste from every source adds up.
      const key = target.split(":").at(-1);
      const total = Number(context.eventValues?.[`cooldown:${key}`] ?? 0);
      const unhasted = Number(context.eventValues?.[`base-cooldown:${key}`] ?? total);
      if (total > 0 && unhasted > 0) state.cooldownReadyAt[target] = context.timestamp + total / (1 + Math.max(0, amount) * total / (100 * unhasted));
    } else if (operation.mode === "remaining-percent") state.cooldownReadyAt[target] = context.timestamp + Math.max(0, current - context.timestamp) * Math.max(0, 1 - amount);
    else if (operation.mode === "remaining-flat") state.cooldownReadyAt[target] = Math.max(context.timestamp, current - amount);
    else state.cooldownReadyAt[target] = context.timestamp + Math.max(0, amount);
    nodes.push(stateNode(source, operation.label, `${target.split(":").at(-1)} is ready again at ${state.cooldownReadyAt[target].toFixed(2)} seconds.`));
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
    const began = operation.grows ? getStateValue(state, program, context, operation.grows.state)?.startedAt ?? context.timestamp : 0;
    if (replacementKey) state.scheduledPackets = state.scheduledPackets.filter((scheduled) => scheduled.replaceKey !== replacementKey);
    for (let tick = 1; tick <= ticks; tick += 1) {
      const executeAt = first + tickInterval * (tick - 1);
      state.scheduledPackets.push({
        id: `${context.action?.id ?? program.id}:${operation.label}:${context.timestamp}:${tick}`,
        replaceKey: replacementKey,
        causedBy: context.action?.id,
        executeAt,
        label: ticks === 1 ? operation.label : `${operation.label} ${tick}/${ticks}`,
        raw: packet(resolveDamageType(operation, context.attacker), amountPerTick * (operation.grows && executeAt - began > operation.grows.after + 1e-6 ? 1 + operation.grows.share : 1)),
        source,
        ...(context.side === "attacker" ? { from: damageSource(program) } : {}),
        ...(operation.settled ? { settled: true } : {}),
        ...(ticks > 1 ? { overTime: true } : {}),
        ...shownRank(program, context),
        note: operation.formulaLabel,
      });
    }
    const duration = end - context.timestamp;
    nodes.push(stateNode(source, operation.label, `${ticks} hit${ticks === 1 ? "" : "s"} over ${duration.toFixed(2)} seconds.`));
    return emptyDamage();
  }
  if (operation.type === "summon") {
    const from = context.timestamp + Math.max(0, operation.delay ? evaluate(operation.delay, state, program, context) : 0);
    const rate = evaluate(operation.rate, state, program, context);
    const seconds = operation.duration ? evaluate(operation.duration, state, program, context) : Number.POSITIVE_INFINITY;
    if (rate <= 0) return emptyDamage();
    state.summons.set(operation.key, { operation, program, context, nextAt: from + 1 / rate, endsAt: from + seconds, count: 0 });
    nodes.push(stateNode(source, operation.label, `Attacks ${Number(rate.toFixed(3))} times per second${Number.isFinite(seconds) ? ` for ${Number(seconds.toFixed(2))} seconds` : ""}.`));
    return emptyDamage();
  }
  if (operation.type === "refresh-ticks") {
    const last = state.scheduledPackets.filter((entry) => entry.tick?.sourceId === operation.sourceId).sort((left, right) => right.executeAt - left.executeAt)[0];
    const every = evaluate(operation.every, state, program, context);
    const end = context.timestamp + evaluate(operation.seconds, state, program, context);
    if (!last?.tick || every <= 0) return emptyDamage();
    let { number } = last.tick;
    for (let at = last.executeAt + every; at <= end + 1e-6; at += every) {
      number += 1;
      state.scheduledPackets.push({ ...last, id: last.id.replace(/\d+$/, String(number)), executeAt: Number(at.toFixed(4)), label: last.label.replace(/\d+\/\d+$/, `${number}, refreshed`), tick: { ...last.tick, number, first: false, lands: undefined } });
    }
    nodes.push(stateNode(source, operation.label, `Lasts until ${Number(end.toFixed(2))} seconds.`));
    return emptyDamage();
  }
  if (operation.type === "hurry-summon") {
    const summon = state.summons.get(operation.key);
    if (!summon || context.timestamp > summon.endsAt) return emptyDamage();
    summon.nextAt = Math.min(summon.nextAt, context.timestamp);
    nodes.push(stateNode(source, operation.label, "It attacks right away."));
    return emptyDamage();
  }
  nodes.push(stateNode(source, operation.label, operation.description));
  return emptyDamage();
}

/** Turns the next attack of a pet or clone into damage, when it comes no later than `until` and before anything else that is waiting. */
export function readySummonAttack(state: EffectRuntimeState, until: number, statsAt: (timestamp: number) => { attacker: ResolvedStats; defender: ResolvedStats }, averaged: boolean) {
  for (;;) {
    const [key, summon] = [...state.summons].sort((left, right) => left[1].nextAt - right[1].nextAt)[0] ?? [];
    if (!key || !summon) return;
    const at = summon.nextAt;
    if (at > summon.endsAt + 1e-6) {
      state.summons.delete(key);
      continue;
    }
    if (at > until || state.scheduledPackets.some((entry) => entry.executeAt <= at)) return;
    const { operation, program } = summon;
    const stats = statsAt(at);
    const context: EffectEventContext = { ...summon.context, ...stats, timestamp: at, targetCurrentHealth: state.targetHealth.current };
    const pause = operation.pausedBy ? getStateValue(state, program, context, operation.pausedBy, "participant") : undefined;
    if (pause) {
      summon.nextAt = pause.expiresAt ?? Number.POSITIVE_INFINITY;
      continue;
    }
    const critical = operation.copies && averaged ? 1 + Math.max(0, Math.min(100, stats.attacker.critChance)) / 100 * (stats.attacker.critDamage / 100 - 1) : 1;
    summon.count += 1;
    summon.nextAt = at + 1 / Math.max(0.01, evaluate(operation.rate, state, program, context));
    state.scheduledPackets.push({
      id: `${context.action?.id ?? program.id}:${key}:${summon.count}`, executeAt: at, label: operation.label, raw: packet(operation.damageType, Math.max(0, evaluate(operation.formula, state, program, context)) * critical),
      source: triggerSource(program), from: operation.copies ? "attack" : operation.basic ? `basic ${damageSource(program)}` : damageSource(program), note: operation.formulaLabel,
      strike: { action: context.action, onHit: operation.onHit ? evaluate(operation.onHit, state, program, context) : 0 },
    });
    return;
  }
}

/** Whether a step option that uses an item does something now, so whether the item is ready. */
export function optionIsReady(programs: EffectProgramDefinition[], state: EffectRuntimeState, context: EffectEventContext, option: string) {
  return programs.every((program) => program.triggers.every((trigger) => !trigger.conditions.some((condition) => condition.type === "parameter" && condition.key === option)
    || trigger.conditions.every((condition) => condition.type !== "state-inactive" || matchesCondition(condition, state, program, context))));
}

export function executeEffectEvent(
  programs: EffectProgramDefinition[],
  state: EffectRuntimeState,
  context: EffectEventContext,
): EffectExecution {
  let damage = emptyDamage();
  const nodes: StepTrigger[] = [];
  const execution: Pick<EffectExecution, "replacedAttack" | "withoutOnHit" | "onHitShare" | "onHitRepeats" | "castRepeats" | "criticalStrike"> & { replacement?: StepTrigger } = { onHitRepeats: 0, castRepeats: 0 };
  const triggers = programs
    .flatMap((program, declarationIndex) => program.triggers
      .filter((trigger) => trigger.event === context.event)
      .map((trigger) => ({ program, trigger, declarationIndex })))
    .sort((left, right) => left.trigger.priority - right.trigger.priority || left.declarationIndex - right.declarationIndex);
  // Stat bonuses come first when the combo starts, so a shield that grows with health also counts the health of other effects.
  const opening = context.event === "scenario-start";
  const givesStats = ({ trigger }: { trigger: EffectTriggerDefinition }) => trigger.operations.some((operation) => operation.type === "stat-modifier");
  const ownStats = context.attacker;
  if (opening) triggers.sort((left, right) => Number(givesStats(right)) - Number(givesStats(left)));
  for (const { program, trigger } of triggers) {
    if (opening) context = { ...context, attacker: applyRuntimeStatModifiers(ownStats, state, context.side, context.timestamp) };
    if (!trigger.conditions.every((condition) => matchesCondition(condition, state, program, context))) continue;
    const children: StepTrigger[] = [];
    for (const operation of trigger.operations) damage = addDamage(damage, executeOperation(operation, state, program, context, children, execution));
    if (children.length) {
      nodes.push({
        source: triggerSource(program),
        label: program.label,
        note: eventNotes[trigger.event],
        kind: "state",
        preMitigation: children.reduce((total, child) => addDamage(total, child.preMitigation), emptyDamage()),
        postMitigation: emptyDamage(),
        children,
      });
    }
  }
  const { replacedAttack, withoutOnHit, onHitShare, onHitRepeats, castRepeats, criticalStrike } = execution;
  return { damage, nodes, replacedAttack, withoutOnHit, onHitShare, onHitRepeats, castRepeats, criticalStrike };
}

export function expireRuntimeState(state: EffectRuntimeState, timestamp: number): StepTrigger[] {
  const nodes: StepTrigger[] = [];
  for (const [key, entry] of state.values) {
    if (entry.expiresAt === null || timestamp < entry.expiresAt) continue;
    state.values.delete(key);
    const label = entry.label.replace(/ (?:Armed|Attacks?|Stacks?|Cooldown|Active)$/, "");
    const source = entry.sourceId.startsWith("item:") ? "item" : entry.sourceId.startsWith("rune:") ? "rune" : entry.sourceId.startsWith("summoner:") ? "summoner" : entry.sourceId.endsWith(":P") ? "passive" : "champion";
    nodes.push(stateNode(source, `${label} ended`, "It ran out.", !/ Stacks?$/.test(entry.label)));
  }
  for (const [key, entry] of state.statModifiers) {
    if (entry.expiresAt !== null && timestamp >= entry.expiresAt) {
      state.statModifiers.delete(key);
      nodes.push(stateNode("champion", `${entry.label} ended`, `${statName(entry.stat).replace(/^./, (letter) => letter.toUpperCase())} is back to normal.`));
    }
  }
  for (const [key, entry] of state.amplifiers) if (entry.expiresAt !== null && timestamp >= entry.expiresAt) state.amplifiers.delete(key);
  for (const [key, entry] of state.flatReductions) if (entry.expiresAt !== null && timestamp >= entry.expiresAt) state.flatReductions.delete(key);
  for (const [key, entry] of state.resistanceModifiers) if (entry.expiresAt !== null && timestamp >= entry.expiresAt) state.resistanceModifiers.delete(key);
  for (const [key, entry] of state.shieldEntries) {
    if (timestamp < entry.expiresAt) continue;
    state.shieldEntries.delete(key);
    if (!entry.damageType) state.shields[entry.side] = Math.max(0, state.shields[entry.side] - entry.amount);
    nodes.push(stateNode(entry.source, `${entry.label} ended`, `The shield of ${Number(entry.amount.toFixed(2))} ran out.`));
  }
  return nodes;
}

function modifierFormulaContext(base: ResolvedStats, modifier: RuntimeStatModifier, state: EffectRuntimeState, timestamp: number): FormulaContext {
  const values = Object.fromEntries([...state.values.values()]
    .filter((entry) => entry.side === modifier.side)
    .flatMap((entry) => [[entry.key, entry.value], [`since:${entry.key}`, Math.max(0, timestamp - entry.startedAt)]]));
  return {
    spellRank: modifier.rank,
    championLevel: modifier.level,
    effects: {},
    named: {},
    stats: formulaStats(base),
    state: values,
    counters: values,
    inputs: modifier.inputs,
    conditions: { ranged: Boolean(base.ranged) },
  };
}

/** Health and mana come first, because other bonuses are often a share of them. */
const appliesFirst = (modifier: RuntimeStatModifier) => modifier.last ? 2 : modifier.stat === "maxHealth" || modifier.stat === "mana" ? 0 : 1;
const plainStats = ["abilityHaste", "basicHaste", "ultimateHaste"] as const;

export function applyRuntimeStatModifiers(base: ResolvedStats, state: EffectRuntimeState, side: RuntimeSide, timestamp: number) {
  let next = { ...base };
  for (const modifier of [...state.statModifiers.values()].sort((left, right) => appliesFirst(left) - appliesFirst(right))) {
    if (modifier.side !== side || (modifier.expiresAt !== null && timestamp >= modifier.expiresAt)) continue;
    if (modifier.activeWhileState && ![...state.values.values()].some((entry) => entry.side === side && entry.key === modifier.activeWhileState)) continue;
    if (modifier.activeWhileShield && ![...state.shieldEntries].some(([key, entry]) => key.startsWith(`${side}:${modifier.activeWhileShield}:`) && entry.amount > 0)) continue;
    const amount = evaluateFormula(modifier.formula, modifierFormulaContext(modifier.fromBase ? base : next, modifier, state, timestamp));
    const plain = plainStats.find((key) => key === modifier.stat);
    if (plain) {
      next = { ...next, [plain]: (next[plain] ?? 0) + amount };
      continue;
    }
    if (modifier.stat === "healShieldPower") {
      const before = next.healShieldPower ?? 0;
      next = { ...next, healShieldPower: before + amount, shieldStrength: (next.shieldStrength ?? 1) * (1 + before + amount) / (1 + before) };
    } else if (modifier.stat === "attackDamage") {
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
      const gained = modifier.mode === "percent" ? (base.attackSpeedRatio ?? base.attackSpeed ?? 0) * amount : amount;
      const limit = next.attackSpeedCap ?? 0;
      if (modifier.attackSpeedCap) next = { ...next, attackSpeedCap: modifier.attackSpeedCap === "gain" ? limit + gained : Math.max(limit, modifier.attackSpeedCap) };
      next = { ...next, attackSpeed: attackSpeed + gained, bonusAttackSpeed: (next.bonusAttackSpeed ?? 0) + (modifier.mode === "percent" ? amount : 0) };
    } else if (modifier.stat === "maxHealth") {
      const delta = modifier.mode === "percent" ? base.maxHealth * amount : amount;
      const full = next.currentHealth >= next.maxHealth;
      const maxHealth = Math.max(1, next.maxHealth + delta);
      // More max health raises current health by the same amount.
      const currentHealth = full ? maxHealth : Math.min(next.currentHealth + (modifier.during ? Math.max(0, delta) : 0), maxHealth);
      next = { ...next, maxHealth, bonusHealth: Math.max(0, (next.bonusHealth ?? 0) + (modifier.asBase ? 0 : delta)), currentHealth };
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
    } else if (modifier.stat === "criticalBonusArmorPen") {
      next = { ...next, criticalBonusArmorPen: (next.criticalBonusArmorPen ?? 0) + amount * 100 };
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

function runtimeDamageMultiplier(state: EffectRuntimeState, applies: "dealt" | "taken", side: RuntimeSide, type: DamageType, timestamp: number, from?: DamageOrigin) {
  let multiplier = 1;
  const softened = applies === "dealt" ? state.softenedCriticals[side === "attacker" ? "defender" : "attacker"] ?? 0 : 0;
  for (const entry of state.amplifiers.values()) {
    if (entry.applies !== applies || entry.side !== side || entry.as || (entry.expiresAt !== null && timestamp >= entry.expiresAt)) continue;
    if (!comesFrom(entry.from, from)) continue;
    if (entry.damageType && entry.damageType !== type) continue;
    const amount = (entry.amountAt?.(timestamp) ?? entry.amount) * (entry.critical ? 1 - softened : 1);
    // Nothing makes summoner spells stronger, but a target can still take less damage from them.
    if (from !== "summoner" || entry.everything || amount < 0) multiplier *= 1 + amount;
  }
  return multiplier;
}

const multiplied = (damage: DamageVector, state: EffectRuntimeState, applies: "dealt" | "taken", side: RuntimeSide, timestamp: number, from?: DamageOrigin) => damageVector(
  damage.physical * runtimeDamageMultiplier(state, applies, side, "physical", timestamp, from),
  damage.magic * runtimeDamageMultiplier(state, applies, side, "magic", timestamp, from),
  damage.true * runtimeDamageMultiplier(state, applies, side, "true", timestamp, from),
);

/** Changes to the damage a side receives. They belong to mitigation, like armor. */
export const applyRuntimeDamageTaken = (damage: DamageVector, state: EffectRuntimeState, side: RuntimeSide, timestamp: number, from?: DamageOrigin) => multiplied(damage, state, "taken", side, timestamp, from);

/** Applies every multiplier on dealt damage, then adds damage that repeats a share of the hit as another type. */
export function applyRuntimeDamageModifiers(damage: DamageVector, state: EffectRuntimeState, side: RuntimeSide, timestamp: number, from?: DamageOrigin) {
  let total = multiplied(damage, state, "dealt", side, timestamp, from);
  for (const entry of state.amplifiers.values()) {
    if (!entry.as || from === "summoner" || entry.side !== side || (entry.expiresAt !== null && timestamp >= entry.expiresAt)) continue;
    total = addDamage(total, packet(entry.as, (entry.damageType ? damage[entry.damageType] : damage.total) * entry.amount));
  }
  return total;
}

/** What is left of one hit after fixed reductions. One without a damage type is spread evenly over the types of the hit. */
export function applyRuntimeFlatReduction(incoming: DamageVector, state: EffectRuntimeState, side: RuntimeSide, overTime = false) {
  let damage = incoming;
  const amountOf = (entry: { amount: number; overTimeShare?: number }) => entry.amount * (overTime ? entry.overTimeShare ?? 1 : 1);
  for (const entry of state.flatReductions.values()) {
    const { side: owner, damageType: type, maximumShare } = entry;
    if (owner !== side || !type) continue;
    const kept = { ...damage, [type]: damage[type] - Math.min(amountOf(entry), damage[type] * maximumShare) };
    damage = damageVector(kept.physical, kept.magic, kept.true);
  }
  let left = damage.total;
  for (const entry of state.flatReductions.values()) if (entry.side === side && !entry.damageType) left -= Math.min(amountOf(entry), damage.total * entry.maximumShare);
  const share = damage.total > 0 ? Math.max(0, left) / damage.total : 1;
  return share === 1 ? damage : damageVector(damage.physical * share, damage.magic * share, damage.true * share);
}

export function applyRuntimeResistanceModifiers(base: ResolvedStats, state: EffectRuntimeState, side: RuntimeSide, timestamp: number) {
  let next = { ...base };
  for (const entry of state.resistanceModifiers.values()) {
    if (entry.side !== side || timestamp < entry.startsAt || (entry.expiresAt !== null && timestamp >= entry.expiresAt)) continue;
    const current = next[entry.stat];
    next = { ...next, [entry.stat]: entry.mode === "flat-reduction" ? current - entry.amount : current * (1 - entry.amount) };
  }
  return next;
}
