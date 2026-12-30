import type {
  ActionParameterDefinition, DamageSource, DamageType, EffectCondition, EffectEvent, EffectOperation, EffectProgramDefinition, EffectTemplateId, EffectTriggerDefinition,
  ReviewedEffectComponent, RuntimeStat, ScenarioInputDefinition,
} from "../src/domain/model.ts";
import type { FormulaNode } from "../src/domain/formula.ts";
import { valueReader, type AbilitySource } from "./ability-damage.ts";
import { describeFormula } from "../src/domain/describe-formula.ts";
import { stackThenProc } from "./effect-templates.ts";

/**
 * Shared building blocks for champion passives and for abilities that change later hits. Values use the notation of ability-damage.ts:
 * they are names from the patch data, or patterns that read a number from the in-game text.
 */
type Count = string | RegExp | number;
type Time = Count;
/** "attack" is the hit itself, "onHit" also follows abilities that apply on-hit effects, a letter is one ability. */
/** "summonerBurn" is a summoner spell that deals damage over time. */
export type Moment = "attack" | "onHit" | "ability" | "summon" | "summonerBurn" | "disable" | "step" | "cast" | "Q" | "W" | "E" | "R" | "cast:Q" | "cast:W" | "cast:E" | "cast:R";
type When = {
  on?: Moment[];
  /** A switch per combo step for something the calculator cannot know, such as attacking from behind. */
  option?: string;
  /** A switch on the champion for something decided before the combo. */
  setting?: { /** "{name}" stands for the name of the passive or ability. */ label: string; description: string; startsOn?: boolean; /** Only matters for the champion that takes the damage. */ defensive?: boolean; /** Only matters for the champion that deals it. */ offensive?: boolean };
  when?: EffectCondition[] | ((context: PassiveContext) => EffectCondition[]);
  below?: Count;
  label?: string;
};

export type PassiveContext = {
  key: string;
  name: string;
  value: (text: string | FormulaNode) => FormulaNode;
  number: (from: Count) => number;
  time: (from: Time) => FormulaNode;
  /** Like `time`, for waiting times. Item haste shortens those of items. */
  cooldown: (from: Time) => FormulaNode;
  typeOf: (text: string) => DamageType | undefined;
  hit: (label: string, damageType: DamageType | "adaptive", formula: FormulaNode, critical?: boolean) => EffectOperation;
  /** The stacks a player enters because they are collected during the whole game. */
  collected: FormulaNode;
};
export type PassivePart = {
  /** What a player gets from this part, shown in the passive details. */
  summary: string;
  template: EffectTemplateId;
  triggers: EffectTriggerDefinition[];
  parameters?: Array<{ on: string[]; definition: ActionParameterDefinition }>;
  inputs?: ScenarioInputDefinition[];
  /** Effects that share this name work once, even when two items carry them. */
  unique?: string;
};
export type PassiveFragment = { build: (context: PassiveContext) => PassivePart; rank?: { key: string; ranks: number; free?: number } } | { gap: string } | { aside: string } | { handled: string };

export const literal = (value: number): FormulaNode => ({ type: "literal", value });
export const product = (...nodes: FormulaNode[]): FormulaNode => ({ type: "product", nodes });
export const sum = (...nodes: FormulaNode[]): FormulaNode => ({ type: "sum", nodes });
export const stat = (key: string, coefficient?: number): FormulaNode => ({ type: "stat", key, ...(coefficient === undefined ? {} : { coefficient }) });
export const state = (key: string): FormulaNode => ({ type: "state", key });
export const event = (key: string): FormulaNode => ({ type: "event", key });
export const missingHealth: FormulaNode = { type: "target-stat", key: "missingHealthShare" };
/** The share of critical strikes: 0 or 1 for a chosen result, the critical strike chance when results are averaged. */
export const critShare = event("critShare");
export const critMultiplier: FormulaNode = { type: "event", key: "criticalMultiplier", fallback: 1 };
export const between = (from: FormulaNode, to: FormulaNode, position: FormulaNode, scale: string): FormulaNode => ({ type: "between", from, to, position, scale });

const pascal = (text: string) => text.replace(/[^A-Za-z0-9]+(\w?)/g, (_, letter: string) => letter.toUpperCase()).replace(/^\w/, (letter) => letter.toUpperCase());
export const optionId = (label: string) => `passive${pascal(label)}`;
const moments = (on: Moment[]): Array<{ event: EffectEvent; key?: string }> => on.map((entry) => {
  if (entry === "attack") return { event: "basic-attack-hit" };
  if (entry === "onHit") return { event: "on-hit" };
  if (entry === "ability") return { event: "ability-hit" };
  if (entry === "summon") return { event: "summon-hit" };
  if (entry === "disable") return { event: "crowd-control-hit" };
  if (entry === "step") return { event: "action-start" };
  if (entry === "summonerBurn") return { event: "summoner-cast" };
  if (entry.startsWith("cast")) return { event: "cast", key: entry.split(":")[1] };
  return { event: "ability-hit", key: entry };
});
const actionKeys = (on: Moment[]) => [...new Set(on.filter((entry) => entry !== "summon" && entry !== "summonerBurn").flatMap((entry) => entry === "attack" || entry === "onHit" ? ["AA"] : entry === "step" ? ["AA", "Q", "W", "E", "R"] : entry === "ability" || entry === "cast" || entry === "disable" ? ["Q", "W", "E", "R"] : [entry.split(":").at(-1)!]))];
const named = (context: Pick<PassiveContext, "name">, label: string) => label.replace("{name}", context.name);
export const settingId = (context: Pick<PassiveContext, "key" | "name">, label: string) => `${context.key}:${pascal(named(context, label))}`;
const isAbility = (key: string) => key.startsWith("champion:");
/** One ability slot: that of the champion itself, or of whoever carries the item or rune. */
export const slotIs = (context: Pick<PassiveContext, "key">, slot: string): EffectCondition => isAbility(context.key) ? { type: "source-id", value: `${context.key.slice(0, -1)}${slot}` } : { type: "ability-key", value: slot };
/** Casting this ability, or any ability for a passive. */
const ownCast = (context: PassiveContext): Moment[] => [context.key.endsWith(":P") || !isAbility(context.key) ? "cast" : `cast:${context.key.split(":").at(-1)!}` as Moment];
/** Whether an option of a combo step has this value. */
export const picked = (key: string, value: boolean | string = true): EffectCondition => ({ type: "parameter", key, operator: "eq", value });
export const notPicked = (key: string, value: boolean | number | string = true): EffectCondition => ({ type: "parameter", key, operator: "neq", value });
type End = { on: Moment; when?: EffectCondition[] };
const flagged = (key: string, startsOn = false): EffectCondition => startsOn ? { type: "parameter", key, operator: "neq", value: false } : { type: "parameter", key, operator: "eq", value: true };

/** Only a summoner spell that deals damage over time counts as a hit for runes. */
export const burns: EffectCondition = { type: "event-value", key: "burns", operator: "eq", value: true };

/** The conditions, options and settings every building block shares. */
function gate(context: PassiveContext, { option, ...shared }: When) {
  const name = option && named(context, option);
  const on = shared.on ?? ["attack"];
  const conditions: EffectCondition[] = [
    ...(name ? [flagged(optionId(name))] : []),
    ...(shared.setting ? [flagged(settingId(context, shared.setting.label), shared.setting.startsOn)] : []),
    ...(shared.below === undefined ? [] : [{ type: "target-health" as const, operator: "lt" as const, value: context.number(shared.below) / (shared.below instanceof RegExp ? 100 : 1) }]),
    ...(typeof shared.when === "function" ? shared.when(context) : shared.when ?? []),
  ];
  return {
    conditions,
    parameters: name ? [{ on: actionKeys(on), definition: { id: optionId(name), type: "boolean" as const, label: name, defaultValue: false } }] : [],
    inputs: shared.setting ? [{ id: settingId(context, shared.setting.label), type: "boolean" as const, label: named(context, shared.setting.label), description: shared.setting.description, defaultValue: shared.setting.startsOn ?? false, ...(shared.setting.defensive ? { side: "defender" as const } : shared.setting.offensive ? { side: "attacker" as const } : {}) }] : [],
    triggers: (id: string, priority: number, operations: EffectOperation[], extra: EffectCondition[] = [], at = on): EffectTriggerDefinition[] => moments(at).map(({ event: name, key }, index) => ({
      id: `${context.key}:${id}:${index + 1}`, event: name, priority,
      conditions: [
        ...(name === "cast" || name === "action-start" ? [] : [{ type: "hit" as const, value: true }]),
        ...(key ? [slotIs(context, key)] : []),
        ...(name === "summoner-cast" ? [burns] : []),
        ...conditions, ...extra,
      ],
      operations: structuredClone(operations),
    })),
  };
}
/** Events after damage reach both champions, so these tell whether the owner dealt or took it. */
export const dealing: EffectCondition = { type: "side", value: "attacker" };
export const taking: EffectCondition = { type: "side", value: "defender" };
/** Triggers for one-off shapes that share the usual hit rules. */
export const at = (context: PassiveContext, id: string, on: Moment[], priority: number, operations: EffectOperation[], when: EffectCondition[] = []) => gate(context, { on, when }).triggers(id, priority, operations);
/** The same block at the start of the combo, for effects that are simply there. */
export const opening = (context: PassiveContext, id: string, operations: EffectOperation[], conditions: EffectCondition[]): EffectTriggerDefinition =>
  ({ id: `${context.key}:${id}`, event: "scenario-start", priority: 10, conditions, operations });
const titled = (context: PassiveContext, label?: string) => label && label !== context.name ? `${context.name} - ${label}` : context.name;
const slug = (text: string) => pascal(text).toLowerCase();
const typed = <T extends DamageType | "adaptive">(context: PassiveContext, text: string | FormulaNode, type?: T): T | DamageType => {
  const found = type ?? (typeof text === "string" ? context.typeOf(text) : undefined);
  if (!found) throw new Error(`No damage type is known for ${typeof text === "string" ? text : "a composed value"}`);
  return found;
};

type HitOptions = When & {
  type?: DamageType | "adaptive";
  /** Follows the larger of these two parts of the formula instead of the larger stat. */
  weighs?: { attackDamage: string; abilityPower: string };
  /** More that happens with the same hit. */
  also?: (context: PassiveContext) => EffectOperation[];
  /** Seconds before the damage lands. */
  after?: Time;
  critical?: boolean;
  /** At full missing health the hit deals this instead. */
  to?: string;
  /** Seconds before the target can be affected again. "once" means it does not return on its own. */
  cooldown?: Time | "once";
  /** Added to the cooldown, such as a time the player enters. */
  extraWait?: (context: PassiveContext) => FormulaNode;
  /** Later ticks of abilities count as hits too. */
  onTicks?: boolean;
  /** Attacks or abilities that shorten the cooldown. */
  refund?: { on: Moment[]; by: Time };
  /** A switch for hits that ignore the cooldown, such as a second target. */
  again?: string;
  /** A number per combo step that multiplies the damage, such as minions that hit. */
  times?: { label: string; max: Count; start?: number };
  /** The hit applies on-hit effects again. */
  onHitAgain?: boolean;
  /** Checked before this hit adds its own stacks. */
  early?: boolean;
};

/** Bonus damage on a hit, every time or once per cooldown. */
export const bonus = (text: string | ((context: PassiveContext) => FormulaNode), options: HitOptions = {}): PassiveFragment => ({ build: (context) => {
  const label = titled(context, options.label);
  const shared = gate(context, options);
  const on = options.on ?? ["attack"];
  const id = `bonus-${slug(options.label ?? options.option ?? options.setting?.label ?? "main")}`;
  const base = typeof text === "string" ? context.value(text) : text(context);
  const scaled = options.to ? between(base, context.value(options.to), missingHealth, "target missing health") : base;
  const times = options.times;
  const formula = times ? product(scaled, { type: "input", key: optionId(times.label), fallback: times.start ?? 0 }) : scaled;
  const damageType = typed(context, typeof text === "string" ? text : formula, options.type);
  const weights = options.weighs && { attackDamage: context.number(options.weighs.attackDamage), abilityPower: context.number(options.weighs.abilityPower), tie: "magic" as const };
  const operations: EffectOperation[] = [
    options.after !== undefined ? { type: "schedule-damage", label, damageType, formula, formulaLabel: describeFormula(formula), delay: context.time(options.after), ...(weights ? { adaptive: weights } : {}) }
      : weights ? { type: "damage", label, damageType, formula, formulaLabel: describeFormula(formula), adaptive: weights } : context.hit(label, damageType, formula, options.critical),
    ...(options.also?.(context) ?? []),
    ...(options.onHitAgain ? [{ type: "repeat-on-hit" as const, label: `${label} On-Hit` }] : []),
  ];
  const parameters = [...shared.parameters];
  if (times) parameters.push({ on: actionKeys(on), definition: { id: optionId(times.label), type: "number", label: times.label, min: 0, max: Math.floor(context.number(times.max)), step: 1, defaultValue: times.start ?? 0 } as never });
  const cooldownKey = `${id}-cooldown`;
  const block: EffectOperation = { type: "set-state", key: cooldownKey, value: literal(1), ...(options.cooldown === undefined || options.cooldown === "once" ? {} : { duration: options.extraWait ? sum(context.cooldown(options.cooldown), options.extraWait(context)) : context.cooldown(options.cooldown) }), label: `${label} Cooldown` };
  const waiting: EffectCondition = { type: "state-active", key: cooldownKey };
  const triggers = options.cooldown === undefined ? shared.triggers(id, options.early ? 8 : 20, operations) : [
    // The switch is checked first, so one hit never counts twice.
    ...(options.again ? shared.triggers(`${id}-again`, 18, operations, [waiting, flagged(optionId(options.again))]) : []),
    ...shared.triggers(id, 20, [...operations, block], [{ type: "state-inactive", key: cooldownKey }]),
    ...(options.onTicks ? [{ id: `${context.key}:${id}-tick`, event: "after-damage" as const, priority: 20, conditions: [dealing, { type: "event-value" as const, key: "tick", operator: "gte" as const, value: 1 }, { type: "state-inactive" as const, key: cooldownKey }, ...shared.conditions], operations: structuredClone([...operations, block]) }] : []),
    ...(options.refund ? shared.triggers(`${id}-refund`, 15, [{ type: "extend-state", key: cooldownKey, duration: product(context.time(options.refund.by), literal(-1)), label: `${label} Cooldown` }], [waiting], options.refund.on) : []),
  ];
  if (options.again) parameters.push({ on: actionKeys(on), definition: { id: optionId(options.again), type: "boolean", label: options.again, defaultValue: false } });
  return { summary: `${label}: ${describeFormula(formula)}`, template: options.cooldown === undefined ? "on-hit" : "limited-attack-state", triggers, parameters, inputs: shared.inputs };
} });

/** The files rarely say how often such damage ticks, so the total is spread over half seconds. */
const TICK_SECONDS = 0.5;
const spread = (context: PassiveContext, label: string, damageType: DamageType, formula: FormulaNode, over: Time): EffectOperation => {
  const seconds = context.number(over);
  const ticks = Math.max(1, Math.round(seconds / TICK_SECONDS));
  return { type: "schedule-damage", label, damageType, formula, formulaLabel: `${describeFormula(formula)} over ${seconds} seconds`, delay: literal(seconds / ticks), tickCount: literal(ticks), tickInterval: literal(seconds / ticks) };
};

type StackOptions = When & {
  need: Count;
  also?: (context: PassiveContext) => EffectOperation[];
  within?: Time;
  releaseOn?: Moment[];
  type?: DamageType | "adaptive";
  critical?: boolean;
  cooldown?: Time;
  /** Waits this long before the damage lands. */
  after?: Time;
  /** Spreads the damage over this long. */
  over?: Time;
  /** The strike applies on-hit effects again. */
  onHitAgain?: boolean;
  refreshOn?: Moment[];
  /** The time runs from the first hit instead of starting again with each one. */
  fixed?: boolean;
};
/** Damage after a number of hits, by the last of them or by a later hit that uses the stacks up. */
export const everyHits = (text: string | ((context: PassiveContext) => FormulaNode), options: StackOptions): PassiveFragment => ({ build: (context) => {
  const label = titled(context, options.label);
  const shared = gate(context, options);
  const key = `stacks-${slug(options.label ?? "main")}`;
  const formula = typeof text === "string" ? context.value(text) : text(context);
  const damageType = typed(context, typeof text === "string" ? text : formula, options.type);
  const source = (on: Moment[]) => moments(on).map(({ event: name, key: ability }) => ({ event: name, conditions: [...(ability ? [slotIs(context, ability)] : []), ...shared.conditions] }));
  const duration = options.within === undefined ? undefined : context.time(options.within);
  return {
    summary: `${label}: ${describeFormula(formula)}`, template: options.releaseOn ? "mark-and-consume" : "stacking-proc", parameters: shared.parameters, inputs: shared.inputs,
    triggers: [
      ...stackThenProc({
        id: `${context.key}:${key}`, key, label, required: context.number(options.need), duration, ...(options.fixed ? { timer: "fixed" as const } : {}),
        buildOn: source(options.on ?? ["attack"]), ...(options.releaseOn ? { releaseOn: source(options.releaseOn) } : {}),
        ...(options.cooldown === undefined ? {} : { cooldown: { key: `${key}-cooldown`, seconds: context.cooldown(options.cooldown) } }),
        operations: [
          options.over !== undefined ? spread(context, label, damageType as DamageType, formula, options.over) : options.after === undefined
            ? context.hit(label, damageType, formula, options.critical)
            : { type: "schedule-damage", label, damageType, formula, formulaLabel: describeFormula(formula), delay: context.time(options.after) },
          ...(options.also?.(context) ?? []),
          ...(options.onHitAgain ? [{ type: "repeat-on-hit" as const, label: `${label} On-Hit` }] : []),
        ],
      }),
      ...(options.refreshOn && duration ? shared.triggers(`${key}-refresh`, 12, [{ type: "increment-state", key, amount: literal(0), duration, label: `${label} Stack` }], [{ type: "state-active", key }], options.refreshOn) : []),
    ],
  };
} });

type ChargeOptions = When & {
  /** Charges one cast gives, and the most that can be held. */
  gives?: Count;
  max?: Count;
  within?: Time;
  type?: DamageType;
  critical?: boolean;
  /** The damage takes the place of the attack instead of adding to it. */
  replaces?: boolean;
  /** The attack that takes its place does not apply on-hit effects. */
  withoutOnHit?: boolean;
  /** The same, for an attack that deals several damage types. */
  parts?: (context: PassiveContext) => Array<{ damageType: DamageType; formula: FormulaNode; critical?: boolean }>;
  /** The attack takes away the shields of the target first. */
  destroysShields?: boolean;
  /** Extra strikes of the same attack that apply on-hit effects again. */
  strikes?: Count;
  /** One attack uses every charge at once. */
  allAtOnce?: boolean;
  onHitAgain?: boolean;
  attackSpeed?: string | RegExp;
  /** Checked on the cast only, such as the chosen version of the ability. */
  castWhen?: EffectCondition[];
  /** Checked on the hit only, such as an option of the attack. */
  hitWhen?: EffectCondition[];
  /** Hits only use the charge from this long after the cast. */
  readyAfter?: Time;
  /** Hits that use a charge. Attacks when left out. */
  usedBy?: Moment[];
  /** Every use restarts the time left for the other charges. */
  refreshes?: boolean;
  /** Only the attack that uses the last charge deals this. */
  onlyLast?: boolean;
  /** Casts that take the charges away. */
  endedBy?: End[];
  /** A switch per attack that gives the charge back. */
  returns?: { label: string; startsOn: boolean };
};
/** Attacks that are stronger after using an ability. */
export const afterCast = (text: string | ((context: PassiveContext) => FormulaNode) | null, options: ChargeOptions = {}): PassiveFragment => ({ build: (context) => {
  const label = titled(context, options.label);
  const shared = gate(context, { ...options, on: undefined });
  const key = `charges-${slug(options.label ?? "main")}`;
  const gives = context.number(options.gives ?? 1);
  const single = text === null ? null : typeof text === "string" ? context.value(text) : text(context);
  const formula = single && options.allAtOnce ? product(single, state(key)) : single;
  const damageType = formula ? typed<DamageType>(context, typeof text === "string" ? text : formula, options.type) : undefined;
  const parts = options.parts?.(context);
  const operations: EffectOperation[] = parts ? [{ type: "replace-attack", label, formulaLabel: parts.map((part) => `${describeFormula(part.formula)} ${part.damageType}`).join(" + "), parts: parts.map(({ critical, ...part }) => ({ ...part, ...(critical ? { critical: "attack" as const } : {}) })) }]
    : !formula || !damageType ? [] : options.replaces
    ? [{ type: "replace-attack", label, formulaLabel: describeFormula(formula), parts: [{ damageType, formula, ...(options.critical ? { critical: "attack" as const } : {}) }], ...(options.withoutOnHit ? { withoutOnHit: true } : {}) }]
    : [context.hit(label, damageType, formula, options.critical)];
  const usedBy = options.usedBy ?? ["attack"];
  const duration = options.within === undefined ? undefined : context.time(options.within);
  const use = [
    ...(options.destroysShields ? [{ type: "destroy-shields" as const, label: `${label} Breaks Shields` }] : []),
    ...Array.from({ length: options.strikes === undefined ? 0 : context.number(options.strikes) - 1 }, () => ({ type: "repeat-on-hit" as const, label: `${label} On-Hit` })),
    ...(options.onHitAgain ? [{ type: "repeat-on-hit" as const, label: `${label} On-Hit` }] : []),
    options.allAtOnce ? { type: "consume-state" as const, key, label: `${label} Charges Used` } : { type: "decrement-state" as const, key, amount: literal(1), ...(options.refreshes && duration ? { refreshDuration: duration } : {}), label: `${label} Charge Used` },
  ];
  const held: EffectCondition = { type: "state-active", key };
  const hitWhen: EffectCondition[] = [...(options.hitWhen ?? []), ...(options.readyAfter === undefined ? [] : [{ type: "state-value" as const, key: `since:${key}`, operator: "gte" as const, value: context.number(options.readyAfter as Count) }])];
  const last: EffectCondition = { type: "state-value", key, operator: "lt", value: 2 };
  const back = options.returns;
  const speed = options.attackSpeed === undefined ? null : typeof options.attackSpeed === "string" ? context.value(options.attackSpeed) : literal(context.number(options.attackSpeed) / 100);
  return {
    summary: [formula && `${label}: ${describeFormula(formula)}`, speed && `${label} attack speed: ${describeFormula(speed, true)}`].filter(Boolean).join(". "),
    template: "arm-next-hit", inputs: shared.inputs,
    parameters: [...shared.parameters, ...(back ? [{ on: actionKeys(usedBy), definition: { id: optionId(back.label), type: "boolean" as const, label: back.label, defaultValue: back.startsOn } }] : [])],
    triggers: [
      ...(speed ? [opening(context, `${key}-speed`, [{ type: "stat-modifier", key: `${key}-speed`, stat: "attackSpeed", mode: "percent", formula: speed, activeWhileState: key, label: `${label} Attack Speed` }], [])] : []),
      ...shared.triggers(`${key}-gain`, 10, [{
        type: "increment-state", key, amount: literal(gives), maximum: literal(context.number(options.max ?? options.gives ?? 1)),
        ...(duration ? { duration } : {}), label: `${label} Charges`,
      }], options.castWhen ?? [], options.on ?? ownCast(context)),
      ...(options.endedBy ?? []).flatMap((end, index) => shared.triggers(`${key}-end-${index + 1}`, 5, [{ type: "consume-state", key, label: `${label} Ended` }], [held, ...(end.when ?? [])], [end.on])),
      // The last charge is spent after its damage, which has the higher priority.
      ...(options.onlyLast ? shared.triggers(`${key}-last`, 19, operations, [held, last, ...hitWhen], usedBy) : []),
      ...(back ? shared.triggers(`${key}-return`, 20, [...operations, { type: "increment-state", key, amount: literal(0), ...(duration ? { duration } : {}), label: `${label} Returned` }], [held, flagged(optionId(back.label), back.startsOn)], usedBy) : []),
      ...shared.triggers(`${key}-use`, back ? 21 : 20, options.onlyLast ? use : [...operations, ...use], [held, ...hitWhen, ...(back ? [{ type: "parameter" as const, key: optionId(back.label), operator: back.startsOn ? "eq" as const : "neq" as const, value: !back.startsOn }] : [])], usedBy),
    ],
  };
} });

type BurnOptions = When & {
  over: Time;
  /** Seconds between ticks. Without a value from the files the total is spread over half-second ticks. */
  every?: Time;
  ticks?: Count;
  stacks?: Count;
  /** Damage starts at this many stacks instead of growing with each one. */
  from?: Count;
  /** Every stack after the first adds this share of the first. */
  share?: string;
  /** Already multiplied by the seconds it lasts. */
  perSecond?: boolean;
  type?: DamageType;
  cooldown?: Time;
  again?: string;
  /** Ticks this long after the burn began deal this share more. */
  grows?: { after: Count; by: string };
};
/** Damage over time that is refreshed by new hits. */
export const burn = (text: string, options: BurnOptions): PassiveFragment => ({ build: (context) => {
  const label = titled(context, options.label);
  const shared = gate(context, options);
  const key = `burn-${slug(options.label ?? "main")}`;
  const seconds = context.number(options.over);
  const ticks = options.ticks === undefined ? Math.max(1, Math.round(seconds / context.number(options.every ?? TICK_SECONDS))) : context.number(options.ticks);
  const maximum = context.number(options.stacks ?? options.from ?? 1);
  const growth = options.from !== undefined || maximum === 1 ? null
    : options.share ? sum(literal(1), product(context.value(options.share), sum(state(key), literal(-1)))) : state(key);
  const base = context.value(text);
  const formula = product(base, ...(options.perSecond ? [literal(seconds)] : []), ...(growth ? [growth] : []));
  const operations: EffectOperation[] = [{
    type: "schedule-damage", label, damageType: typed(context, text, options.type), formula, formulaLabel: `${describeFormula(product(base, literal(options.perSecond ? seconds : 1)))} over ${seconds} seconds${growth ? " per stack count" : ""}`,
    delay: literal(seconds / ticks), tickCount: literal(ticks), tickInterval: literal(seconds / ticks), replaceKey: key, keepTicks: true,
    ...(options.grows ? { grows: { state: key, after: context.number(options.grows.after), share: context.number(options.grows.by) } } : {}),
  }];
  const cooldownKey = `${key}-cooldown`;
  const ready: EffectCondition[] = options.cooldown === undefined ? [] : [{ type: "state-inactive", key: cooldownKey }];
  const stack = (extra: EffectCondition[], id: string, priority: number) => [
    ...shared.triggers(`${id}-stack`, priority, [{ type: "increment-state", key, amount: literal(1), maximum: literal(maximum), duration: literal(seconds), label: `${label} Stacks` }], extra),
    ...shared.triggers(`${id}-tick`, priority + 1, [...operations, ...(options.cooldown === undefined ? [] : [{ type: "set-state" as const, key: cooldownKey, value: literal(1), duration: context.cooldown(options.cooldown), label: `${label} Cooldown` }])],
      [...extra, { type: "state-value", key, operator: "gte", value: options.from === undefined ? 1 : context.number(options.from) }]),
  ];
  return {
    summary: `${label}: ${describeFormula(base)}${options.perSecond ? " per second" : ""} over ${seconds} seconds${maximum > 1 && options.from === undefined ? `, up to ${maximum} stacks` : ""}`,
    template: "scheduled-damage", inputs: shared.inputs,
    parameters: [...shared.parameters, ...(options.again ? [{ on: actionKeys(options.on ?? ["attack"]), definition: { id: optionId(options.again), type: "boolean" as const, label: options.again, defaultValue: false } }] : [])],
    triggers: [...(options.again ? stack([{ type: "state-active", key: cooldownKey }, flagged(optionId(options.again))], `${key}-again`, 14) : []), ...stack(ready, key, 16)],
  };
} });

type GainOptions = When & {
  mode?: "flat" | "percent";
  /** Seconds the bonus lasts after the hit that gives it. */
  within?: Time;
  stacks?: Count;
  /** A bonus from before the fight that ends this long after the first damage taken. */
  fades?: Time;
  fromBase?: boolean;
  /** Only while this state is held by another part. */
  whileState?: string;
  /** Hits that make a bonus with a duration last longer, up to that duration. The state tells other parts that it holds. */
  longer?: { state: string; on: Moment[]; by: (context: PassiveContext) => FormulaNode; when?: EffectCondition[] };
  /** Follows from other stats, so it is worked out after all of them. */
  last?: boolean;
  /** Changes the stat of the other champion. */
  opponent?: boolean;
  /** Raises base health instead of bonus health. */
  asBase?: boolean;
};
const statNames: Record<RuntimeStat, string> = {
  attackDamage: "attack damage", abilityPower: "ability power", armor: "armor", magicResist: "magic resist", attackSpeed: "attack speed", adaptiveForce: "adaptive force",
  maxHealth: "max health", mana: "mana", critChance: "critical strike chance", critDamage: "critical strike damage", lethality: "lethality", percentArmorPen: "armor penetration",
  percentMagicPen: "magic penetration", percentBonusArmorPen: "bonus armor penetration", criticalBonusArmorPen: "bonus armor penetration of critical strikes", healthLimit: "health limit",
  abilityHaste: "ability haste", basicHaste: "basic ability haste", ultimateHaste: "ultimate haste", healShieldPower: "heal and shield power",
};
const shareStats: RuntimeStat[] = ["attackSpeed", "critChance", "critDamage", "percentArmorPen", "percentMagicPen", "percentBonusArmorPen", "criticalBonusArmorPen", "healthLimit", "healShieldPower"];
/** A stat bonus: always, while a setting is on, or for a time after a hit or cast. */
export const gain = (stat: RuntimeStat, text: string | ((context: PassiveContext) => FormulaNode), options: GainOptions = {}): PassiveFragment => ({ build: (context) => {
  const mode = options.mode ?? (stat === "attackSpeed" ? "percent" : "flat");
  const shared = gate(context, options);
  const id = `gain-${stat.toLowerCase()}${options.setting ? `-${slug(options.setting.label)}` : ""}${options.label ? `-${slug(options.label)}` : ""}`;
  const label = `${titled(context, options.label)} ${statNames[stat].replace(/^\w/, (letter) => letter.toUpperCase())}`;
  const single = typeof text === "string" ? context.value(text) : text(context);
  const formula = options.stacks === undefined ? single : product(single, state(id));
  const duration = options.within === undefined ? undefined : context.time(options.within);
  const modifier: EffectOperation = {
    type: "stat-modifier", key: id, stat, mode, formula, label, ...(options.fromBase ? { fromBase: true } : {}), ...(options.asBase ? { asBase: true } : {}), ...(options.opponent ? { opponent: true } : {}), ...(options.last ? { last: true } : {}),
    ...(options.stacks !== undefined ? { activeWhileState: id } : options.longer ? { activeWhileState: options.longer.state } : options.whileState ? { activeWhileState: options.whileState } : {}),
  };
  const { longer } = options;
  const operations: EffectOperation[] = longer ? [{ type: "set-state", key: longer.state, scope: "participant", value: literal(1), duration, label: `${label} Active` }, modifier] : options.stacks === undefined ? [{ ...modifier, ...(duration ? { duration } : {}) }] : [
    { type: "increment-state", key: id, amount: literal(1), maximum: literal(context.number(options.stacks)), ...(duration ? { duration } : {}), label: `${label} Stacks` }, modifier,
  ];
  const triggers = options.on ? shared.triggers(id, 12, operations) : [opening(context, id, operations, shared.conditions)];
  if (longer) triggers.push(...at(context, `${id}-longer`, longer.on, 15, [{ type: "extend-state", key: longer.state, scope: "participant", duration: longer.by(context), atMost: duration, label: `${label} Extended` }], longer.when));
  if (options.fades !== undefined) triggers.push(
    { ...opening(context, `${id}-held`, [{ type: "set-state", key: `${id}-held`, scope: "participant", value: literal(1), label: `${label} Active` }], shared.conditions) },
    { id: `${context.key}:${id}-fade`, event: "after-damage", priority: 10, conditions: [{ type: "hit", value: true }, { type: "state-active", key: `${id}-held`, scope: "participant" }], operations: [
      { ...modifier, duration: context.time(options.fades) }, { type: "consume-state", key: `${id}-held`, scope: "participant", label: `${label} Fading` },
    ] },
  );
  return { summary: `${label}: ${describeFormula(single, mode === "percent" || shareStats.includes(stat))}${options.stacks === undefined ? "" : ` per stack, up to ${context.number(options.stacks)}`}`, template: "timed-stat-modifier", triggers, parameters: shared.parameters, inputs: shared.inputs };
} });

/** Changes all damage the champion deals or takes. The amount is a share such as 0.1. */
export const multiplier = (amount: string | ((context: PassiveContext) => FormulaNode), options: When & { applies?: "dealt" | "taken"; reduces?: boolean; damage?: DamageType; as?: DamageType; /** Only damage from these sources. */ from?: Array<DamageSource | "basic">; /** Counts as a critical strike. */ critical?: boolean; /** Worked out again for every hit. */ live?: boolean; /** Also adds to summoner spells. */ everything?: boolean; within?: Time; fades?: Time; oncePerCombo?: boolean } = {}): PassiveFragment => ({ build: (context) => {
  const label = titled(context, options.label);
  const shared = gate(context, options);
  const base = typeof amount === "string" ? context.value(amount) : amount(context);
  const operation: EffectOperation = {
    type: "damage-amplifier", key: `multiplier${options.damage ? `-${options.damage}` : ""}`, formula: options.reduces ? product(base, literal(-1)) : base, label,
    ...(options.applies ? { applies: options.applies } : {}), ...(options.damage ? { damageType: options.damage } : {}), ...(options.as ? { as: options.as } : {}), ...(options.from ? { from: options.from } : {}), ...(options.live ? { live: true } : {}), ...(options.critical ? { critical: true } : {}), ...(options.everything ? { everything: true } : {}),
  };
  const timed: EffectOperation = { ...operation, ...(options.within === undefined ? {} : { duration: context.time(options.within) }) };
  const held = "multiplier-held";
  const id = operation.key;
  const triggers = options.on ? shared.triggers(id, 5, [timed]) : options.oncePerCombo
    ? [{ id: `${context.key}:${id}`, event: "action-start" as const, priority: 5, conditions: [{ type: "hit" as const, value: true }, { type: "state-inactive" as const, key: held, scope: "participant" as const }, ...shared.conditions], operations: [timed, { type: "set-state" as const, key: held, scope: "participant" as const, value: literal(1), label: `${label} Started` }] }]
    : [opening(context, id, [timed, ...(options.fades === undefined ? [] : [{ type: "set-state" as const, key: held, scope: "participant" as const, value: literal(1), label: `${label} Ready` }])], shared.conditions)];
  if (options.fades !== undefined) triggers.push({ id: `${context.key}:${id}-fade`, event: "after-damage", priority: 10, conditions: [{ type: "hit", value: true }, { type: "state-active", key: held, scope: "participant" }], operations: [
    { ...operation, duration: context.time(options.fades) }, { type: "consume-state", key: held, scope: "participant", label: `${label} Used` },
  ] });
  return { summary: `${label}: ${describeFormula(base, true)} ${options.reduces ? "less" : "extra"} ${options.damage ? `from ${options.damage} ` : ""}damage${options.as ? ` as ${options.as} damage` : ""}`, template: "conditional-amplifier", triggers, parameters: shared.parameters, inputs: shared.inputs };
} });

/** A shield the target brings into the fight, or gains when its health drops. */
export const guard = (text: string | ((context: PassiveContext) => FormulaNode), options: { setting?: When["setting"]; belowOwnHealth?: Count; lasts?: Time; cooldown?: Time; /** Absorbs this damage type only. */ against?: DamageType; /** Comes just before the damage that would bring health below the limit, instead of after it. */ saves?: boolean; /** Seconds at full strength before the shield fades away. */ fadesAfter?: Count; after?: { magic?: boolean; physical?: boolean } }): PassiveFragment => ({ build: (context) => {
  const shared = gate(context, { setting: options.setting && { ...options.setting, defensive: true } });
  const formula = typeof text === "string" ? context.value(text) : text(context);
  const own = options.setting?.label.includes("{name}") ? named(context, options.setting.label) : context.name;
  const shieldName = / shield$/i.test(own) ? own : `${own} Shield`;
  const shield: EffectOperation = {
    type: "shield", label: shieldName, formula, ...(options.against ? { damageType: options.against } : {}), ...(options.lasts === undefined ? {} : { duration: context.time(options.lasts) }), ...(options.fadesAfter === undefined ? {} : { fadesAfter: context.number(options.fadesAfter) }),
    ...(options.cooldown === undefined ? {} : { lockoutKey: "guard-lockout", lockoutDuration: context.cooldown(options.cooldown) }),
  };
  const kinds: EffectCondition[] = (["magic", "physical"] as const).filter((kind) => options.after?.[kind] || (options.saves && options.against === kind)).map((key) => ({ type: "event-value", key, operator: "eq", value: true }));
  const single = (event: EffectEvent, conditions: EffectCondition[]): EffectTriggerDefinition[] => [{ id: `${context.key}:guard-${event}`, event, priority: 10, conditions: [...conditions, ...kinds], operations: [structuredClone(shield)] }];
  const triggers = options.after ? single("after-damage", [taking]) : options.saves && options.belowOwnHealth !== undefined
    ? single("incoming-damage", [{ type: "event-value", key: "healthAfter", operator: "lt", value: context.number(options.belowOwnHealth) }])
    : options.belowOwnHealth === undefined ? [opening(context, "guard", [shield], shared.conditions)] : (["before-damage", "after-damage"] as const).map((name): EffectTriggerDefinition => ({
    id: `${context.key}:guard-${name}`, event: name, priority: 10, conditions: [{ type: "own-health", operator: "lt", value: context.number(options.belowOwnHealth!) }], operations: [structuredClone(shield)],
  }));
  return { summary: `${shieldName}: ${describeFormula(formula)}`, template: "shield-with-lockout", triggers, inputs: shared.inputs };
} });

/** Damage that takes the place of the plain attack. */
export const replaceAttack = (parts: (context: PassiveContext) => Array<{ damageType: DamageType; formula: FormulaNode; critical?: boolean }>, options: When & { every?: Count; cooldown?: Time; refund?: { on: Moment[]; by: Time }; within?: Time; parameters?: (context: PassiveContext) => ActionParameterDefinition[]; /** The share of the damage of on-hit effects it applies. */ onHit?: Count } = {}): PassiveFragment => ({ build: (context) => {
  const label = titled(context, options.label);
  const shared = gate(context, options);
  const built = parts(context);
  const id = `attack-${slug(options.label ?? options.option ?? "main")}`;
  const text = built.map((part) => `${describeFormula(part.formula)} ${part.damageType}`).join(" + ");
  const operation: EffectOperation = { type: "replace-attack", label, formulaLabel: text, parts: built.map(({ critical, ...part }) => ({ ...part, ...(critical ? { critical: "attack" as const } : {}) })), ...(options.onHit === undefined ? {} : { onHitShare: context.number(options.onHit) }) };
  let triggers: EffectTriggerDefinition[];
  if (options.every !== undefined) triggers = stackThenProc({
    id: `${context.key}:${id}`, key: id, label, required: context.number(options.every), ...(options.within === undefined ? {} : { duration: context.time(options.within) }),
    buildOn: [{ event: "basic-attack-hit", conditions: shared.conditions }], operations: [operation],
  });
  else if (options.cooldown !== undefined) triggers = [
    ...shared.triggers(id, 20, [operation, { type: "set-state", key: `${id}-cooldown`, value: literal(1), duration: context.time(options.cooldown), label: `${label} Cooldown` }], [{ type: "state-inactive", key: `${id}-cooldown` }]),
    ...(options.refund ? shared.triggers(`${id}-refund`, 15, [{ type: "extend-state", key: `${id}-cooldown`, duration: product(context.time(options.refund.by), literal(-1)), label: `${label} Cooldown` }], [{ type: "state-active", key: `${id}-cooldown` }], options.refund.on) : []),
  ];
  else triggers = shared.triggers(id, 20, [operation]);
  return { summary: `${label} replaces the attack: ${text}`, template: "attack-cycle", triggers, inputs: shared.inputs, parameters: [...shared.parameters, ...(options.parameters?.(context) ?? []).map((definition) => ({ on: ["AA"], definition }))] };
} });

/** A number the player enters, such as stacks collected during the game. Values read it as their stack count. */
export const enter = (label: string, description: string, options: { max?: Count; step?: number; id?: string; defensive?: boolean } = {}): PassiveFragment => ({ build: (context) => ({
  summary: "", template: "timed-stat-modifier", triggers: [],
  inputs: [{ id: options.id ? settingId(context, options.id) : (context.collected as { key: string }).key, type: "number", label, description, min: 0, ...(options.max === undefined ? {} : { max: context.number(options.max) }), step: options.step ?? 1, defaultValue: 0, ...(options.defensive ? { side: "defender" } : {}) } as ScenarioInputDefinition],
}) });
export const entered = (context: PassiveContext, id: string, coefficient?: number): FormulaNode => ({ type: "input", key: settingId(context, id), ...(coefficient === undefined ? {} : { coefficient }), fallback: 0 });

/** Kills the target when a hit leaves it below an amount of health. Without a time it only counts for that hit. */
export const finisher = (amount: (context: PassiveContext) => FormulaNode, options: When & { lasts?: Time; /** Counts for all damage from then on. */ stays?: boolean } = {}): PassiveFragment => ({ build: (context) => {
  const label = titled(context, options.label ?? "Finisher");
  const shared = gate(context, options);
  const formula = amount(context);
  return {
    summary: `${label}: kills below ${describeFormula(formula)}`, template: "on-hit", parameters: shared.parameters, inputs: shared.inputs,
    triggers: shared.triggers("finisher", 30, [{ type: "execute", key: "finisher", label, formula, ...(options.stays ? { stays: true } : {}), ...(options.lasts === undefined ? {} : { duration: context.time(options.lasts) }) }]),
  };
} });

/**
 * Pets that attack on their own once the champion has hit the target. Their hits between two steps
 * are counted at the start of the next step. The first comes one attack after the fight starts.
 */
export const pets = (damage: string, options: { label: string; description: string; max: Count; start?: number; type: DamageType; speed: (context: PassiveContext) => FormulaNode; count?: (context: PassiveContext, chosen: FormulaNode) => FormulaNode; startOn?: Moment[]; boost?: { on: Moment[]; lasts: Time; by: string | ((context: PassiveContext) => FormulaNode) } }): PassiveFragment => ({ build: (context) => {
  const id = settingId(context, options.label);
  const chosen: FormulaNode = { type: "input", key: id, fallback: options.start ?? 0 };
  const count = options.count ? options.count(context, chosen) : chosen;
  const whole: FormulaNode = { type: "floor", node: state("pet-clock") };
  const boosted = options.boost ? sum(literal(1), product(sum(typeof options.boost.by === "string" ? context.value(options.boost.by) : options.boost.by(context), literal(-1)), { type: "clamp", node: state("pet-boost"), min: 0, max: 1 })) : null;
  const single = context.value(damage);
  const active: EffectCondition = { type: "state-active", key: "pets-active" };
  const raw = (name: string, priority: number, conditions: EffectCondition[], operations: EffectOperation[]): EffectTriggerDefinition => ({ id: `${context.key}:${name}`, event: "time-advanced", priority, conditions, operations });
  return {
    summary: `${options.label}: ${describeFormula(single)} per hit${options.boost ? ", more after an ability" : ""}, attacking on their own`, template: "automatic-attack-sequence",
    inputs: [{ id, type: "number", label: options.label, description: options.description, min: 0, max: Math.floor(context.number(options.max)), step: 1, defaultValue: options.start ?? 0, side: "attacker" }],
    triggers: [
      raw("pets-clock", 10, [active], [{ type: "increment-state", key: "pet-clock", amount: product(event("elapsed"), options.speed(context)), label: `${options.label} Attack Timer` }]),
      raw("pets-hit", 11, [active, { type: "state-value", key: "pet-clock", operator: "gte", value: 1 }], [
        context.hit(options.label, options.type, product(whole, count, single, ...(boosted ? [boosted] : []))),
        { type: "set-state", key: "pet-clock", value: sum(state("pet-clock"), product(whole, literal(-1))), label: `${options.label} Attack Timer` },
      ]),
      ...at(context, "pets-start", ["attack", "ability", ...(options.startOn ?? [])], 40, [{ type: "set-state", key: "pets-active", value: literal(1), label: `${options.label} Active` }], [{ type: "state-inactive", key: "pets-active" }]),
      ...(options.boost ? at(context, "pets-boost", options.boost.on, 10, [{ type: "set-state", key: "pet-boost", value: literal(1), duration: context.time(options.boost.lasts), label: `${options.label} Boost` }]) : []),
    ],
  };
} });

/** A pet or clone that an ability calls. It attacks on its own until the last step, unless the switch on that step is off. */
export const summon = (options: {
  key: string; label: string; type: DamageType; damage: (context: PassiveContext) => FormulaNode;
  /** Attacks per second. */
  rate: (context: PassiveContext) => FormulaNode;
  after?: (context: PassiveContext) => FormulaNode; lasts?: Time | ((context: PassiveContext) => FormulaNode); onHit?: (context: PassiveContext) => FormulaNode; copies?: boolean; basic?: boolean; pausedBy?: string;
  /** How many of them hit the target, instead of a plain switch. */
  count?: { label: string; max: Count };
  also?: (context: PassiveContext) => EffectOperation[];
}): PassiveFragment => ({ build: (context) => {
  const single = options.damage(context);
  const id = optionId(options.count?.label ?? `${options.label} Attacks`);
  const max = options.count ? context.number(options.count.max) : 0;
  const formula = options.count ? product(single, { type: "input", key: id, fallback: max }) : single;
  const definition: ActionParameterDefinition = options.count ? { id, type: "number", label: options.count.label, min: 0, max, step: 1, defaultValue: max } : { id, type: "boolean", label: `${options.label} Attacks`, defaultValue: true };
  return {
    summary: `${options.label}: ${describeFormula(single)} per hit, attacking on its own until the last step`, template: "automatic-attack-sequence",
    parameters: [{ on: [context.key.split(":").at(-1)!], definition }],
    triggers: at(context, `summon-${options.key}`, ownCast(context), 30, [{
      type: "summon", key: options.key, label: options.label, damageType: options.type, formula, formulaLabel: describeFormula(single), rate: options.rate(context),
      ...(options.after ? { delay: options.after(context) } : {}), ...(options.lasts === undefined ? {} : { duration: typeof options.lasts === "function" ? options.lasts(context) : context.time(options.lasts) }), ...(options.onHit ? { onHit: options.onHit(context) } : {}),
      ...(options.copies ? { copies: true } : {}), ...(options.basic ? { basic: true } : {}), ...(options.pausedBy ? { pausedBy: options.pausedBy } : {}),
    }, ...(options.also?.(context) ?? [])], [notPicked(id, options.count ? 0 : false)]),
  };
} });

/** Another part that only works for a time after a cast. The key is the state it holds. */
export const during = (lasts: Time | Array<{ on: Moment; lasts: Time }>, fragment: PassiveFragment, options: { castWhen?: EffectCondition[] } = {}): PassiveFragment => "build" in fragment ? { ...fragment, build: (context) => {
  const part = fragment.build(context);
  const name = part.triggers[0].id.slice(context.key.length + 1).split(":").join("-");
  const key = `during-${name}`;
  const windows = Array.isArray(lasts) ? lasts : [{ on: ownCast(context)[0], lasts }];
  return { ...part, triggers: [
    ...windows.flatMap((window, index) => at(context, `${key}-${index + 1}`, [window.on], 6, [{ type: "set-state", key, value: literal(1), duration: context.time(window.lasts), label: `${context.name} Active` }], options.castWhen)),
    ...part.triggers.map((trigger) => ({ ...trigger, conditions: [...trigger.conditions, { type: "state-active" as const, key }] })),
  ] };
} } : fragment;

/** The full cooldown of an ability at its current rank, in seconds. */
export const cooldownOf = (key: string) => event(`cooldown:${key}`);
/** A share of the cooldown of an ability, for `recharge`. Without a value from the files the ability is ready at once. */
export const cooldownShare = (key: string, share?: string) => (context: PassiveContext): FormulaNode => share === undefined ? cooldownOf(key) : product(context.value(share), cooldownOf(key));

/** Shortens the wait for abilities. The amount is in seconds. */
export const recharge = (keys: string[], by: Count | ((context: PassiveContext) => FormulaNode), options: {
  on?: Moment[]; when?: EffectCondition[] | ((context: PassiveContext) => EffectCondition[]); times?: (context: PassiveContext) => FormulaNode;
  /** The amount is a share of the whole cooldown instead of seconds. */
  share?: boolean;
  /** A switch per combo step, such as catching a returning weapon. */
  option?: string;
  /** A number per combo step that multiplies the amount. */
  count?: { label: string; max: number };
  /** What it does, when the amount is not a plain number. */
  says?: string;
} = {}): PassiveFragment => ({ build: (context) => {
  const champion = context.key.split(":").slice(0, 2).join(":");
  const amount = typeof by === "function" ? by(context) : typeof by === "string" ? context.value(by) : literal(context.number(by));
  const on = options.on ?? ["attack"];
  const times = [...(options.times ? [options.times(context)] : []), ...(options.count ? [{ type: "input" as const, key: optionId(options.count.label), fallback: 0 }] : [])];
  const shared = gate(context, { on, when: typeof options.when === "function" ? options.when(context) : options.when, option: options.option });
  return {
    summary: `${context.name} Cooldown: ${options.says ?? `${keys.join(", ")} ${keys.length > 1 ? "are" : "is"} ready ${options.share ? `${describeFormula(amount, true)} of the cooldown` : `${describeFormula(amount)} seconds`} sooner${times.length ? " per hit" : ""}`}`, template: "cooldown-modifier",
    parameters: [...shared.parameters, ...(options.count ? [{ on: actionKeys(on), definition: { id: optionId(options.count.label), type: "number" as const, label: options.count.label, min: 0, max: options.count.max, step: 1, defaultValue: 0 } }] : [])],
    triggers: shared.triggers(`recharge-${keys.join("").toLowerCase()}`, 15, keys.map((key) => ({
      type: "cooldown-modifier", sourceId: `${champion}:${key}`, mode: "remaining-flat", formula: times.length || options.share ? product(amount, ...times, ...(options.share ? [event(`cooldown:${key}`)] : [])) : amount, label: `${context.name} Cooldown`,
    }))),
  };
} });

/** Sets the real cooldown of an ability when the files list it under another name, or count it per target. */
export const cooldown = (seconds: string, options: { when?: EffectCondition[] } = {}): PassiveFragment => ({ build: (context) => ({
  summary: `${context.name} Cooldown: ${describeFormula(context.value(seconds))} seconds`, template: "cooldown-modifier",
  triggers: at(context, "own-cooldown", ownCast(context), 1, [{ type: "cooldown-modifier", sourceId: context.key, mode: "set-total", formula: context.value(seconds), label: `${context.name} Cooldown` }], options.when),
}) });

/** Marks the target for a time. A later hit uses the mark up and makes an ability ready again. */
export const markRefresh = (key: "Q" | "W" | "E" | "R", marks: Array<{ on: Moment; lasts: Time }>, on: Moment): PassiveFragment => ({ build: (context) => {
  const champion = context.key.split(":").slice(0, 2).join(":");
  const label = `${context.name} Mark`;
  return {
    summary: `${context.name} Cooldown: ${key} is ready again when it hits a marked target`, template: "cooldown-modifier",
    triggers: [
      ...at(context, "mark-used", [on], 9, [
        { type: "cooldown-modifier", sourceId: `${champion}:${key}`, mode: "set-total", formula: literal(0), label: `${context.name} Cooldown` }, { type: "consume-state", key: "mark", label: `${label} Used` },
      ], [{ type: "state-active", key: "mark" }]),
      ...marks.flatMap((mark, index) => at(context, `mark-${index + 1}`, [mark.on], 10, [{ type: "set-state", key: "mark", value: literal(1), duration: context.time(mark.lasts), label: `${label} Active` }])),
    ],
  };
} });

/** Another part that starts right after the damage of the hit that causes it, so it only counts for later hits. */
export const afterwards = (fragment: PassiveFragment): PassiveFragment => "build" in fragment ? { ...fragment, build: (context) => {
  const part = fragment.build(context);
  return { ...part, triggers: part.triggers.flatMap((trigger): EffectTriggerDefinition[] => {
    if (!["basic-attack-hit", "on-hit", "ability-hit", "summon-hit"].includes(trigger.event)) return [trigger];
    const key = `landed-${trigger.id.split(":").slice(3).join("-")}`;
    return [
      { ...trigger, operations: [{ type: "set-state", key, value: literal(1), label: `${context.name} Landed` }] },
      { id: `${trigger.id}:after`, event: "after-damage", priority: 10, conditions: [{ type: "state-active", key }], operations: [...trigger.operations, { type: "consume-state", key, label: `${context.name} Applied` }] },
    ];
  }) };
} } : fragment;

/** Another part that follows the ticks of the ability itself: every tick, or from the given one on. It counts after that tick. */
export const onTicks = (fragment: PassiveFragment, from = 1): PassiveFragment => "build" in fragment ? { ...fragment, build: (context) => {
  const part = fragment.build(context);
  return { ...part, triggers: part.triggers.map((trigger) => trigger.event === "ability-hit" || trigger.event === "cast" ? {
    ...trigger, event: "after-damage" as const, conditions: [{ type: "source-id", value: context.key }, { type: "event-value", key: "tick", operator: "gte", value: from }],
  } : trigger) };
} } : fragment;

/** The champion takes no damage at all for a time, such as while invulnerable. */
export const untouchable = (lasts: Time, setting: NonNullable<When["setting"]>): PassiveFragment => ({ build: (context) => {
  const shared = gate(context, { setting: { ...setting, defensive: true } });
  const label = `${context.name} Protection`;
  return {
    summary: `${label}: takes no damage for ${describeFormula(context.time(lasts))} seconds`, template: "conditional-amplifier", inputs: shared.inputs,
    triggers: [opening(context, "untouchable", [{ type: "damage-amplifier", key: "untouchable", applies: "taken", formula: literal(-1), duration: context.time(lasts), label }], shared.conditions)],
  };
} });

/** One hit that lands a set time after the cast. */
export const lateHit = (damage: string, after: Time): PassiveFragment => ({ build: (context) => {
  const formula = context.value(damage);
  const seconds = context.time(after);
  const text = describeFormula(formula);
  return {
    summary: `${context.name}: ${text} after ${describeFormula(seconds)} seconds`, template: "scheduled-damage",
    triggers: at(context, "late-hit", ownCast(context), 20, [{ type: "schedule-damage", label: context.name, damageType: typed(context, damage), formula, formulaLabel: text, delay: seconds }], [{ type: "hit", value: true }]),
  };
} });

/** Keeps a number chosen on the cast for the attack that comes later. */
export const remember = (option: string, key: string, label: string): PassiveFragment => custom((context) => ({
  summary: `${label}: chosen on the cast, and counts for the attack after it`, template: "arm-next-hit",
  triggers: at(context, `${key}-chosen`, ownCast(context), 9, [{ type: "set-state", key, value: { type: "input", key: option, fallback: 100 }, label: `${context.name} ${label}` }]),
}));

/** Remembers the physical and magic damage dealt since the cast, before resistances, and repeats a share of it when the ability itself lands. */
export const repeatDealt = (share: string, type: DamageType): PassiveFragment => ({ build: (context) => {
  const amount = context.value(share);
  const label = `${context.name} Repeated Damage`;
  const text = `${describeFormula(amount, true)} of the damage dealt since the cast`;
  const active: EffectCondition = { type: "state-active", key: "dealt-since" };
  return {
    summary: `${label}: ${text}`, template: "mark-and-consume",
    triggers: [
      ...at(context, "repeat-start", ownCast(context), 5, [{ type: "set-state", key: "dealt-since", value: literal(0), label: `${context.name} Active` }], [{ type: "hit", value: true }]),
      { id: `${context.key}:repeat-count`, event: "after-damage", priority: 10, conditions: [dealing, { type: "event-value", key: "dealt", operator: "eq", value: true }, active], operations: [
        { type: "increment-state", key: "dealt-since", amount: sum(event("rawPhysical"), event("rawMagic")), label: `${context.name} Stored Damage` },
      ] },
      ...at(context, "repeat-land", [context.key.split(":").at(-1) as Moment], 20, [
        { type: "damage", label, damageType: type, formula: product(amount, state("dealt-since")), formulaLabel: text }, { type: "consume-state", key: "dealt-since", label: `${context.name} Used` },
      ], [active]),
    ],
  };
} });

/** The target falls asleep some time after the hit. The next attack or ability of the champion wakes it and deals its damage again as true damage, up to a limit. That also works for a moment after the sleep. Magic resist is only lower during the sleep. */
export const sleep = (options: { after: Time; lasts: Time; most: string; magicResist: string; lingers: Time }): PassiveFragment => ({ build: (context) => {
  const [delay, asleep, most, reduction] = [context.time(options.after), context.time(options.lasts), context.value(options.most), context.value(options.magicResist)];
  const lowered = (formula: FormulaNode, when: Pick<Extract<EffectOperation, { type: "resistance-modifier" }>, "delay" | "duration">, label: string): EffectOperation => ({ type: "resistance-modifier", key: "sleep", stat: "magicResist", mode: "percent-reduction", formula, ...when, label: `${context.name} ${label}` });
  const text = `the damage of the hit that wakes the target again, up to ${describeFormula(most)}`;
  return {
    summary: `${context.name} Sleep: ${text}. Magic resist lowered by ${describeFormula(reduction, true)}`, template: "mark-and-consume",
    triggers: [
      // A new bubble starts the wait again.
      ...at(context, "sleep-renewed", [context.key.split(":").at(-1) as Moment], 19, [{ type: "consume-state", key: "asleep", label: `${context.name} Renewed` }], [{ type: "state-active", key: "asleep" }]),
      ...at(context, "sleep-start", [context.key.split(":").at(-1) as Moment], 20, [
        { type: "set-state", key: "asleep", value: literal(1), duration: sum(delay, asleep, context.time(options.lingers)), label: `${context.name} Active` },
        lowered(reduction, { delay, duration: asleep }, "Magic Resist Reduction"),
      ]),
      { id: `${context.key}:sleep-wake`, event: "after-damage", priority: 10, conditions: [
        dealing, { type: "hit", value: true }, { type: "event-value", key: "dealt", operator: "eq", value: true }, { type: "state-value", key: "since:asleep", operator: "gte", value: context.number(options.after) },
      ], operations: [
        { type: "schedule-damage", label: `${context.name} Wake-Up`, damageType: "true", formula: { type: "min", nodes: [event("championDamage"), most] }, formulaLabel: text, delay: literal(0), settled: true },
        { type: "consume-state", key: "asleep", label: `${context.name} Over` },
        lowered(literal(0), { duration: literal(0) }, "Magic Resist Restored"),
      ] },
    ],
  };
} });

/** An attack that is always a critical strike under these conditions, for a multiple of its damage. */
export const sureCritical = (damage: string, when: EffectCondition[], says: string): PassiveFragment => ({ build: (context) => {
  const formula = context.value(damage);
  const text = describeFormula(formula, true);
  return {
    summary: `${context.name} Critical Strike: ${says} always strikes critically for ${text} damage`, template: "arm-next-hit",
    triggers: at(context, "sure-critical", ["step"], 10, [{ type: "critical-strike", label: `${context.name} Critical Strike`, formula }], [{ type: "action-kind", value: "attack" }, { type: "hit", value: true }, ...when]),
  };
} });

/** A part that is only there while the champion is below a share of its own health. */
export const belowOwnHealth = (share: Count, fragment: PassiveFragment): PassiveFragment => "build" in fragment ? { ...fragment, build: (context) => {
  const part = fragment.build(context);
  return { ...part, triggers: part.triggers.flatMap((trigger) => (["scenario-start", "after-damage"] as const).map((name): EffectTriggerDefinition => ({
    ...structuredClone(trigger), id: `${trigger.id}-${name}`, event: name, conditions: [...trigger.conditions, { type: "own-health", operator: "lt", value: context.number(share) }],
  }))) };
} } : fragment;

/** Takes a fixed amount off every hit, up to a share of that hit. */
export const soften = (amount: string, most: string, options: { damage?: DamageType; lasts?: Time; setting?: When["setting"] } = {}): PassiveFragment => ({ build: (context) => {
  const shared = gate(context, { setting: options.setting && { ...options.setting, defensive: true } });
  const formula = context.value(amount);
  const label = `${context.name} Damage Reduction`;
  return {
    summary: `${label}: ${describeFormula(formula)} less ${options.damage ? `${options.damage} ` : ""}damage from every hit`, template: "conditional-amplifier", inputs: shared.inputs,
    triggers: [opening(context, "soften", [{ type: "flat-reduction", label, formula, maximumShare: context.number(most), ...(options.damage ? { damageType: options.damage } : {}), ...(options.lasts === undefined ? {} : { duration: context.time(options.lasts) }) }], shared.conditions)],
  };
} });

/** Lowers a resistance of the target by a share, or with `flat` by an amount. With `after` the hit itself does not benefit yet. */
export const shred = (stat: "armor" | "magicResist", amount: string | ((context: PassiveContext) => FormulaNode), within: Time, options: When & { after?: boolean; flat?: boolean } = {}): PassiveFragment => ({ build: (context) => {
  const formula = typeof amount === "string" ? context.value(amount) : amount(context);
  const label = `${context.name} ${stat === "armor" ? "Armor" : "Magic Resist"} Reduction`;
  const shared = gate(context, { ...options, on: options.on ?? ownCast(context) });
  return {
    summary: `${label}: ${describeFormula(formula, !options.flat)}`, template: "resistance-modifier", parameters: shared.parameters, inputs: shared.inputs,
    // A cast that misses lowers nothing.
    triggers: shared.triggers(`shred-${stat.toLowerCase()}`, 12, [{ type: "resistance-modifier", key: `shred-${stat}`, stat, mode: options.flat ? "flat-reduction" : "percent-reduction", formula, duration: context.time(within), label }], [{ type: "hit", value: true }]).map((trigger) => options.after ? { ...trigger, event: "after-damage" as const, conditions: [...trigger.conditions, { type: "source-id" as const, value: context.key }] } : trigger),
  };
} });

/** The target avoids whole steps of the combo: every attack while it lasts, or the first hit of any kind. */
export const avoid = (what: "attacks" | "first hit", lasts: Time | null, setting: NonNullable<When["setting"]>): PassiveFragment => ({ build: (context) => {
  const shared = gate(context, { setting: { ...setting, defensive: true } });
  const label = `${context.name} ${what === "attacks" ? "Dodge" : "Block"}`;
  const amplifier = (formula: number): EffectOperation => ({ type: "damage-amplifier", key: "avoid", applies: "taken", formula: literal(formula), label });
  const ready: EffectCondition = { type: "state-active", key: "avoiding" };
  const step = (id: string, event: EffectEvent, conditions: EffectCondition[], operations: EffectOperation[]): EffectTriggerDefinition => ({ id: `${context.key}:${id}`, event, priority: 5, conditions, operations });
  return {
    summary: `${label}: ${what === "attacks" ? "attacks deal no damage" : `the ${what} deals no damage`}`, template: "conditional-amplifier", inputs: shared.inputs,
    triggers: [
      opening(context, "avoid-start", [{ type: "set-state", key: "avoiding", value: literal(1), ...(lasts === null ? {} : { duration: context.time(lasts) }), label: `${label} Active` }], shared.conditions),
      step("avoid", "before-damage", [ready, { type: "hit", value: true }, ...(what === "first hit" ? [] : [{ type: "action-kind" as const, value: "attack" as const }])], [amplifier(-1), { type: "set-state", key: "avoided", value: literal(1), label: `${label}ed` }]),
      step("avoid-over", "after-damage", [{ type: "state-active", key: "avoided" }], [amplifier(0), { type: "consume-state", key: "avoided", label: `${label} Over` }, ...(what === "attacks" ? [] : [{ type: "consume-state" as const, key: "avoiding", label: `${label} Used` }])]),
    ],
  };
} });

/** Stops the first ability that reaches the target, with every burn, stack and mark it would have started. */
export const spellShield = (setting: NonNullable<When["setting"]>): PassiveFragment => ({ build: (context) => {
  const shared = gate(context, { setting: { ...setting, defensive: true } });
  return { summary: `${context.name} Block: stops the first ability that hits, with everything it would start`, template: "conditional-amplifier", inputs: shared.inputs, triggers: [opening(context, "spell-shield", [{ type: "spell-shield", label: context.name }], shared.conditions)] };
} });

/** Shields are stronger while the own health is below a share. */
export const lowHealthShields = (share: (context: PassiveContext) => number, below: (context: PassiveContext) => number): PassiveFragment => ({ build: (context) => ({
  summary: `${context.name}: shields are ${Number((share(context) * 100).toFixed(1))}% stronger below ${Number((below(context) * 100).toFixed(1))}% health`, template: "shield-with-lockout",
  triggers: [opening(context, "shield-boost", [{ type: "shield-boost", label: context.name, below: below(context), formula: literal(share(context)) }], [])],
}) });

/** Hits of one damage type wear down a resistance of the target. */
export const wear = (stat: "armor" | "magicResist", share: string, options: { by: "physical" | "championMagic" | "dealt"; stacks: Count; within: Time; mode?: "flat-reduction" | "percent-reduction"; /** Seconds before another stack. */ again?: Time; /** Every ability has its own wait, and attacks have none. */ perAbility?: boolean }): PassiveFragment => ({ build: (context) => {
  const key = `wear-${stat.toLowerCase()}`;
  const single = context.value(share);
  const label = `${context.name} ${stat === "armor" ? "Armor" : "Magic Resist"} Reduction`;
  const duration = context.time(options.within);
  const add = (amount: FormulaNode): EffectOperation[] => [
    { type: "increment-state", key, amount, maximum: literal(context.number(options.stacks)), duration, label: `${label} Stacks` },
    { type: "resistance-modifier", key, stat, mode: options.mode ?? "percent-reduction", formula: product(single, state(key)), duration, label },
  ];
  const after = (id: string, conditions: EffectCondition[], amount: FormulaNode): EffectTriggerDefinition => ({ id: `${context.key}:${key}-${id}`, event: "after-damage", priority: 12, conditions: [dealing, { type: "event-value", key: options.by, operator: "eq", value: true }, ...conditions], operations: add(amount) });
  const spaced = (trigger: EffectTriggerDefinition, name: string): EffectTriggerDefinition => options.again === undefined ? trigger : {
    ...trigger, conditions: [...trigger.conditions, { type: "state-inactive", key: `${key}-wait-${name}` }],
    operations: [...trigger.operations, { type: "set-state", key: `${key}-wait-${name}`, value: literal(1), duration: context.time(options.again), label: `${label} Wait` }],
  };
  return {
    summary: `${label}: ${describeFormula(single, options.mode !== "flat-reduction")} per stack, up to ${context.number(options.stacks)}`, template: "resistance-modifier",
    triggers: options.perAbility ? [
      after("attack", [{ type: "action-kind", value: "attack" }], literal(1)),
      ...["Q", "W", "E", "R"].map((slot) => spaced(after(`ability-${slot.toLowerCase()}`, [{ type: "ability-key", value: slot }], literal(1)), slot.toLowerCase())),
      spaced(after("effect", [{ type: "event-value", key: "effect", operator: "eq", value: true }], literal(1)), "effect"),
    ] : options.by === "championMagic" ? [spaced(after("hit", [], literal(1)), "hit")] : options.by === "dealt" ? [after("hit", [], literal(1))] : [
      // An attack already profits from its own stack, an ability does not.
      ...at(context, `${key}-attack`, ["attack"], 12, add(literal(1))),
      after("ability", [{ type: "action-kind", value: "ability" }], { type: "event", key: "physicalHits", fallback: 1 }),
      after("later", [{ type: "event-value", key: "later", operator: "eq", value: true }], literal(1)),
    ],
  };
} });

/** Damage that grows with every second the fight lasts. */
export const ramp = (perSecond: string, maximum: string, options: { keeps: Time }): PassiveFragment => ({ build: (context) => {
  const [step, most] = [context.value(perSecond), context.value(maximum)];
  const formula: FormulaNode = { type: "min", nodes: [most, product(step, { type: "floor", node: state("since:combat") })] };
  return {
    summary: `${context.name} Growth: ${describeFormula(step, true)} extra damage per second of combat, up to ${describeFormula(most, true)}`, template: "conditional-amplifier",
    triggers: [
      opening(context, "ramp", [{ type: "damage-amplifier", key: "ramp", formula, live: true, label: `${context.name} Growth` }], []),
      { id: `${context.key}:ramp-combat`, event: "after-damage", priority: 10, conditions: [{ type: "event-value", key: "dealt", operator: "eq", value: true }], operations: [{ type: "set-state", key: "combat", value: literal(1), duration: context.time(options.keeps), label: `${context.name} Combat` }] },
    ],
  };
} });

/** Damage that repeats at a fixed interval once the fight has started. Pulses between two steps count at the start of the next one. */
export const pulse = (text: string, options: When & { every: Time; type: DamageType }): PassiveFragment => ({ build: (context) => {
  const label = titled(context, options.label);
  const shared = gate(context, options);
  const formula = context.value(text);
  const whole: FormulaNode = { type: "floor", node: state("pulse-clock") };
  const started: EffectCondition = { type: "state-active", key: "pulse-active" };
  const advance = (id: string, priority: number, conditions: EffectCondition[], operations: EffectOperation[]): EffectTriggerDefinition => ({ id: `${context.key}:${id}`, event: "time-advanced", priority, conditions: [started, ...conditions, ...shared.conditions], operations });
  return {
    summary: `${label}: ${describeFormula(formula)} every ${context.number(options.every)} seconds`, template: "automatic-attack-sequence", inputs: shared.inputs, parameters: shared.parameters,
    triggers: [
      advance("pulse-clock", 10, [], [{ type: "increment-state", key: "pulse-clock", amount: product(event("elapsed"), literal(1 / context.number(options.every))), label: `${label} Timer` }]),
      advance("pulse-hit", 11, [{ type: "state-value", key: "pulse-clock", operator: "gte", value: 1 }], [
        context.hit(label, options.type, product(whole, formula)), { type: "set-state", key: "pulse-clock", value: sum(state("pulse-clock"), product(whole, literal(-1))), label: `${label} Timer` },
      ]),
      ...at(context, "pulse-start", ["attack", "ability"], 40, [{ type: "set-state", key: "pulse-active", value: literal(1), label: `${label} Active` }], [{ type: "state-inactive", key: "pulse-active" }]),
    ],
  };
} });

/** Several parts of a named passive that never work twice, even when two items carry it. */
export const shared = (unique: string, fragment: PassiveFragment): PassiveFragment => "build" in fragment ? { ...fragment, build: (context) => ({ ...fragment.build(context), unique }) } : fragment;

/** Anything that fits none of the shapes above, built from the same values. */
export const custom = (build: (context: PassiveContext) => PassivePart): PassiveFragment => ({ build });
/** Damage that lowers the healing of the other side for a while. */
export const wounding = (options: { after: (context: PassiveContext) => EffectCondition[]; says: string; lasts?: Time }): PassiveFragment => custom((context) => {
  const amount = context.value("GrievousAmount");
  const lasts = options.lasts ?? "GrievousDuration";
  return {
    summary: `Wounds: ${describeFormula(amount, true)} less healing for ${context.number(lasts)} seconds ${options.says}`, template: "limited-attack-state",
    triggers: [{ id: `${context.key}:wounds`, event: "after-damage", priority: 10, conditions: [dealing, ...options.after(context)], operations: [{ type: "wounds", label: `${context.name} Wounds`, formula: amount, duration: context.time(lasts) }] }],
  };
});
/** Replaces a long formula text with plain words. */
export const inWords = (text: string, fragment: PassiveFragment): PassiveFragment => "build" in fragment ? {
  ...fragment,
  build: (context) => {
    const part = fragment.build(context);
    const words = (operation: EffectOperation) => "formulaLabel" in operation ? { ...operation, formulaLabel: text } : operation;
    return { ...part, summary: `${part.summary.slice(0, part.summary.split(". ")[0].lastIndexOf(": "))}: ${text}`, triggers: part.triggers.map((trigger) => ({ ...trigger, operations: trigger.operations.map(words) })) };
  },
} : fragment;
/** Values of this part follow the rank of an ability instead of the champion level. */
export const byRank = (key: string, ranks: number, fragment: PassiveFragment, free?: number): PassiveFragment => "build" in fragment ? { ...fragment, rank: { key, ranks, free } } : fragment;
/** A part that changes results and is not included yet. */
export const missing = (text: string): PassiveFragment => ({ gap: text });
/** A part that counts, but is chosen somewhere else. */
export const handled = (text: string): PassiveFragment => ({ handled: text });
/** A part that exists but cannot change the damage of a combo. */
export const aside = (text: string): PassiveFragment => ({ aside: text });

export type PassiveModel = {
  components: ReviewedEffectComponent[];
  programs: EffectProgramDefinition[];
  parameters: Array<{ on: string[]; definition: ActionParameterDefinition }>;
  inputs: ScenarioInputDefinition[];
};

export function compilePassive(championId: number, name: string, fragments: PassiveFragment[], source: Omit<AbilitySource, "ranks">, slot = "P", owner: EffectProgramDefinition["owner"] = "champion"): PassiveModel {
  // Items and runes use the same blocks. They have no ability slot of their own.
  const key = owner === "champion" ? `champion:${championId}:${slot}` : `${owner}:${championId}`;
  const passiveKey = owner === "champion" ? `champion:${championId}:P` : key;
  const model: PassiveModel = { components: [], programs: [], parameters: [], inputs: [] };
  const collected: FormulaNode = { type: "input", key: `${passiveKey}:collected`, fallback: 0 };
  // Stacks collected in a game and move speed cannot be worked out from a build, so the player enters them.
  const playable = (node: FormulaNode): FormulaNode => {
    if (node.type === "counter") return { ...collected, ...(node.coefficient === undefined ? {} : { coefficient: node.coefficient }) };
    if (node.type === "stat" && node.key === "bonusMoveSpeed") return { type: "input", key: `${key}:BonusMoveSpeed`, coefficient: node.coefficient ?? 1, fallback: 0 };
    if (node.type === "stat" && /MoveSpeed|unknownStat|resource\d|cooldownMultiplier|totalAttackSpeed/.test(node.key)) throw new Error(`${node.key} is not a stat the calculator tracks`);
    if (node.type === "between") return { ...node, from: playable(node.from), to: playable(node.to) };
    if (node.type === "conditional") return node.condition === "ranged" ? { ...node, whenTrue: playable(node.whenTrue), whenFalse: playable(node.whenFalse) } : playable(node.whenFalse);
    return "nodes" in node ? { ...node, nodes: node.nodes.map(playable) } : "node" in node ? { ...node, node: playable(node.node) } : node;
  };
  fragments.forEach((fragment, index) => {
    const component = (coverage: ReviewedEffectComponent["coverage"], label: string, description: string, reason: string, template?: EffectTemplateId): ReviewedEffectComponent => ({
      id: `${key}:part-${index + 1}`, label, description, relevance: coverage === "out-of-scope" ? "neither" : "both",
      disposition: coverage === "out-of-scope" ? "out-of-scope" : template ? "template" : "custom", coverage, reason, ...(template ? { template } : coverage === "unsupported" ? { customHandlerId: `${key}:review-required` } : {}),
    });
    if ("gap" in fragment) return void model.components.push(component("unsupported", `${name} Other Effects`, fragment.gap, `Not included yet: ${fragment.gap}`));
    if ("handled" in fragment) return void model.components.push(component("modeled", name, fragment.handled, fragment.handled));
    if ("aside" in fragment) return void model.components.push(component("out-of-scope", name, fragment.aside, "This does not change the damage of a combo."));
    const reader = valueReader({ ...source, ranks: fragment.rank?.ranks ?? 5 });
    const time = (from: Time) => typeof from === "string" ? playable(reader.value(from)) : literal(typeof from === "number" ? from : reader.constant(from));
    const context: PassiveContext = {
      key, name, collected, typeOf: reader.typeOf,
      value: (text) => typeof text === "string" ? playable(reader.value(text)) : text,
      number: (from) => typeof from === "number" ? from : reader.constant(from),
      time,
      cooldown: (from) => owner === "item" ? product(time(from), stat("itemCooldown")) : time(from),
      hit: (label, damageType, formula, critical) => ({ type: "damage", label, damageType, formula, formulaLabel: describeFormula(formula), ...(critical ? { critical: "attack" as const } : {}) }),
    };
    const part = fragment.build(context);
    // An empowered attack here never replaces the damage of the ability itself.
    if (slot !== "P" && part.template === "arm-next-hit") part.template = "limited-attack-state";
    for (const trigger of part.triggers) {
      // An ability that is not learned yet does nothing.
      if (slot !== "P" && trigger.event !== "cast") trigger.conditions.push({ type: "rank-at-least", sourceId: slot, value: 1 });
      // Two parts of the same shape share their state, but not their trigger.
      if (model.programs.some((program) => program.triggers.some(({ id }) => id === trigger.id))) trigger.id += `-${index + 1}`;
    }
    if (part.triggers.length) {
      const [label, ...rest] = part.summary.split(": ");
      model.components.push(component("modeled", label, rest.join(": ") || part.summary, [
        ...(part.parameters ?? []).map(({ definition }) => `Set "${definition.label}" on a combo step.`), ...(part.inputs ?? []).map((input) => `Set "${input.label}" on the champion.`), "All values come from the patch data.",
      ].join(" "), part.template));
      model.programs.push({ id: `${key}:part-${index + 1}`, label: name, owner, sourceId: key, template: part.template, ...(part.unique ? { unique: part.unique } : {}), ...(fragment.rank ? { rankSource: fragment.rank.key, ...(fragment.rank.free ? { freeRanks: fragment.rank.free } : {}) } : slot === "P" ? {} : { rankSource: slot }), triggers: part.triggers });
    }
    for (const parameter of part.parameters ?? []) {
      const existing = model.parameters.find((entry) => entry.definition.id === parameter.definition.id);
      if (existing) existing.on = [...new Set([...existing.on, ...parameter.on])];
      else model.parameters.push(parameter);
    }
    for (const input of part.inputs ?? []) if (!model.inputs.some((entry) => entry.id === input.id)) model.inputs.push(input);
  });
  return model;
}
