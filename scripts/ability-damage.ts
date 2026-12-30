import type { AbilityDamageDefinition, AbilityDamagePart, ActionParameterDefinition, DamageCondition, DamageOverTime, DamageType } from "../src/domain/model.ts";
import type { FormulaNode } from "../src/domain/formula.ts";

/**
 * Shared vocabulary for abilities that deal more than one plain hit.
 *
 * Values are written as names from the patch data, never as numbers:
 *   "BaseDamage + PercentDamage%max"   a flat part plus a share of the target's max health
 *   "RockDamage*~Reduction"            multiplied by (1 - Reduction)
 *   "Damage*^Bonus"                    multiplied by (1 + Bonus)
 *   "=Share%max"                       a share the patch data stores as a fraction without marking it as one
 *   "spell.OtherSpell:Damage"          a calculation that belongs to another spell record
 *   "NewName|OldName"                  a value that has another name in older patches
 *   "!Share"                           the number exactly as it is stored, whatever the text around it does
 *   "#bonusAttackSpeed/ASPerTick"      a stat of the champion, or any other value, divided by a fixed value
 */
type Count = string | RegExp | number;
/**
 * When damage lands that takes time. Seconds and tick counts are names from the patch data or read from the text.
 * With a control for the number of hits every hit is one tick, unless each of those hits stands for a second (`perSecond`).
 */
export type Over = {
  /** The full duration. */
  lasts?: Count;
  /** Seconds between two ticks, or ticks per second. Without either, `UNKNOWN_TICK` is used. */
  every?: Count; rate?: Count;
  /** The number of ticks that share the damage of one hit. */
  ticks?: Count;
  perSecond?: boolean;
  /** The first tick comes at the start. */
  now?: boolean;
  /** Starts this much later. With `afterInput` it waits for the seconds chosen on the combo step. */
  after?: Count; afterInput?: string;
  /** Waits this long at full charge, and shorter with less. */
  charged?: Count;
  /** This share lands with the cast. */
  upfront?: string;
};
/** Seconds between two ticks for abilities that do not have it in the game files. Most of the others use this value. */
export const UNKNOWN_TICK = 0.5;
type PartOptions = {
  type?: DamageType; label?: string; when?: DamageCondition[]; atLeast?: string;
  /** What a critical strike deals instead. Adds a control for the number of critical hits. */
  crit?: string;
  /** The share of on-hit damage each hit applies. It grows to the second value along with the damage. A name with "?" may be absent. */
  onHit?: string | number; onHitTo?: string;
  /** Another ability whose rank decides the values, and how many ranks it has. */
  rank?: { key: string; ranks: number; free?: number };
  /** The share of the damage that is left without any charge. */
  uncharged?: number;
  /** Damage over time, or a hit that lands later. Without it the damage lands with the cast. */
  over?: Over;
};
type HealthBand = { above?: string | RegExp; below?: string | RegExp };
type PartSource = PartOptions & HealthBand & {
  value: string;
  to?: string;
  by?: "charge" | { missingHealthFrom?: string | RegExp | number };
  hits?: { option?: string; minus?: number; constant?: Count; /** Every other hit only, starting with the first or with the second. */ half?: "first" | "second" };
  /** Every further hit deals this share of the first hit more or less than the one before it. */
  grows?: string;
  fades?: string;
};
type OptionSource = Omit<ActionParameterDefinition, "defaultValue" | "min" | "max"> & { min?: Count; defaultValue?: boolean | number | string; max?: Count };
export type Fragment = { options?: OptionSource[]; parts?: PartSource[]; recast?: DamageCondition[]; gap?: string; covered?: string };

/** Stands for every behavior that the text of an ability can mention. */
const EVERYTHING = "everything";
const flag = (id: string, value: boolean | string = true): DamageCondition => ({ parameter: id, values: [value] });
const within = (condition: DamageCondition, fragments: Fragment[]): Fragment => ({
  options: fragments.flatMap((entry) => entry.options ?? []).map((option) => ({ ...option, when: [...(option.when ?? []), condition] })),
  parts: fragments.flatMap((entry) => entry.parts ?? []).map((part) => ({ ...part, when: [...(part.when ?? []), condition] })),
  recast: fragments.flatMap((entry) => entry.recast ?? []),
});

/** One hit that always lands. */
export const hit = (value: string, options: PartOptions & HealthBand = {}): Fragment => ({ parts: [{ value, ...options }] });
/** A further hit or bonus the user can switch on or off. */
export const extra = (id: string, label: string, value: string, defaultValue: boolean, options: PartOptions = {}): Fragment => ({
  options: [{ id, type: "boolean", label, defaultValue }], parts: [{ value, label, ...options, when: [...(options.when ?? []), flag(id)] }],
});
/** Two versions of the same hit, such as an empowered or sweet-spot version. */
export const either = (id: string, label: string, base: string | Fragment[], upgraded: string | Fragment[], defaultValue = false): Fragment => {
  const fragments = (value: string | Fragment[]) => typeof value === "string" ? [hit(value)] : value;
  const [off, on] = [within(flag(id, false), fragments(base)), within(flag(id), fragments(upgraded))];
  return { options: [{ id, type: "boolean", label, defaultValue }, ...off.options!, ...on.options!], parts: [...off.parts!, ...on.parts!], recast: [...off.recast!, ...on.recast!] };
};
/** The same hit repeated. Without a maximum the user decides how long it lasts, starting from one. */
export const repeat = (value: string, label: string, max: Count, options: PartOptions & { first?: string; min?: number; start?: number; to?: string; id?: string; grows?: string; fades?: string } = {}): Fragment => {
  const { first, min = 1, start, to, id = "hits", ...rest } = options;
  return {
    options: [{ id, type: "number", label, min, max, step: 1, ...(start === undefined ? {} : { defaultValue: start }) }],
    parts: [
      // The first hit lands with the cast, and only the ones after it take time.
      ...(first ? [{ value: first, ...rest, over: undefined }] : []),
      { value, ...(to ? { to, by: {} } : {}), hits: { option: id, minus: first ? 1 : 0 }, ...rest },
    ],
  };
};
/** Damage that grows with a stack count which was built up before this cast. */
export const stacks = (value: string, label: string, max: Count, options: PartOptions & { min?: number; id?: string } = {}): Fragment => {
  const { min = 0, id = "stacks", ...rest } = options;
  return { options: [{ id, type: "number", label, min, max, step: 1, defaultValue: min }], parts: [{ value, hits: { option: id }, ...rest }] };
};
/** Damage between two values by charge time or distance travelled. */
export const charge = (from: string, to: string, label = "Charge", options: PartOptions = {}): Fragment => ({
  options: [{ id: "chargePercent", type: "number", label, min: 0, max: 100, step: 5, defaultValue: 100 }], parts: [{ value: from, to, by: "charge", ...options }],
});
/** Damage between two values by the target's missing health. The third argument is the health at which it stops growing. */
export const byMissingHealth = (from: string, to: string, fullAtHealth?: string | RegExp | number, options: PartOptions & HealthBand = {}): Fragment => ({
  parts: [{ value: from, to, by: { missingHealthFrom: fullAtHealth }, ...options }],
});
/** Separate casts or versions picked per combo step. Recasts do not start or wait for the cooldown. */
export const choose = (id: string, label: string, choices: Array<{ value: string; label: string; parts: Fragment[]; recast?: boolean }>, defaultValue = choices[0].value): Fragment => {
  const built = choices.map((choice) => within(flag(id, choice.value), choice.parts));
  return {
    options: [{ id, type: "select", label, options: choices.map(({ value, label: name }) => ({ value, label: name })), defaultValue }, ...built.flatMap((entry) => entry.options!)],
    parts: built.flatMap((entry) => entry.parts!),
    recast: [...choices.filter((choice) => choice.recast).map((choice) => flag(id, choice.value)), ...built.flatMap((entry) => entry.recast!)],
  };
};
export const recast = (first: Fragment[], second: Fragment[], labels: [string, string] = ["First cast", "Recast"]): Fragment => choose("cast", "Cast", [
  { value: "first", label: labels[0], parts: first }, { value: "recast", label: labels[1], parts: second, recast: true },
]);
/** A recast that repeats the same damage. */
export const repeatable = (value: string): Fragment => ({
  options: [{ id: "recast", type: "boolean", label: "Recast", defaultValue: false }], parts: [{ value }], recast: [flag("recast")],
});
/** A control that only matters for a later step, such as an attack that this ability empowers. */
export const option = (id: string, label: string, defaultValue: boolean): Fragment => ({ options: [{ id, type: "boolean", label, defaultValue }] });
/** How long an ability waits when the player can also set it off early. Hits use it with `afterInput: "seconds"`. */
export const seconds = (max: Count, min: Count = 0, label = "Seconds until it goes off"): Fragment => ({ options: [{ id: "seconds", type: "number", label, min, max, step: 0.25 }] });
/** One hit that waits for those seconds. */
export const fused = (value: string, max: Count, min: Count = 0): Fragment[] => [seconds(max, min), hit(value, { over: { afterInput: "seconds" } })];
/** Something the options above still leave out, which keeps the ability marked as partly modeled. */
export const gap = (text: string): Fragment => ({ gap: text });
/** A behavior the text mentions that the passive catalog already includes, named as in `otherEffects`. */
export const covered = (behavior: string): Fragment => ({ covered: behavior });
/** Somebody read the whole text: nothing in it counts beyond the parts listed here, except what the sentence says is missing. */
export const reviewed = (text?: string): Fragment => ({ ...(text ? { gap: text } : {}), covered: EVERYTHING });

export type AbilitySource = {
  /** Ranks this ability can reach. The files also hold values for ranks that do not exist. */
  ranks: number;
  description: string;
  calculation: (name: string) => { formula: FormulaNode; displayAsPercent: boolean; unresolvedParts: string[] } | null;
  data: (name: string) => number[] | null;
};

/** The limit of a control for critical hits when the number of hits depends on stats. */
const OPEN_CRITS = 50;
const healthKeys = { max: "maxHealth", bonus: "bonusHealth", current: "currentHealth", missing: "missingHealth" } as const;
const words: Record<string, number> = { two: 2, twice: 2, second: 2, three: 3, third: 3, four: 4, five: 5, fifth: 5, six: 6, ten: 10 };
const literal = (value: number): FormulaNode => ({ type: "literal", value });
const product = (...nodes: FormulaNode[]): FormulaNode => nodes.length === 1 ? nodes[0] : { type: "product", nodes };
const sum = (...nodes: FormulaNode[]): FormulaNode => nodes.length === 1 ? nodes[0] : { type: "sum", nodes };
const escaped = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function tokenFor(description: string, name: string) {
  const match = description.match(new RegExp(`@(?:spell\\.\\w+:)?${escaped(name)}(?:\\*(-?[\\d.]+))?@(%?)`, "i"));
  return match && { index: match.index!, multiplier: match[1] === undefined ? null : Number(match[1]), percent: match[2] === "%" };
}

/** Finds the damage tag that surrounds a value in the ability text. */
function taggedType(description: string, name: string): DamageType | null {
  const token = tokenFor(description, name);
  if (!token) return null;
  const opened = [...description.slice(0, token.index).matchAll(/<(\/?)(physicalDamage|magicDamage|trueDamage)>/gi)].at(-1);
  return opened && !opened[1] ? opened[2].toLowerCase().replace("damage", "") as DamageType : null;
}

/** Reads values written in the notation above for one ability or passive. */
export function valueReader(source: AbilitySource) {
  const existingRanks = (node: FormulaNode): FormulaNode => {
    if (node.type === "ranked") return { ...node, values: node.values.slice(0, source.ranks) };
    return "nodes" in node ? { ...node, nodes: node.nodes.map(existingRanks) } : "node" in node ? { ...node, node: existingRanks(node.node) } : node;
  };
  const lookup = (names: string): { formula: FormulaNode; isPercent: boolean } => {
    const [name, ...earlier] = names.split("|");
    if (earlier.length && !source.calculation(name) && !source.data(name)) return lookup(earlier.join("|"));
    const calculation = source.calculation(name);
    if (calculation) {
      if (calculation.unresolvedParts.length) throw new Error(`${name} uses parts that cannot be read: ${calculation.unresolvedParts.join(", ")}`);
      return { formula: existingRanks(calculation.formula), isPercent: calculation.displayAsPercent };
    }
    const values = source.data(name);
    if (!values) throw new Error(`${name} is not in the patch data`);
    return { formula: { type: "ranked", values } as FormulaNode, isPercent: false };
  };
  const factor = (text: string, shareOfHealth: boolean): FormulaNode => {
    const [numerator, divisor] = text.split("/");
    if (divisor) return product(factor(numerator, shareOfHealth), literal(1 / constant(divisor)));
    if (text.startsWith("#")) return { type: "stat", key: text.slice(1) };
    if (text.startsWith("!")) return lookup(text.slice(1)).formula;
    const operator = /^[~^=]/.test(text) ? text[0] : "";
    const name = operator ? text.slice(1) : text;
    if (operator === "/") return literal(1 / constant(name));
    const { formula, isPercent } = lookup(name);
    const token = tokenFor(source.description, name);
    if (shareOfHealth && operator !== "=" && !isPercent && !token?.percent) throw new Error(`${name} is not shown as a percentage`);
    const scale = (token?.multiplier ?? 1) / (token?.percent ? 100 : 1);
    const scaled = scale === 1 || (isPercent && !token?.percent && token?.multiplier === null) ? formula : product(formula, literal(scale));
    if (operator === "~") return sum(literal(1), product(scaled, literal(-1)));
    return operator === "^" ? sum(literal(1), scaled) : scaled;
  };
  const value = (text: string): FormulaNode => sum(...text.split(" + ").map((term) => {
    const [body, share] = term.split(/%(?=\w+$)/) as [string, keyof typeof healthKeys | undefined];
    const nodes = body.split("*").map((entry, index) => factor(entry, Boolean(share) && index === 0));
    if (share && !healthKeys[share]) throw new Error(`Unknown health share ${share}`);
    return product(...nodes, ...(share ? [{ type: "target-stat", key: healthKeys[share] } as FormulaNode] : []));
  }));
  const constant = (from: string | RegExp): number => {
    if (typeof from !== "string") {
      const found = source.description.replace(/<[^>]+>/g, "").match(from)?.[1]?.toLowerCase();
      const number = found === undefined ? NaN : words[found] ?? Number(found);
      if (!Number.isFinite(number)) throw new Error(`The ability text no longer matches ${from}`);
      return number;
    }
    const values = source.data(from);
    if (!values || values.some((entry) => entry !== values[0])) throw new Error(`${from} is not one fixed value`);
    const token = tokenFor(source.description, from);
    return token?.percent && token.multiplier === null ? values[0] / 100 : values[0];
  };
  const health = (from: string | RegExp) => {
    const amount = constant(from);
    return typeof from === "string" ? amount : amount / 100;
  };
  const typeOf = (text: string) => text.split(/ \+ |\*/).map((entry) => entry.replace(/^[~^=!#]|[%/].*$/g, "")).map((name) => taggedType(source.description, name)).find((type) => type !== null);
  return { value, constant, health, typeOf };
}

export function compileAbilityDamage(fragments: Fragment[], source: AbilitySource): { damage: AbilityDamageDefinition; parameters: ActionParameterDefinition[]; gap?: string; covered: string[] } {
  const reader = valueReader(source);
  const { value, constant, health } = reader;
  /** A plain number, optionally one lower, or null when it depends on rank or stats. */
  const fixed = (node: FormulaNode): number | null => {
    const values = node.type === "literal" ? [node.value] : node.type === "ranked" ? node.values.slice(0, source.ranks) : null;
    if (values) return values.every((entry) => entry === values[0]) ? values[0] : null;
    if (node.type !== "sum" && node.type !== "product") return null;
    const parts = node.nodes.map(fixed);
    if (parts.some((entry) => entry === null)) return null;
    return (parts as number[]).reduce((total, entry) => node.type === "sum" ? total + entry : total * entry, node.type === "sum" ? 0 : 1);
  };
  const limits = new Map<string, FormulaNode>();
  const amountOf = (from: Count) => typeof from === "number" ? from : typeof from === "string" ? from.split(" + ").reduce((total, name) => total + constant(name), 0) : constant(from);
  const parameters = fragments.flatMap((fragment) => fragment.options ?? []).map(({ max, defaultValue, ...rest }): ActionParameterDefinition => {
    const { min } = rest;
    // Setting it on top keeps the fields in their order, so a new patch only shows real changes.
    const option = { ...rest, ...(min === undefined ? {} : { min: amountOf(min) }) } as Omit<ActionParameterDefinition, "defaultValue">;
    if (max === undefined) return { ...option, defaultValue: defaultValue ?? false };
    let maximum: number;
    if (typeof max === "number") maximum = max;
    else if (typeof max === "string") {
      const limit = value(max.replace(/-1$/, ""));
      const amount = fixed(limit);
      if (amount === null) {
        const lowered = max.endsWith("-1") ? sum(limit, literal(-1)) : limit;
        limits.set(option.id, lowered);
        return { ...option, defaultValue: defaultValue ?? "all" };
      }
      maximum = max.endsWith("-1") ? amount - 1 : amount;
    } else maximum = constant(max);
    if (!Number.isFinite(maximum) || maximum < (option.min ?? 0)) throw new Error(`${option.label} has no usable maximum`);
    const step = option.step ?? 1;
    const highest = Math.floor(maximum / step + 1e-6) * step;
    return { ...option, max: highest, defaultValue: defaultValue ?? highest };
  });
  const crits = fragments.flatMap((fragment) => fragment.parts ?? []).filter((part) => part.crit);
  if (crits.length) {
    // Only one version of an ability is cast at a time, so the hits of different versions do not add up.
    const versions = new Map<string, number>();
    for (const { hits, when } of crits) {
      const version = (when ?? []).filter((condition) => typeof condition.values[0] === "string").map((condition) => `${condition.parameter}:${condition.values[0]}`).join();
      versions.set(version, (versions.get(version) ?? 0) + (hits?.option ? parameters.find((entry) => entry.id === hits.option)?.max ?? OPEN_CRITS : 1) * (hits?.half ? 0.5 : 1) - (hits?.minus ?? 0));
    }
    const always = versions.get("") ?? 0;
    versions.delete("");
    const maximum = always + Math.max(0, ...versions.values());
    parameters.push({ id: "criticalHits", type: "number", label: "Critical hits", min: 0, max: maximum, step: 1, defaultValue: 0, ...(crits.every((part) => part.when?.length && JSON.stringify(part.when) === JSON.stringify(crits[0].when)) ? { when: crits[0].when } : {}) });
  }
  const unique = [...new Map(parameters.map((entry) => {
    const shared = parameters.filter((other) => other.id === entry.id);
    const { when, ...rest } = entry;
    // An option used by several versions of the ability always stays visible.
    return [entry.id, when && shared.every((other) => JSON.stringify(other.when) === JSON.stringify(when)) ? entry : rest];
  })).values()];
  const timing = (from: Over, counted: FormulaNode | undefined, most: FormulaNode | number | undefined): DamageOverTime => {
    const every = from.every !== undefined ? amountOf(from.every) : from.rate !== undefined ? 1 / amountOf(from.rate) : undefined;
    const shared = { delay: from.after === undefined ? 0 : amountOf(from.after), ...(from.afterInput ? { delayInput: from.afterInput } : {}), ...(from.charged === undefined ? {} : { delayInput: "chargePercent", delayScale: amountOf(from.charged) / 100 }), ...(from.now ? { now: true } : {}), ...(from.upfront ? { upfront: amountOf(from.upfront) } : {}) };
    const checked = (over: DamageOverTime) => {
      if ([over.every, over.lasts, over.ticks].some((entry) => entry !== undefined && !(entry > 0))) throw new Error("The time between two ticks cannot be read");
      return over;
    };
    if (from.perSecond) return checked({ ...shared, every: every ?? UNKNOWN_TICK, ticks: Math.round(1 / (every ?? UNKNOWN_TICK)) });
    // Only a delay: the whole hit lands at the end of it.
    if (from.lasts === undefined && every === undefined) return { ...shared, every: 0, now: true };
    if (counted) {
      if (every !== undefined) return checked({ ...shared, every });
      const lasts = amountOf(from.lasts!);
      return checked(typeof most === "number" ? { ...shared, every: lasts / most } : { ...shared, lasts, most });
    }
    const ticks = from.ticks !== undefined ? amountOf(from.ticks) : Math.max(1, Math.round(amountOf(from.lasts!) / (every ?? UNKNOWN_TICK)));
    return checked({ ...shared, ticks, every: every ?? amountOf(from.lasts!) / (from.now ? ticks - 1 : ticks) });
  };
  const parts = fragments.flatMap((fragment) => fragment.parts ?? []).map((part): AbilityDamagePart => {
    const { value, typeOf } = part.rank ? valueReader({ ...source, ranks: part.rank.ranks }) : reader;
    let formula = value(part.value);
    const damageType = part.type ?? typeOf(part.value);
    if (!damageType) throw new Error(`No damage type is known for ${part.value}`);
    let position: FormulaNode | undefined;
    if (part.to) {
      const fullAt = part.by !== "charge" && part.by?.missingHealthFrom;
      const remaining = typeof fullAt === "number" ? fullAt : fullAt ? health(fullAt) : 0;
      formula = {
        type: "between", from: part.uncharged === undefined ? formula : product(formula, literal(part.uncharged)), to: value(part.to), scale: part.by === "charge" ? "charge or distance" : "target missing health",
        position: part.by === "charge" ? { type: "input", key: "chargePercent", coefficient: 0.01 } : { type: "target-stat", key: "missingHealthShare", coefficient: 1 / (1 - remaining) },
      };
      position = formula.position;
    }
    if (part.atLeast) formula = { type: "max", nodes: [formula, value(part.atLeast)] };
    const limit = part.hits?.option ? limits.get(part.hits.option) : undefined;
    const chosen: FormulaNode | undefined = part.hits?.option ? { type: "input", key: part.hits.option, ...(limit ? { fallback: Number.MAX_SAFE_INTEGER } : {}) } : undefined;
    const counted: FormulaNode | undefined = chosen && limit ? { type: "min", nodes: [chosen, limit] } : chosen;
    const half = part.hits?.half;
    const change = part.grows ?? part.fades;
    // Hits that change by a fixed step are worth the average of the first and the last one.
    if (change && counted) formula = product(formula, sum(literal(1), product(literal(part.grows ? 0.5 : -0.5), value(change), sum(counted, literal(-1)))));
    const over = part.over && timing(part.over, counted, part.hits?.option ? limits.get(part.hits.option) ?? parameters.find((entry) => entry.id === part.hits!.option)?.max : undefined);
    if (over && change) over.change = product(literal(part.grows ? 1 : -1), value(change));
    const share = (text: string | number): FormulaNode | undefined => typeof text === "number" ? literal(text)
      : !text.endsWith("?") ? value(text) : source.data(text.slice(0, -1)) ? value(text.slice(0, -1)) : undefined;
    const onHit = part.onHit === undefined ? undefined : share(part.onHit);
    return {
      ...(part.label ? { label: part.label } : {}),
      damageType,
      formula,
      ...(part.crit ? { crit: value(part.crit) } : {}),
      ...(onHit ? { onHit: part.onHitTo && position ? { type: "between", from: onHit, to: value(part.onHitTo), position, scale: "target missing health" } as FormulaNode : onHit } : {}),
      ...(part.rank ? { rankOf: part.rank.key, ...(part.rank.free ? { freeRanks: part.rank.free } : {}) } : {}),
      ...(counted ? { hits: half ? product(sum({ type: "floor", node: counted }, literal(half === "first" ? 1 : 0)), literal(0.5)) : part.hits?.minus ? sum(counted, literal(-part.hits.minus)) : counted } : {}),
      ...(over ? { over } : {}),
      ...(part.when?.length ? { when: part.when } : {}),
      ...(part.above ? { aboveHealth: health(part.above) } : {}),
      ...(part.below ? { belowHealth: health(part.below) } : {}),
    };
  });
  const recasts = fragments.flatMap((fragment) => fragment.recast ?? []);
  const gaps = fragments.flatMap((fragment) => fragment.gap ? [fragment.gap] : []);
  return { damage: { parts, ...(recasts.length ? { recasts } : {}) }, parameters: unique, ...(gaps.length ? { gap: gaps.join(" ") } : {}), covered: fragments.flatMap((fragment) => fragment.covered ? [fragment.covered] : []) };
}

const otherEffects: Array<[RegExp, string]> = [
  [/\bpassive:|attacks (?:against [^.]* )?deal/i, "its passive part."],
  [/next (?:\w+ )?attack/i, "the exact moment of the empowered attack."],
  [/(?:armor|magic resist)/i, "changes to armor or magic resist."],
  [/attack speed|gains? [^.]*attack damage/i, "attack speed or attack damage gained."],
  [/execut|die instantly|are killed|killed instantly|kills the target/i, "the kill threshold or kill bonus."],
  [/cooldown/i, "cooldown changes."],
  [/\bshield/i, "the shield."],
  [/less damage|damage taken|\bdodg|invulnerab/i, "damage reduced or avoided by the caster."],
];

/** Lists what the ability text still promises beyond the damage parts, so an ability is never called complete by accident. */
export function remainingBehavior(description: string, damage: string, gap?: string, dataNames: string[] = [], covered: string[] = []) {
  const found = covered.includes(EVERYTHING) ? [] : otherEffects.filter(([pattern, label]) => pattern.test(description) && !covered.includes(label)).map(([, label]) => label);
  const mentions = (label: string) => { if (!covered.includes(label) && !covered.includes(EVERYTHING)) found.push(label); };
  if (/critical/i.test(description) && !/Crit|"crit":/.test(damage)) mentions("critical strikes.");
  // The text rarely mentions it, but the patch data names the share of on-hit effects an ability applies.
  if (!damage.includes('"onHit":') && dataNames.some((name) => /OnHit(?:Ratio|Multiplier|DamageReduction)$/i.test(name))) mentions("on-hit effects at reduced strength.");
  if (/unknownStat|MoveSpeed|resource\d/.test(damage)) mentions("scaling with a stat the calculator does not track.");
  if (/"type":"counter"/.test(damage)) mentions("scaling with stacks collected during the game.");
  return [...(gap ? [gap] : []), ...(found.length ? [`Also open: ${found.map((entry) => entry.slice(0, -1)).join(", ")}.`] : [])];
}
