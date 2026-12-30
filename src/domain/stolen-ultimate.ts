import type { FormulaNode } from "./formula";
import type { ChampionDefinition, SpellDefinition } from "./model";

type Ratios = NonNullable<SpellDefinition["copiesUltimate"]>;

const copyingSpell = (champion: ChampionDefinition | null) => champion?.spells.find((spell) => spell.copiesUltimate);

/** The attacker setting that holds the champion whose ultimate is used. Without it the target's ultimate is used. */
export const stolenUltimateInput = (championId: number) => `champion:${championId}:R:stolen`;

/** The champion whose ultimate this champion casts, or null when it casts its own. */
export function stolenFrom(champion: ChampionDefinition | null, inputs: Record<string, boolean | number | string>, targetId: number): number | null {
  if (!champion || !copyingSpell(champion)) return null;
  const chosen = inputs[stolenUltimateInput(champion.id)];
  return typeof chosen === "number" ? chosen : targetId;
}

const formulasOf = (spell: SpellDefinition) => [
  ...(spell.damage?.parts.map((part) => part.formula) ?? []),
  ...(!spell.damage && spell.primaryCalculation && spell.calculations?.[spell.primaryCalculation] ? [spell.calculations[spell.primaryCalculation].formula] : []),
];

const children = (node: FormulaNode): FormulaNode[] => node.type === "between" ? [node.from, node.to, node.position]
  : node.type === "conditional" ? [node.whenTrue, node.whenFalse]
  : "nodes" in node ? node.nodes : "node" in node ? [node.node] : [];
const usesAbilityPower = (node: FormulaNode): boolean => (node.type === "stat" && /AbilityPower$/.test(node.key)) || children(node).some(usesAbilityPower);

function convert(node: FormulaNode, ratios: Ratios): FormulaNode {
  const next = (entry: FormulaNode) => convert(entry, ratios);
  if (node.type === "stat") {
    const share = node.key === "totalAttackDamage" ? ratios.perAttackDamage : node.key === "bonusAttackDamage" ? ratios.perBonusAttackDamage : null;
    return share === null ? node : { type: "stat", key: "totalAbilityPower", coefficient: (node.coefficient ?? 1) * share };
  }
  if (node.type === "between") return { ...node, from: next(node.from), to: next(node.to), position: next(node.position) };
  if (node.type === "conditional") return { ...node, whenTrue: next(node.whenTrue), whenFalse: next(node.whenFalse) };
  if ("nodes" in node) return { ...node, nodes: node.nodes.map(next) };
  return "node" in node ? { ...node, node: next(node.node) } : node;
}

/** The same champion with the ultimate of another one in place of its own, scaled the way the thief uses it. */
export function withStolenUltimate(champion: ChampionDefinition, owner: ChampionDefinition | null): ChampionDefinition {
  const own = copyingSpell(champion);
  if (!own?.copiesUltimate) return champion;
  const ratios = own.copiesUltimate;
  const replace = (spell: SpellDefinition, parameters: ChampionDefinition["actions"][number]["parameters"] = []): ChampionDefinition => ({
    ...champion,
    spells: champion.spells.map((entry) => entry === own ? spell : entry),
    actions: champion.actions.map((entry) => entry.kind === "ability" && entry.key === own.key ? { ...entry, label: spell.name, parameters } : entry),
  });
  if (!owner) return champion;
  const stolen = owner.spells.find((spell) => spell.key === "R");
  if (!stolen || stolen.copiesUltimate) return replace({ ...own, classification: "unsupported", coverageNote: `${owner.name} has no ultimate of their own to steal. Choose another champion for ${own.name}.` });

  const converts = !formulasOf(stolen).some(usesAbilityPower);
  const primary = stolen.primaryCalculation && stolen.calculations?.[stolen.primaryCalculation];
  const changesLaterHits = owner.effectPrograms.some((program) => program.sourceId === `champion:${owner.id}:R`)
    || (!stolen.damageType && stolen.classification !== "out-of-scope");
  return replace({
    ...stolen,
    key: own.key,
    cooldown: own.cooldown,
    castable: true,
    ...(converts && stolen.damage ? { damage: { ...stolen.damage, parts: stolen.damage.parts.map((part) => ({ ...part, formula: convert(part.formula, ratios), ...(part.crit ? { crit: convert(part.crit, ratios) } : {}) })) } } : {}),
    ...(converts && primary ? { calculations: { ...stolen.calculations, [stolen.primaryCalculation!]: { ...primary, formula: convert(primary.formula, ratios) } } } : {}),
    ...(changesLaterHits ? {
      classification: "partial" as const,
      coverageNote: `Only the direct damage of ${stolen.name} counts for ${champion.name}. What it changes about later hits is not included.`,
    } : {}),
  // Options of the owner's passive do not come with the ultimate.
  }, (owner.actions.find((entry) => entry.kind === "ability" && entry.key === "R")?.parameters ?? []).filter((parameter) => !parameter.id.startsWith("passive")));
}
