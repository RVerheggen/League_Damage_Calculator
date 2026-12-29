import type { FormulaNode } from "../src/domain/formula";
import type { EffectCondition, EffectEvent, EffectOperation, EffectTriggerDefinition, StateScope } from "../src/domain/model";

const literal = (value: number): FormulaNode => ({ type: "literal", value });

type ProcSource = {
  event: EffectEvent;
  conditions?: EffectCondition[];
  /** Overrides the shared stack label, for example when one action applies a second stack. */
  label?: string;
  /** Later sources of the same event resolve after earlier ones when their order is higher. */
  order?: number;
};

export type StackThenProcDefinition = {
  id: string;
  key: string;
  label: string;
  /** Stacks needed before a trigger releases the proc. */
  required: number;
  /** Most stacks that can be held. Defaults to the required amount. */
  maximum?: number;
  /** Seconds before the stacks expire. Left out when the count is kept. */
  duration?: number | FormulaNode;
  /** "refresh" restarts the timer with every stack. "fixed" keeps the first stack's timer. */
  timer?: "refresh" | "fixed";
  scope?: StateScope;
  buildOn: ProcSource[];
  /** What releases the proc. Defaults to the action that applied the last stack. */
  releaseOn?: Array<ProcSource & { operations?: EffectOperation[] }>;
  operations?: EffectOperation[];
  /** Blocks new stacks for a time after the proc. Sources that share a key share the cooldown. */
  cooldown?: { key: string; seconds: number | FormulaNode };
};

const seconds = (value: number | FormulaNode): FormulaNode => typeof value === "number" ? literal(value) : value;

/**
 * The shared shape of every "build stacks, then something happens" effect: three-hit passives,
 * marks that another ability detonates, and single charges that empower the next hit.
 */
export function stackThenProc(definition: StackThenProcDefinition): EffectTriggerDefinition[] {
  const { id, key, label, required, duration, scope = "source-target", cooldown } = definition;
  const stackLimit = definition.maximum ?? required;
  if (![required, stackLimit, duration, cooldown?.seconds].every((value) => value === undefined || typeof value === "object" || Number.isFinite(value)) || required < 1 || stackLimit < required) {
    throw new Error(`${label} has invalid stack values.`);
  }
  // Casting builds a charge even when the ability itself misses.
  const landed = (source: ProcSource): EffectCondition[] => source.event === "cast" ? [] : [{ type: "hit", value: true }];
  const ready: EffectCondition[] = cooldown ? [{ type: "state-inactive", key: cooldown.key, scope: "participant" }] : [];
  const build = definition.buildOn.map((source, index): EffectTriggerDefinition => ({
    id: `${id}:build:${index + 1}`,
    event: source.event,
    priority: 10 + (source.order ?? 0),
    conditions: [...landed(source), ...ready, ...(source.conditions ?? [])],
    operations: [{
      type: "increment-state", key, scope, amount: literal(1), maximum: literal(stackLimit), ...(duration === undefined ? {} : { duration: seconds(duration) }),
      ...(definition.timer === "fixed" ? { keepDuration: true } : {}),
      label: source.label ?? `${label} Stack`,
    }],
  }));
  const releases: NonNullable<StackThenProcDefinition["releaseOn"]> = definition.releaseOn ?? definition.buildOn;
  const release = releases.map((source, index): EffectTriggerDefinition => ({
    id: `${id}:release:${index + 1}`,
    event: source.event,
    priority: 20 + (source.order ?? 0),
    conditions: [...landed(source), ...(source.conditions ?? []), { type: "state-value", key, operator: "gte", value: required, scope }],
    operations: [
      ...structuredClone(source.operations ?? definition.operations ?? []),
      { type: "consume-state", key, scope, label: `${label} Consumed` },
      ...(cooldown ? [{ type: "set-state" as const, key: cooldown.key, scope: "participant" as const, value: literal(1), duration: seconds(cooldown.seconds), label: `${label} Cooldown` }] : []),
    ],
  }));
  return [...build, ...release];
}
