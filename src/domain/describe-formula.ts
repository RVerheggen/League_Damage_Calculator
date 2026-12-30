import { evaluateFormula, type FormulaNode } from "./formula.ts";

const UNDESCRIBED = "Uses the numbers of this patch";

const statLabels: Record<string, string> = {
  AttackDamage: "AD",
  AbilityPower: "AP",
  Armor: "armor",
  MagicResist: "magic resist",
  MaxHealth: "health",
  Mana: "mana",
  AttackSpeed: "attack speed",
  CritChance: "critical chance",
  CritDamage: "critical damage",
  Lethality: "lethality",
};

const plainStats: Record<string, string> = {
  itemHealth: "health from items",
  itemStatKinds: "different item stats",
  uncappedCritChance: "critical chance",
  healShieldPower: "heal and shield power",
  manaRegenPercent: "base mana regen",
};

const targetLabels: Record<string, string> = {
  maxHealth: "target max health",
  bonusHealth: "target bonus health",
  currentHealth: "target current health",
  missingHealth: "target missing health",
  missingHealthShare: "of the target's missing health share",
  armor: "target armor",
  magicResist: "target magic resist",
};

/** Very small shares keep two digits, so they never read as zero. */
const round = (value: number) => String(Number(Math.abs(value) < 0.01 ? value.toPrecision(2) : value.toFixed(3)));

/** Turns the key of an entered value into words: "champion:63:P:collected" is a stack, "passivePlantHits" are plant hits. */
function inputLabel(key: string) {
  const name = key.split(":").at(-1)!.replace(/^passive(?=[A-Z])/, "");
  return name === "collected" ? "stack" : name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
}

function numbers(values: number[], scale: number, percent: boolean) {
  const scaled = values.map((value) => round(value * scale * (percent ? 100 : 1)));
  const shown = scaled.every((value) => value === scaled[0]) ? scaled.slice(0, 1) : scaled;
  return `${shown.join(" / ")}${percent ? "%" : ""}`;
}

function statLabel(key: string) {
  if (key === "missingHealthShare") return "missing health share";
  if (key in plainStats) return plainStats[key];
  const match = key.match(/^(base|bonus|total)(.+)$/);
  if (!match) return key;
  const label = statLabels[match[2]] ?? match[2];
  return match[2] === "AbilityPower" ? label : `${match[1]} ${label}`;
}

function constantValues(node: FormulaNode): number[] | null {
  if (node.type === "literal") return [node.value];
  if (node.type === "ranked") return node.values;
  if ((node.type === "sum" || node.type === "product") && node.nodes.length) {
    const parts = node.nodes.map(constantValues);
    if (parts.some((entry) => entry === null)) return null;
    const known = parts as number[][];
    const adds = node.type === "sum";
    return Array.from({ length: Math.max(...known.map((entry) => entry.length)) }, (_, index) =>
      known.reduce((total, entry) => adds ? total + (entry[index] ?? entry.at(-1) ?? 0) : total * (entry[index] ?? entry.at(-1) ?? 1), adds ? 0 : 1));
  }
  return null;
}

const flattenSum = (nodes: FormulaNode[]): FormulaNode[] => nodes.flatMap((node) => (node.type === "sum" ? flattenSum(node.nodes) : [node]));

/** Nested products and single-term sums carry no meaning of their own, so they read as one product. */
const flattenProduct = (nodes: FormulaNode[]): FormulaNode[] => nodes.flatMap((node) => {
  if (node.type === "product") return flattenProduct(node.nodes);
  return node.type === "sum" && node.nodes.length === 1 ? flattenProduct(node.nodes) : [node];
});

/** Reads a stat term as one coefficient per rank, or null when the node is anything else. */
function statTerm(node: FormulaNode): { key: string; coefficients: number[] } | null {
  if (node.type === "stat") return { key: node.key, coefficients: [node.coefficient ?? 1] };
  if (node.type !== "product" || node.nodes.length !== 2) return null;
  const stat = node.nodes.find((entry) => entry.type === "stat");
  const constant = node.nodes.map(constantValues).find((entry) => entry !== null);
  return stat?.type === "stat" && constant ? { key: stat.key, coefficients: constant.map((value) => value * (stat.coefficient ?? 1)) } : null;
}

/** Combines repeated stat terms, so an empowered attack minus its base attack reads as the bonus alone. */
function mergeStatTerms(nodes: FormulaNode[]): FormulaNode[] {
  const merged: FormulaNode[] = [];
  const positions = new Map<string, number>();
  for (const node of flattenSum(nodes)) {
    const term = statTerm(node);
    const position = term ? positions.get(term.key) : undefined;
    const existing = position === undefined ? null : statTerm(merged[position]);
    if (!term) merged.push(node);
    else if (position === undefined || !existing) {
      positions.set(term.key, merged.length);
      merged.push(node);
    } else {
      const length = Math.max(term.coefficients.length, existing.coefficients.length);
      const values = Array.from({ length }, (_, index) => (term.coefficients[index] ?? term.coefficients.at(-1) ?? 0) + (existing.coefficients[index] ?? existing.coefficients.at(-1) ?? 0));
      merged[position] = { type: "product", nodes: [{ type: "ranked", values }, { type: "stat", key: term.key }] };
    }
  }
  return merged.filter((node) => statTerm(node)?.coefficients.some((value) => Math.abs(value) > 1e-6) ?? true);
}

/** Renders a compiled formula as the short text shown beside a damage packet. */
export function describeFormula(node: FormulaNode, percent = false, scale = 1): string {
  switch (node.type) {
    case "literal": return numbers([node.value], scale, percent);
    case "ranked": return numbers(node.values, scale, percent);
    case "stat": {
      const coefficient = (node.coefficient ?? 1) * scale;
      // These stats are shares themselves, so they read per 100% instead of per 100 points.
      if (/(CritChance|CritDamage|AttackSpeed)$/.test(node.key) && (percent || Math.abs(coefficient) > 5)) return `${round(coefficient * (percent ? 100 : 1))}${percent ? "%" : ""} per 100% ${statLabel(node.key)}`;
      return percent
        ? `${round(coefficient * 10000)}% per 100 ${statLabel(node.key)}`
        : `${round(coefficient * 100)}% ${statLabel(node.key)}`;
    }
    case "target-stat": return `${round((node.coefficient ?? 1) * scale * 100)}% ${targetLabels[node.key] ?? node.key}`;
    case "input": {
      const label = inputLabel(node.key);
      const amount = (node.coefficient ?? 1) * scale;
      if (label === "bonus move speed") return `${round(amount * 100)}% ${label}`;
      return amount === 1 && !percent ? `number of ${label === "stack" ? "stacks" : label}` : `${round(amount * (percent ? 100 : 1))}${percent ? "%" : ""} per ${label}`;
    }
    case "event": return node.key === "criticalMultiplier" ? "critical strike multiplier" : node.key === "critShare" ? "critical strike chance" : UNDESCRIBED;
    case "ranked-level-interpolation": return `${numbers(node.starts, scale, percent)} to ${numbers(node.ends, scale, percent)} by level`;
    case "clamp": return describeFormula(node.node, percent, scale);
    case "counter": {
      const amount = (node.coefficient ?? 1) * scale;
      return amount === 1 && !percent ? "collected stacks" : `${round(amount * (percent ? 100 : 1))}${percent ? "%" : ""} per collected stack`;
    }
    case "state": return "number of stacks";
    case "level-interpolation": return round(node.start * scale) === round(node.end * scale) ? numbers([node.start], scale, percent) : `${numbers([node.start], scale, percent)} to ${numbers([node.end], scale, percent)} by level`;
    case "breakpoints": return `${numbers(node.values.map((entry) => entry.value), scale, percent)} by level`;
    case "level-breakpoints": {
      const atLevel = (championLevel: number) => numbers([evaluateFormula(node, { spellRank: 1, championLevel, effects: {}, named: {}, stats: {}, conditions: {} })], scale, percent);
      return `${atLevel(1)} to ${atLevel(18)} by level`;
    }
    case "level-table": {
      const values = [node.values[1] ?? node.values[0] ?? 0, node.values[18] ?? node.values.at(-1) ?? 0];
      return values[0] === values[1] ? numbers([values[0]], scale, percent) : `${numbers([values[0]], scale, percent)} to ${numbers([values[1]], scale, percent)} by level`;
    }
    case "sum": return mergeStatTerms(node.nodes).map((entry) => describeFormula(entry, percent, scale)).join(" + ").replaceAll("+ -", "- ");
    case "between": return `${describeFormula(node.from, percent, scale)} to ${describeFormula(node.to, percent, scale)} by ${node.scale}`;
    case "floor": return `whole steps of ${describeFormula(node.node, percent, scale)}`;
    case "max": return `max(${node.nodes.map((entry) => describeFormula(entry, percent, scale)).join(", ")})`;
    case "min": return `min(${node.nodes.map((entry) => describeFormula(entry, percent, scale)).join(", ")})`;
    case "product": {
      const nodes = flattenProduct(node.nodes);
      const target = nodes.find((entry) => entry.type === "target-stat");
      const stat = nodes.find((entry) => entry.type === "stat");
      const constants = nodes.map(constantValues).filter((entry): entry is number[] => entry !== null);
      const others = nodes.filter((entry) => entry !== target && entry !== stat && constantValues(entry) === null);
      const length = Math.max(1, ...constants.map((entry) => entry.length));
      const factors = Array.from({ length }, (_, index) => constants.reduce((total, entry) => total * (entry[index] ?? entry.at(-1) ?? 1), scale));
      const flat = factors.every((value) => value === factors[0]) ? factors[0] : null;
      if (target?.type === "target-stat") {
        const label = targetLabels[target.key] ?? target.key;
        if (!others.length && !stat) return `${numbers(factors, target.coefficient ?? 1, true)} ${label}`;
        if (others.length === 1 && !stat && flat !== null) return `(${describeFormula(others[0], true, flat * (target.coefficient ?? 1))}) ${label}`;
      } else if (stat?.type === "stat" && !others.length) {
        const coefficient = stat.coefficient ?? 1;
        if (/(CritChance|CritDamage|AttackSpeed)$/.test(stat.key) && factors.every((value) => value * coefficient > 5)) return `${numbers(factors, coefficient, false)} per 100% ${statLabel(stat.key)}`;
        return percent
          ? `${numbers(factors, coefficient * 100, true)} per 100 ${statLabel(stat.key)}`
          : `${numbers(factors, coefficient, true)} ${statLabel(stat.key)}`;
      } else if (!stat && others.length === 1 && flat !== null) {
        return flat === 1 ? describeFormula(others[0], percent) : describeFormula(others[0], percent, flat);
      }
      // Anything else reads as its factors, so no part of the result stays hidden.
      const constant = constants.length ? numbers(factors, 1, percent && !target) : scale !== 1 || (percent && !target) ? numbers([scale], 1, percent) : null;
      const described = [...others.map((entry) => `(${describeFormula(entry)})`), ...(stat ? [describeFormula(stat)] : []), ...(target ? [describeFormula(target)] : [])];
      if (described.some((entry) => entry.includes(UNDESCRIBED))) return UNDESCRIBED;
      return [...described, ...(constant && constant !== "1" ? [constant] : [])].join(" x ");
    }
    case "conditional": return node.condition === "ranged" ? `${describeFormula(node.whenFalse, percent, scale)} (melee) or ${describeFormula(node.whenTrue, percent, scale)} (ranged)` : UNDESCRIBED;
    default: return UNDESCRIBED;
  }
}
