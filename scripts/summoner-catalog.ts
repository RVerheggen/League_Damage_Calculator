import { describeFormula } from "../src/domain/describe-formula.ts";
import type { SummonerSpellDefinition } from "../src/domain/model.ts";
import type { PatchSource } from "./gear-effects.ts";
import { aside, compilePassive, custom, literal, product, type PassiveContext, type PassiveFragment } from "./passive-effects.ts";
import { summonerTicks } from "./wiki-values.ts";

/**
 * What every summoner spell of the normal map does in a combo. Numbers are names from the record of the
 * spell in the patch data. A spell only runs its own effects, so its triggers need no conditions.
 */
export type SummonerEntry = Pick<SummonerSpellDefinition, "casters" | "stoppedBySpellShield"> & { record: string; parts: PassiveFragment[] };

const cast = (context: PassiveContext, id: string, priority = 20) => ({ id: `${context.key}:${id}`, event: "summoner-cast" as const, priority, conditions: [] });
const percent = (context: PassiveContext, name: string) => product(context.value(name), literal(0.01));
const nothing = (text: string): SummonerEntry["parts"] => [aside(text)];

const ignite = custom((context) => {
  const formula = context.value("TooltipTrueDamageCalculation");
  const seconds = context.number("DotDuration");
  const every = summonerTicks[14].seconds;
  // The first tick comes with the cast.
  const ticks = Math.floor(seconds / every) + 1;
  return {
    summary: `${context.name}: ${describeFormula(formula)} as true damage in ${ticks} ticks, and ${describeFormula(context.value("GrievousAmount"), true)} less healing for ${seconds} seconds`, template: "scheduled-damage",
    triggers: [{ ...cast(context, "burn"), operations: [
      { type: "schedule-damage", label: context.name, damageType: "true", formula, formulaLabel: `${describeFormula(formula)} over ${ticks} ticks`, delay: literal(0), tickCount: literal(ticks), tickInterval: literal(every), replaceKey: "burn" },
      { type: "wounds", label: `${context.name} Wounds`, formula: context.value("GrievousAmount"), duration: context.time("DotDuration") },
    ] }],
  };
});

const smite = custom((context) => ({
  summary: `${context.name}: ${describeFormula(context.value("FirstPVPDamage"))} true damage to a champion once it is upgraded`, template: "direct-damage",
  triggers: [{ ...cast(context, "hit"), operations: [context.hit(context.name, "true", context.value("FirstPVPDamage"))] }],
}));

const exhaust = custom((context) => ({
  summary: `${context.name}: the attacker deals ${describeFormula(percent(context, "DamageReduction"), true)} less physical and magic damage for ${context.number("DebuffDuration")} seconds`, template: "conditional-amplifier",
  triggers: [{ ...cast(context, "weaken"), operations: (["physical", "magic"] as const).map((damageType) => ({
    type: "damage-amplifier" as const, key: `weaken-${damageType}`, applies: "taken" as const, damageType, formula: product(percent(context, "DamageReduction"), literal(-1)), duration: context.time("DebuffDuration"), label: context.name,
  })) }],
}));

const barrier = custom((context) => ({
  summary: `${context.name}: a shield of ${describeFormula(context.value("ShieldStrength"))} for ${context.number("ShieldDuration")} seconds`, template: "shield-with-lockout",
  triggers: [{ ...cast(context, "shield"), operations: [{ type: "shield", label: context.name, formula: context.value("ShieldStrength"), duration: context.time("ShieldDuration") }] }],
}));

const heal = custom((context) => {
  const formula = context.value("TotalHeal");
  const recent = "recent-heal";
  const remember = { type: "set-state" as const, key: recent, value: literal(1), duration: context.time("DebuffDuration"), label: `${context.name} Recently` };
  const heals = (amount: typeof formula) => ({ type: "heal" as const, label: context.name, formula: amount });
  return {
    summary: `${context.name}: heals ${describeFormula(formula)}, ${describeFormula(context.value("StackingHealDebuff"), true)} less when it was already used in the last ${context.number("DebuffDuration")} seconds`, template: "limited-attack-state",
    triggers: [
      // The weaker heal is checked first, so one cast never counts twice.
      { ...cast(context, "again", 10), conditions: [{ type: "state-active", key: recent }], operations: [heals(product(formula, { type: "sum", nodes: [literal(1), product(context.value("StackingHealDebuff"), literal(-1))] })), remember] },
      { ...cast(context, "heal"), conditions: [{ type: "state-inactive", key: recent }], operations: [heals(formula), remember] },
    ],
  };
});

const cleanse = custom((context) => ({
  summary: `${context.name}: ends the damage of Ignite and the effect of Exhaust, but not the wounds of Ignite`, template: "limited-attack-state",
  triggers: [{ ...cast(context, "cleanse"), operations: [{ type: "cleanse", label: context.name }] }],
}));

export const summonerCatalog: Readonly<Record<number, SummonerEntry>> = {
  1: { record: "SummonerBoost", casters: ["attacker", "defender"], parts: [cleanse] },
  3: { record: "SummonerExhaust", casters: ["defender"], parts: [exhaust] },
  4: { record: "SummonerFlash", casters: [], parts: nothing("It only moves the champion.") },
  6: { record: "SummonerHaste", casters: [], parts: nothing("It only changes move speed.") },
  7: { record: "SummonerHeal", casters: ["defender"], parts: [heal] },
  11: { record: "SummonerSmite", casters: ["attacker"], stoppedBySpellShield: true, parts: [smite] },
  12: { record: "SummonerTeleport", casters: [], parts: nothing("It only moves the champion.") },
  14: { record: "SummonerDot", casters: ["attacker"], parts: [ignite] },
  21: { record: "SummonerBarrier", casters: ["defender"], parts: [barrier] },
};

/** Fills in the effects of one summoner spell and describes them from the parts that were built. */
export function compileSummonerSpell(spell: SummonerSpellDefinition, { parts }: SummonerEntry, source: PatchSource): SummonerSpellDefinition["classification"] {
  const model = compilePassive(spell.id, spell.name, parts, source.ability, "P", "summoner");
  spell.effectPrograms = model.programs;
  spell.coverageNote = model.components.map((component) => component.coverage === "modeled" ? `${component.description.replace(/^[a-z]/, (letter) => letter.toUpperCase())}.` : component.description).join(" ");
  return model.programs.length ? "modeled" : "out-of-scope";
}
