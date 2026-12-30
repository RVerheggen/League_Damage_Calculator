import { describeFormula } from "../src/domain/describe-formula.ts";
import type { FormulaNode } from "../src/domain/formula.ts";
import type { ActionParameterDefinition, DamageSource, DamageType, EffectOperation, EffectTriggerDefinition, ItemDefinition, RuneDefinition } from "../src/domain/model.ts";
import type { AbilitySource } from "./ability-damage.ts";
import { stackThenProc } from "./effect-templates.ts";
import { wikiDurations } from "./wiki-values.ts";
import {
  at, bonus, compilePassive, critShare, custom, enter, entered, event, dealing, gain, guard, inWords, literal, multiplier, opening, optionId, picked, product, state, stat, sum, wounding,
  type Moment, type PassiveContext, type PassiveFragment,
} from "./passive-effects.ts";

/**
 * Building blocks for items and runes, on top of the ones champion passives use. Numbers follow the same
 * notation: names from the patch data, or patterns that read a number from the in-game text.
 */

/** Reads one item or rune from the patch data. The first two functions throw when the value is gone. */
export type PatchSource = {
  value: (name: string) => number;
  formula: (name: string) => FormulaNode;
  ability: Omit<AbilitySource, "ranks">;
};
type Fixed = NonNullable<ItemDefinition["staticModifiers"]>[number] | NonNullable<RuneDefinition["staticModifiers"]>[number];
/** `fixed` is a bonus that belongs to the stats before the combo starts. */
export type GearPart = PassiveFragment | { fixed: (source: PatchSource) => Fixed; text: string };
type Amount = (context: PassiveContext) => FormulaNode;

export const fixed = (text: string, build: (source: PatchSource) => Fixed): GearPart => ({ fixed: build, text });
/** 1 once the value reaches the limit, 0 before that. */
export const reached = (value: FormulaNode, limit: number): FormulaNode => ({ type: "floor", node: { type: "clamp", node: product(value, literal(1 / limit)), min: 0, max: 1 } });
/** 1 while the target has less than this share of its health. */
export const targetBelow = (share: number): FormulaNode => reached({ type: "target-stat", key: "missingHealthShare" }, 1 - share);
export const byRange = (melee: FormulaNode, ranged: FormulaNode): FormulaNode => ({ type: "conditional", condition: "ranged", whenTrue: ranged, whenFalse: melee });
export const lowest = (...nodes: FormulaNode[]): FormulaNode => ({ type: "min", nodes });
/** A value the files store in whole percent. */
export const percent = (node: FormulaNode): FormulaNode => product(node, literal(0.01));
export const abilities: DamageSource[] = ["Q", "W", "E", "R", "P"];
const seconds = (key: string): FormulaNode => state(`since:${key}`);

/** What an attack gains when it strikes critically for sure, for this share of a normal critical strike. */
export const sureCrit = (share: string): Amount => (context) => product(
  sum(literal(1), product(critShare, literal(-1))),
  { type: "max", nodes: [literal(0), sum(product(stat("totalCritDamage"), context.value(share)), literal(-1))] }, stat("totalAttackDamage"),
);

/** Sheen and its upgrades share one charge and one cooldown, so owning two never doubles the hit. */
export const spellblade = (type: DamageType, options: { also?: (context: PassiveContext) => EffectOperation[] } = {}): PassiveFragment => custom((context) => {
  const formula = context.value("SpellbladeDamage");
  return {
    summary: `Spellblade: ${describeFormula(formula)} on the next on-hit attack after an ability`, template: "stacking-proc",
    triggers: stackThenProc({
      id: `${context.key}:spellblade`, key: "spellblade", label: "Spellblade", required: 1, duration: wikiDurations.spellblade.seconds, scope: "participant",
      buildOn: [{ event: "cast" }], releaseOn: [{ event: "on-hit", order: 15 }], cooldown: { key: "spellblade-cooldown", seconds: context.cooldown("SpellbladeCooldown") },
      operations: [context.hit(`${context.name} - Spellblade`, type, formula), ...(options.also?.(context) ?? [])],
    }),
  };
});

/** Changes damage after the hit that starts it, so that hit itself is not changed. */
export const mark = (share: string | Amount, options: { after: "attack" | "ability"; within: string; option?: string; whileState?: string }): PassiveFragment => custom((context) => {
  const formula = typeof share === "string" ? context.value(share) : share(context);
  const label = `${context.name} Mark`;
  const operations: EffectOperation[] = [
    { type: "damage-amplifier", key: "mark", formula, duration: context.time(options.within), label },
    ...(options.whileState ? [{ type: "consume-state" as const, key: options.whileState, label }] : []),
  ];
  return {
    summary: `${label}: ${describeFormula(formula, true)} more damage for ${context.number(options.within)} seconds`, template: "conditional-amplifier",
    parameters: options.option ? [{ on: options.after === "attack" ? ["AA"] : ["Q", "W", "E", "R"], definition: { id: optionId(options.option), type: "boolean", label: options.option, defaultValue: false } }] : [],
    triggers: [{ id: `${context.key}:mark`, event: "after-damage", priority: 20, operations, conditions: [
      dealing, { type: "action-kind", value: options.after }, ...(options.option ? [picked(optionId(options.option))] : []), ...(options.whileState ? [{ type: "state-active" as const, key: options.whileState }] : []),
    ] }],
  };
});

/** A number chosen on a combo step, such as the distance to the target. */
const stepNumber = (label: string, maximum: number, step: number): ActionParameterDefinition => ({ id: `${optionId(label)}${maximum}`, type: "number", label, min: 0, max: maximum, step, defaultValue: 0 });
/** The share of a maximum distance, chosen on a combo step. */
export const distance = (context: PassiveContext, maximum: string, on: string[]) => {
  const most = context.number(maximum);
  const definition = stepNumber("Distance to Target", most, 50);
  return { share: { type: "clamp", node: { type: "input", key: definition.id, coefficient: 1 / most, fallback: 0 }, min: 0, max: 1 } as FormulaNode, parameter: { on, definition } };
};
export const withParameter = (fragment: PassiveFragment, build: (context: PassiveContext) => { on: string[]; definition: ActionParameterDefinition }): PassiveFragment => "build" in fragment ? {
  ...fragment, build: (context) => { const part = fragment.build(context); return { ...part, parameters: [...(part.parameters ?? []), build(context)] }; },
} : fragment;
export { stepNumber };

/** An item the player uses on a combo step. It lasts for a time, and other parts can wait for the state "used". */
export const activate = (lasts: string, cooldown: string): PassiveFragment => custom((context) => {
  const option = `Use ${context.name}`;
  const running: EffectOperation[] = [
    { type: "set-state", key: "used", value: literal(1), duration: context.time(lasts), label: `${context.name} Active` },
    { type: "set-state", key: "used-cooldown", value: literal(1), duration: context.cooldown(cooldown), label: `${context.name} Cooldown` },
  ];
  return {
    summary: `${context.name}: active for ${context.number(lasts)} seconds`, template: "timed-stat-modifier", parameters: [{ on: ["AA", "Q", "W", "E", "R"], definition: { id: optionId(option), type: "boolean", label: option, defaultValue: false } }],
    triggers: at(context, "use", ["step"], 3, running, [picked(optionId(option)), { type: "state-inactive", key: "used-cooldown" }]),
  };
});
/** Extra ability haste for abilities that immobilize, chosen on the combo step. */
export const immobilizingHaste = (haste: string): PassiveFragment => custom((context) => ({
  summary: `${context.name}: ${describeFormula(context.value(haste))} more ability haste for abilities that immobilize`, template: "cooldown-modifier",
  triggers: at(context, "immobilizing-haste", ["cast"], 15, [{ type: "cooldown-modifier", sourceId: "this-ability", mode: "haste", formula: context.value(haste), label: `${context.name} Haste` }], [picked(optionId(IMMOBILIZES))]),
}));
/** Damage an item deals when the player uses it. */
export const strike = (text: string, options: { type: DamageType; cooldown: string; after?: RegExp }): PassiveFragment => bonus(text, { on: ["step"], option: "Use {name}", ...options });

/** Options that several items and runes share, so one switch covers all of them. */
export const IMMOBILIZES = "Immobilizes";
export const ENERGIZED = "Energized";
export const RESETS = "Resets the Attack";

/** Mana collected during the game. */
export const manaflow: PassiveFragment[] = [
  enter("Manaflow Mana", "Extra max mana this item has collected.", { id: "Manaflow", max: "MaxMana", step: 10 }),
  inWords("the mana you enter", gain("mana", (context) => entered(context, "Manaflow"), { label: "Manaflow" })),
];
/** A shield that comes just before damage would bring health below a limit. */
export const lifeline = (amount: string | Amount, options: { below: string; lasts: string; against?: DamageType; fadesAfter?: string | number; cooldown?: string }): PassiveFragment =>
  guard(amount, { saves: true, belowOwnHealth: options.below, lasts: options.lasts, cooldown: options.cooldown ?? "Cooldown", ...(options.against ? { against: options.against } : {}), ...(options.fadesAfter === undefined ? {} : { fadesAfter: options.fadesAfter }) });

/** Less damage from every source at the start of the fight, which ends a while after the first hit. */
export const firstHits = (share: string | Amount, lingers: string): PassiveFragment => multiplier(share, {
  applies: "taken", reduces: true, fades: lingers, setting: { label: "{name} Ready", description: "Lowers damage taken at the start of the fight.", startsOn: true, defensive: true },
});

/** Bonuses that count seconds since the owner first dealt or took damage. */
export const afterCombat = (stats: Array<"armor" | "magicResist">, share: string, wait: RegExp): PassiveFragment => custom((context) => {
  const amount = context.value(share);
  const need = context.number(wait);
  return {
    summary: `${context.name}: ${describeFormula(amount, true)} more bonus armor and magic resist after ${need} seconds of combat`, template: "timed-stat-modifier",
    triggers: [
      opening(context, "after-combat", stats.map((key) => ({
        type: "stat-modifier", key: `after-combat-${key}`, stat: key, mode: "flat", fromBase: true, label: `${context.name} Resistances`,
        formula: product(amount, stat(key === "armor" ? "bonusArmor" : "bonusMagicResist"), reached(seconds("combat"), need)),
      })), []),
      { id: `${context.key}:combat`, event: "after-damage", priority: 10, conditions: [{ type: "event-value", key: "dealt", operator: "eq", value: true }, { type: "state-inactive", key: "combat" }], operations: [{ type: "set-state", key: "combat", value: literal(1), label: `${context.name} Combat` }] },
    ],
  };
});

/** Two kinds of hits that take turns, each with its own stacks. */
export const alternate = (first: Array<[Parameters<typeof gain>[0], string]>, second: Array<[Parameters<typeof gain>[0], string]>, options: { stacks: number | ((context: PassiveContext) => number); within: string }): PassiveFragment => custom((context) => {
  const most = typeof options.stacks === "number" ? options.stacks : options.stacks(context);
  const duration = context.time(options.within);
  const side = (name: "light" | "dark", bonuses: typeof first) => bonuses.map(([key, text]): EffectOperation => ({
    type: "stat-modifier", key: `${name}-${key}`, stat: key, mode: "flat", formula: product(context.value(text), state(name)), activeWhileState: name, label: `${context.name} ${name}`,
  }));
  const pass = (value: number): EffectOperation => ({ type: "set-state", key: "turn", value: literal(value), label: `${context.name} Turn` });
  // An attack that just took its turn is marked with 2 or 3 first, so the same attack never counts for both.
  const step = (id: string, priority: number, turn: number, operations: EffectOperation[]): EffectTriggerDefinition => ({
    id: `${context.key}:turn-${id}`, event: "after-damage", priority, operations,
    conditions: [dealing, { type: "hit", value: true }, { type: "action-kind", value: "attack" }, { type: "state-value", key: "turn", operator: "eq", value: turn }],
  });
  const add = (name: string): EffectOperation => ({ type: "increment-state", key: name, amount: literal(1), maximum: literal(most), duration, label: `${context.name} Stacks` });
  return {
    summary: `${context.name}: attacks take turns to give resistances and penetration, up to ${most} stacks each`, template: "timed-stat-modifier",
    triggers: [
      opening(context, "turns", [{ type: "set-state", key: "turn", value: literal(0), label: `${context.name} Turn` }], []),
      opening(context, "turn-stats", [...side("light", first), ...side("dark", second)], []),
      step("light", 15, 0, [add("light"), pass(2)]), step("dark", 16, 1, [add("dark"), pass(3)]), step("next-dark", 17, 2, [pass(1)]), step("next-light", 18, 3, [pass(0)]),
    ],
  };
});

/** Attacks repeat their on-hit effects once a stat bonus of the same item is fully stacked. */
export const phantomHit = (stackKey: string, full: string, every: RegExp, within: string): PassiveFragment => custom((context) => ({
  summary: `${context.name}: every ${context.number(every)} attacks at full stacks repeat on-hit effects`, template: "stacking-proc",
  triggers: [
    ...at(context, "phantom-build", ["attack"], 8, [{ type: "increment-state", key: "phantom", amount: literal(1), maximum: literal(context.number(every)), duration: context.time(within), label: `${context.name} Phantom Stack` }],
      [{ type: "state-value", key: stackKey, operator: "gte", value: context.number(full) }]),
    ...at(context, "phantom-hit", ["attack"], 9, [{ type: "repeat-on-hit", label: `${context.name} Repeat` }, { type: "consume-state", key: "phantom", label: `${context.name} Phantom Used` }],
      [{ type: "state-value", key: "phantom", operator: "gte", value: context.number(every) }]),
  ],
}));

/** More damage from the champion's own abilities for every ability that already hit. */
export const growingAbilities = (share: Amount, stacks: string, within: string): PassiveFragment => custom((context) => {
  const single = share(context);
  const most = context.number(stacks);
  return {
    summary: `${context.name}: abilities and passives deal ${describeFormula(single, true)} more damage per ability that already hit, up to ${most} times`, template: "conditional-amplifier",
    triggers: [
      opening(context, "growing", [{ type: "damage-amplifier", key: "growing", from: abilities, live: true, formula: product(single, state("growing")), label: context.name }], []),
      { id: `${context.key}:growing-stack`, event: "after-damage", priority: 14, conditions: [dealing, { type: "hit", value: true }, { type: "action-kind", value: "ability" }], operations: [{ type: "increment-state", key: "growing", amount: literal(1), maximum: literal(most), duration: context.time(within), label: `${context.name} Stacks` }] },
    ],
  };
});

/** Damage once enough of the target's health was dealt in a short time. */
export const burst = (text: string, options: { share: string; within: string; after: string; type: DamageType }): PassiveFragment => custom((context) => {
  const formula = context.value(text);
  return {
    summary: `${context.name}: ${describeFormula(formula)} after dealing ${context.number(options.share) * 100}% of the target's max health within ${context.number(options.within)} seconds`, template: "scheduled-damage",
    triggers: [{
      id: `${context.key}:burst`, event: "after-damage", priority: 30, conditions: [dealing, { type: "recent-damage", seconds: context.number(options.within), share: context.number(options.share) }, { type: "state-inactive", key: "burst-cooldown" }],
      operations: [
        { type: "schedule-damage", label: context.name, damageType: options.type, formula, formulaLabel: describeFormula(formula), delay: context.time(options.after) },
        { type: "set-state", key: "burst-cooldown", value: literal(1), duration: context.cooldown("Cooldown"), label: `${context.name} Cooldown` },
      ],
    }],
  };
});

/** Less damage from critical strikes of attacks. The hit says which share of it came from the critical strike. */
export const softerCrits = (share: string): PassiveFragment => custom((context) => {
  const amount = context.value(share);
  return {
    summary: `${context.name}: critical strikes deal ${describeFormula(amount, true)} less damage`, template: "conditional-amplifier",
    triggers: [opening(context, "soften-critical", [{ type: "soften-critical", label: context.name, formula: amount }], []), ...(["attack", "Q", "W", "E", "R"] as const).map((from): EffectTriggerDefinition => ({ id: `${context.key}:softer-crits-${from.toLowerCase()}`, event: "before-damage", priority: 10, conditions: [from === "attack" ? { type: "action-kind", value: "attack" } : { type: "ability-key", value: from }], operations: [
      { type: "damage-amplifier", key: `softer-crits-${from.toLowerCase()}`, applies: "taken", from: [from], formula: product(amount, event("criticalDamageShare"), literal(-1)), label: context.name },
    ] }))],
  };
});

/** The other side gets less healing after damage of this type. */
export const wounds = (after: "physical" | "magic"): PassiveFragment => wounding({ after: () => [{ type: "event-value", key: after, operator: "eq", value: true }], says: `after ${after} damage` });

/** An effect after the damage of one ability slot. */
export const afterAbility = (slot: "R", operations: (context: PassiveContext) => EffectOperation[], summary: Amount): PassiveFragment => custom((context) => ({
  summary: `${context.name}: ${describeFormula(summary(context))} less magic resist after an ultimate hits`, template: "resistance-modifier",
  triggers: [{ id: `${context.key}:after-${slot.toLowerCase()}`, event: "after-damage", priority: 12, conditions: [dealing, { type: "hit", value: true }, { type: "ability-key", value: slot }], operations: operations(context) }],
}));

/** Lowers what is left of the cooldown of basic abilities. */
export const quicken = (share: string): PassiveFragment => custom((context) => ({
  summary: `${context.name}: attacks shorten basic ability cooldowns by ${describeFormula(context.value(share), true)} of what is left`, template: "cooldown-modifier",
  triggers: at(context, "quicken", ["attack"] satisfies Moment[], 15, [{ type: "cooldown-modifier", sourceId: "basic-abilities", mode: "remaining-percent", formula: context.value(share), label: `${context.name} Cooldown` }]),
}));

/** The name of the item or rune is already on screen, so its own parts leave it out. */
const withoutName = (text: string, name: string) => {
  const rest = text.startsWith(name) ? text.slice(name.length).replace(/^(?: - |: | )/, "") : text;
  return rest.replace(/^[a-z]/, (letter) => letter.toUpperCase()).replace(/\.$/, "");
};
const sentence = (text: string) => /[.!?]$/.test(text) ? text : `${text}.`;

/** Builds one item or rune and derives its label from the parts, so a label can never claim more than what was built. */
export function compileGear(kind: "item" | "rune", entry: ItemDefinition | RuneDefinition, parts: GearPart[], source: PatchSource): ItemDefinition["classification"] {
  const isFixed = (part: GearPart): part is Extract<GearPart, { fixed: unknown }> => "fixed" in part;
  const model = compilePassive(entry.id, entry.name, parts.filter((part): part is PassiveFragment => !isFixed(part)), source.ability, "P", kind);
  const bonuses = parts.filter(isFixed);
  entry.staticModifiers = bonuses.map((part) => part.fixed(source)) as never;
  entry.effectPrograms = model.programs;
  entry.inputs = model.inputs;
  entry.actionParameters = model.parameters;
  const texts = (key: "gap" | "aside") => parts.flatMap((part) => key in part ? [sentence((part as Record<typeof key, string>)[key])] : []);
  const counted = [...bonuses.map((part) => part.text), ...model.components.filter((component) => component.coverage === "modeled").map((component) => `${component.label}: ${component.description}`)];
  const [gaps, asides] = [texts("gap"), texts("aside")];
  entry.coverageNote = [
    ...(counted.length ? [`Counted: ${[...new Set(counted.map((text) => withoutName(text, entry.name)))].join("; ")}.`] : []), ...(gaps.length ? [`Not counted yet: ${gaps.join(" ")}`] : []), ...asides,
  ].join(" ");
  if (gaps.length) return counted.length ? "partial" : "unsupported";
  return counted.length ? "modeled" : kind === "item" ? "stat-only" : "out-of-scope";
}
