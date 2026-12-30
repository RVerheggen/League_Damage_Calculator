import type { SpellDefinition } from "../src/domain/model.ts";

/** Cooldowns that follow something else than ability haste, with the names of their numbers in the patch data. The rules come from the wiki page of each champion. */
type CooldownRule =
  /** Falls in a straight line to its lowest value, which it has at this much bonus armor and magic resist together. */
  | { least: string; atResistance: string }
  /** Every full set of stacks takes a share off what is left. */
  | { base: string; stacksPerStep: string; sharePerStep: string }
  /** Each direction waits for itself. Bonus attack speed counts as haste for that wait. */
  | { perDirection: string; hastePerAttackSpeed: string }
  /** A hit makes one direction of another ability ready again. */
  | { refreshesDirectionOf: string };

export const cooldownCatalog: Readonly<Record<string, CooldownRule>> = {
  "45:W": { base: "BaseCooldown", stacksPerStep: "Spell.VeigarPassive:PStacksPerDarkMatterCDR", sharePerStep: "Spell.VeigarPassive:DarkMatterCDRIncrement" },
  "200:Q": { perDirection: "PerSideCooldown", hastePerAttackSpeed: "PerSideCDAttackSpeedMultiplier" },
  "200:W": { refreshesDirectionOf: "Q" },
  "897:Q": { least: "MinCD", atResistance: "DefenseCapforCooldown" },
};

export function applyCooldownRule(key: string, spell: Pick<SpellDefinition, "cooldown" | "cooldownByResistance" | "cooldownByStacks" | "directions" | "refreshesDirectionOf">, data: (name: string) => number[] | null) {
  const rule = cooldownCatalog[key];
  if (!rule) return;
  const values = (name: string) => {
    const found = data(name)?.slice(0, 5);
    if (!found?.length || !found.every((value) => value > 0)) throw new Error(`${name} is not in the patch data`);
    return found;
  };
  if ("least" in rule) spell.cooldownByResistance = { least: values(rule.least)[0], at: values(rule.atResistance)[0] };
  else if ("base" in rule) {
    spell.cooldown = values(rule.base);
    spell.cooldownByStacks = { input: `champion:${key.split(":")[0]}:P:collected`, per: values(rule.stacksPerStep)[0], share: values(rule.sharePerStep)[0] };
  } else if ("perDirection" in rule) spell.directions = { cooldown: values(rule.perDirection), hastePerAttackSpeed: values(rule.hastePerAttackSpeed)[0] };
  else spell.refreshesDirectionOf = rule.refreshesDirectionOf;
}
