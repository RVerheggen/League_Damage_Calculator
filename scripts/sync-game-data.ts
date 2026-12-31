/* eslint-disable @typescript-eslint/no-explicit-any */
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { compileAbilityDamage, remainingBehavior, type AbilitySource } from "./ability-damage.ts";
import { abilityDamageCatalog } from "./ability-damage-catalog.ts";
import { aside, compilePassive } from "./passive-effects.ts";
import { abilitiesNeverCast, abilityStateCatalog, passiveCatalog, passivesWithoutDamage, petRecords } from "./passive-catalog.ts";
import { applyChampionCatalog, isModeled, reviewedModules } from "./champion-effect-catalog.ts";
import { describeFormula } from "../src/domain/describe-formula.ts";
import { evaluateFormula, type FormulaNode } from "../src/domain/formula.ts";
import type { EffectProgramDefinition, DamageType, ItemDefinition, RuneDefinition, SummonerSpellDefinition } from "../src/domain/model.ts";
import { itemModules, runeModules, type PatchSource } from "./global-effect-catalog.ts";
import { compileSummonerSpell, summonerCatalog } from "./summoner-catalog.ts";
import { applyCooldownRule } from "./cooldown-catalog.ts";
import { abilitiesApplyingOnHit, attackResetItems, attackResets, attackSpeedLimits, basicDamage, cooldownsByAttackSpeed, copiedActives, copiedUltimates, crowdControlWithoutDamage, gravesAmmo, innateStatKinds } from "./wiki-values.ts";
import { validateReviewCatalog } from "./catalog-validation.ts";
import { compareEvidence, spellValues, type EvidenceFile, type Ledger, type SourceEvidence } from "./review-ledger.ts";
import { buildPatchReport, type ReviewedSource, type Snapshot } from "./patch-report.ts";
import { validateActionDefinitions, validateEffectPrograms } from "../src/domain/effect-program-validation.ts";

const CDRAGON = "https://raw.communitydragon.org";
let cdragonGameData =
  `${CDRAGON}/latest/plugins/rcp-be-lol-game-data/global/default/v1`;
const SCHEMA_VERSION = 3;
let resolvedAssetPatch = "latest";

type Json = Record<string, unknown> | unknown[];

type SourceRecord = {
  url: string;
  sha256: string;
};

async function getJson<T extends Json>(url: string): Promise<{ data: T; source: SourceRecord }> {
  const response = await fetch(url, { headers: { "user-agent": "patch-data-sync/1.0" } });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  const text = await response.text();
  return {
    data: JSON.parse(text) as T,
    source: { url, sha256: createHash("sha256").update(text).digest("hex") },
  };
}

function cleanHtml(value = "") {
  return value
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/@[^@]+@/g, "")
    .replace(/[\u2013\u2014]/g, " - ")
    .replace(/\s+/g, " ")
    .trim();
}

function itemTextSections(value = "") {
  const statsMatch = value.match(/<stats\b[^>]*>([\s\S]*?)<\/stats>/i);
  const statsText = statsMatch?.[1]
    .split(/<br\s*\/?>/i)
    .map((line) => cleanHtml(line))
    .filter(Boolean) ?? [];
  const effectText = cleanHtml(statsMatch ? value.replace(statsMatch[0], "") : value);
  return { statsText, effectText };
}

function assetUrl(assetPath = "") {
  if (!assetPath) return "";
  const normalized = assetPath
    .replace(/^\/lol-game-data\/assets\//i, "plugins/rcp-be-lol-game-data/global/default/")
    .replace(/^\//, "")
    .toLowerCase();
  return `${CDRAGON}/${resolvedAssetPatch}/${normalized}`;
}

function rankValues(spell: any): number[] {
  const candidates = Object.values(spell.effectAmounts ?? {})
    .filter(Array.isArray)
    .map((values: any) => values.slice(1, 6).map(Number))
    .filter((values: number[]) => values.some((value) => value >= 15 && value <= 1200))
    .filter((values: number[]) => values.every((value) => Number.isFinite(value) && value >= 0));
  const progressive = candidates.find((values) => values.some((value: number, index: number) => index > 0 && value !== values[0]));
  return progressive ?? candidates[0] ?? [0, 0, 0, 0, 0];
}

/** Some descriptions only point at another text. Mode 1 is Summoner's Rift. */
function resolveTextPointers(value: string, strings: Record<string, string>, depth = 0): string {
  if (depth > 4) return value;
  return value.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (pointer, name: string) => {
    // The game shows one of two texts, so both are given.
    if (/@ChampRange@/i.test(name)) return resolveTextPointers(["1", "2"].map((range) => `{{${name.replace(/@ChampRange@/i, range)}}}`).join("|"), strings, depth + 1).replace("|", " (melee) or ").concat(" (ranged)");
    const text = strings[name.replace(/@GameModeInteger@/gi, "1").toLowerCase()];
    return typeof text === "string" ? resolveTextPointers(text, strings, depth + 1) : pointer;
  });
}

/** Descriptions can name several damage types, so the tag around the used calculation decides. */
function damageType(description: string, calculationName?: string | null) {
  if (calculationName) {
    for (const [, tag, body] of description.matchAll(/<(true|magic|physical)Damage>(.*?)<\/\1Damage>/gi)) {
      const tokens = [...body.matchAll(/@([^@*]+)(?:\*[^@]+)?@/g)].map((token) => token[1].toLowerCase());
      if (tokens.includes(calculationName.toLowerCase())) return tag.toLowerCase() as DamageType;
    }
  }
  if (/<trueDamage>/i.test(description)) return "true";
  if (/<magicDamage>/i.test(description)) return "magic";
  if (/<physicalDamage>/i.test(description)) return "physical";
  return null;
}

type ResolvedBinFormula = {
  baseDamage: number[];
  attackDamage: ScopedRankedValues;
  abilityPower: ScopedRankedValues;
  armor: ScopedRankedValues;
  magicResist: ScopedRankedValues;
  unsupportedParts: string[];
};

/** Numbers the game files use for champion stats. Health, attack speed, crit and lethality were checked against wiki formulas. */
const binStatNames: Record<number, string> = { 0: "abilityPower", 1: "armor", 2: "attackDamage", 4: "attackSpeed", 6: "magicResist", 7: "moveSpeed", 8: "critChance", 9: "critDamage", 12: "maxHealth", 29: "lethality" };

/** BIN stat scopes: 1 is base, 2 is bonus, and an omitted or zero value is total. */
function statScope(part: any): "base" | "bonus" | "total" | null {
  const formula = Number(part.mStatFormula ?? 0);
  return formula === 0 ? "total" : formula === 1 ? "base" : formula === 2 ? "bonus" : null;
}

type ScopedRankedValues = {
  base: number[];
  bonus: number[];
  total: number[];
};

type SerializedFormulaNode =
  | { type: "literal"; value: number }
  | { type: "ranked"; values: number[] }
  | { type: "level-interpolation"; start: number; end: number }
  | { type: "ranked-level-interpolation"; starts: number[]; ends: number[] }
  | { type: "level-table"; values: number[] }
  | { type: "level-breakpoints"; base: number; initialPerLevel: number; breakpoints: Array<{ level: number; perLevel: number; bonus?: number }> }
  | { type: "stat"; key: string; coefficient?: number }
  | { type: "counter"; key: string; coefficient?: number }
  | { type: "sum" | "product" | "min" | "max"; nodes: SerializedFormulaNode[] }
  | { type: "clamp"; node: SerializedFormulaNode; min: number; max: number }
  | { type: "conditional"; condition: string; whenTrue: SerializedFormulaNode; whenFalse: SerializedFormulaNode };

type ParsedBinCalculation = {
  formula: SerializedFormulaNode;
  displayAsPercent: boolean;
  unresolvedParts: string[];
};

const unknownCalculationExamples = new Map<string, unknown>();

const five = (value = 0) => Array(5).fill(value) as number[];

function addRanked(left: number[], right: number[]) {
  return Array.from({ length: 5 }, (_, index) =>
    (left[index] ?? left.at(-1) ?? 0) + (right[index] ?? right.at(-1) ?? 0));
}

const scoped = (): ScopedRankedValues => ({ base: five(), bonus: five(), total: five() });

function addScoped(left: ScopedRankedValues, right: ScopedRankedValues): ScopedRankedValues {
  return {
    base: addRanked(left.base, right.base),
    bonus: addRanked(left.bonus, right.bonus),
    total: addRanked(left.total, right.total),
  };
}

function multiplyScoped(values: ScopedRankedValues, multiplier: number[]): ScopedRankedValues {
  const multiply = (ranked: number[]) => ranked.map((value, index) => value * (multiplier[index] ?? multiplier.at(-1) ?? 1));
  return { base: multiply(values.base), bonus: multiply(values.bonus), total: multiply(values.total) };
}

function rankedBinValues(values: unknown): number[] {
  if (!Array.isArray(values)) return [0, 0, 0, 0, 0];
  const numbers = values.map(Number).filter(Number.isFinite);
  if (numbers.length >= 7) return numbers.slice(1, 6);
  return numbers.slice(0, 5);
}

function addFormula(left: ResolvedBinFormula, right: ResolvedBinFormula): ResolvedBinFormula {
  return {
    baseDamage: Array.from({ length: 5 }, (_, index) => (left.baseDamage[index] ?? left.baseDamage.at(-1) ?? 0) + (right.baseDamage[index] ?? right.baseDamage.at(-1) ?? 0)),
    attackDamage: addScoped(left.attackDamage, right.attackDamage),
    abilityPower: addScoped(left.abilityPower, right.abilityPower),
    armor: addScoped(left.armor, right.armor),
    magicResist: addScoped(left.magicResist, right.magicResist),
    unsupportedParts: [...left.unsupportedParts, ...right.unsupportedParts],
  };
}

function multiplyFormula(formula: ResolvedBinFormula, multiplier: number[]): ResolvedBinFormula {
  return {
    baseDamage: formula.baseDamage.map((value, index) => value * (multiplier[index] ?? multiplier.at(-1) ?? 1)),
    attackDamage: multiplyScoped(formula.attackDamage, multiplier),
    abilityPower: multiplyScoped(formula.abilityPower, multiplier),
    armor: multiplyScoped(formula.armor, multiplier),
    magicResist: multiplyScoped(formula.magicResist, multiplier),
    unsupportedParts: formula.unsupportedParts,
  };
}

function resolveBinCalculation(name: string, spellData: any, seen = new Set<string>()): ResolvedBinFormula | null {
  const calculations = spellData?.mSpellCalculations ?? {};
  const entry = Object.entries<any>(calculations).find(([key]) => key.toLowerCase() === name.toLowerCase());
  if (!entry || seen.has(entry[0])) return null;
  seen.add(entry[0]);
  const calculation = entry[1];
  const dataValues = new Map<string, number[]>((spellData?.DataValues ?? []).map((value: any) => [String(value.name).toLowerCase(), rankedBinValues(value.values)]));
  const effects = (spellData?.mEffectAmount ?? []).map((effect: any) => rankedBinValues(effect.value));
  const zero = (): ResolvedBinFormula => ({ baseDamage: five(), attackDamage: scoped(), abilityPower: scoped(), armor: scoped(), magicResist: scoped(), unsupportedParts: [] });

  const statRatio = (part: any, coefficient: number[]): ResolvedBinFormula => {
    const stat = Number(part.mStat ?? 0);
    const scope = stat === 0 ? "total" : statScope(part);
    if (!scope) return { ...zero(), unsupportedParts: [`StatFormula:${part.mStatFormula}`] };
    if (stat === 2) return { ...zero(), attackDamage: { ...scoped(), [scope]: coefficient } };
    if (stat === 1) return { ...zero(), armor: { ...scoped(), [scope]: coefficient } };
    if (stat === 6) return { ...zero(), magicResist: { ...scoped(), [scope]: coefficient } };
    if (stat === 0) return { ...zero(), abilityPower: { ...scoped(), [scope]: coefficient } };
    return { ...zero(), unsupportedParts: [`ChampionStat:${stat}`] };
  };

  const resolvePart = (part: any): ResolvedBinFormula => {
    if (!part || typeof part !== "object") return zero();
    const type = String(part.__type ?? "UnknownCalculationPart");
    if (type === "NumberCalculationPart") return { ...zero(), baseDamage: Array(5).fill(Number(part.mNumber ?? 0)) };
    if (type === "NamedDataValueCalculationPart") return { ...zero(), baseDamage: dataValues.get(String(part.mDataValue).toLowerCase()) ?? [0, 0, 0, 0, 0] };
    if (type === "EffectValueCalculationPart") return { ...zero(), baseDamage: effects[Math.max(0, Number(part.mEffectIndex ?? 1) - 1)] ?? [0, 0, 0, 0, 0] };
    if (type === "StatByCoefficientCalculationPart") {
      const coefficient = five(Number(part.mCoefficient ?? 0));
      return statRatio(part, coefficient);
    }
    if (type === "StatByNamedDataValueCalculationPart") {
      const coefficient = dataValues.get(String(part.mDataValue).toLowerCase()) ?? five();
      return statRatio(part, coefficient);
    }
    return { ...zero(), unsupportedParts: [type] };
  };

  if (calculation.__type === "GameCalculationModified" && calculation.mModifiedGameCalculation) {
    const base = resolveBinCalculation(String(calculation.mModifiedGameCalculation), spellData, seen);
    if (!base) return null;
    const multiplierPart = resolvePart(calculation.mMultiplier);
    const multiplier = multiplierPart.baseDamage.some((value) => value !== 0) ? multiplierPart.baseDamage : [1, 1, 1, 1, 1];
    return multiplyFormula(base, multiplier);
  }
  if (calculation.__type === "GameCalculationConditional") {
    const fallbackName = calculation.mDefaultGameCalculation ?? calculation.mConditionalGameCalculation;
    const fallback = fallbackName ? resolveBinCalculation(String(fallbackName), spellData, seen) : null;
    return fallback ? { ...fallback, unsupportedParts: [...fallback.unsupportedParts, "GameCalculationConditional"] } : null;
  }
  let resolved = zero();
  for (const part of calculation.mFormulaParts ?? []) resolved = addFormula(resolved, resolvePart(part));
  if (calculation.mMultiplier) {
    const multiplierPart = resolvePart(calculation.mMultiplier);
    const multiplier = multiplierPart.baseDamage.some((value) => value !== 0) ? multiplierPart.baseDamage : [1, 1, 1, 1, 1];
    resolved = multiplyFormula(resolved, multiplier);
  }
  return resolved;
}

/** A breakpoint without its own growth ends the growth before it, because the files leave out values of zero. */
function levelBreakpoints(base = 0, initialPerLevel = 0, breakpoints: Array<{ level?: number; perLevel?: number; bonus?: number }> = []): SerializedFormulaNode {
  return { type: "level-breakpoints", base, initialPerLevel, breakpoints: breakpoints.flatMap(({ level, perLevel = 0, bonus = 0 }) =>
    level === undefined ? [] : [{ level, perLevel, ...(bonus ? { bonus } : {}) }]) };
}

function parseBinCalculation(name: string, spellData: any, seen = new Set<string>()): ParsedBinCalculation | null {
  const calculations = spellData?.mSpellCalculations ?? {};
  const entry = Object.entries<any>(calculations).find(([key]) => key.toLowerCase() === name.toLowerCase());
  if (!entry || seen.has(entry[0])) return null;
  seen.add(entry[0]);
  const calculation = entry[1];
  const dataValues = new Map<string, number[]>((spellData?.DataValues ?? []).map((value: any) => [String(value.name).toLowerCase(), rankedBinValues(value.values)]));
  const effects = (spellData?.mEffectAmount ?? []).map((effect: any) => rankedBinValues(effect.value));
  const unresolvedParts: string[] = [];
  const dataValue = (key: unknown) => {
    const values = dataValues.get(String(key).toLowerCase());
    if (!values && spellData?.namesMustExist) unresolvedParts.push(`missing value ${String(key)}`);
    return values ?? five();
  };
  const statKey = (part: any) => {
    const stat = Number(part.mStat ?? 0);
    const statName = binStatNames[stat] ?? `unknownStat${stat}`;
    const scope = stat === 0 ? "total" : statScope(part) ?? `unknownFormula${part.mStatFormula}`;
    if (scope.startsWith("unknown")) unresolvedParts.push(`StatFormula:${part.mStatFormula}`);
    return `${scope}${statName.charAt(0).toUpperCase()}${statName.slice(1)}`;
  };
  const parsePart = (part: any): SerializedFormulaNode => {
    if (!part || typeof part !== "object") return { type: "literal", value: 0 };
    const type = String(part.__type ?? "UnknownCalculationPart");
    if (type === "NumberCalculationPart") return { type: "literal", value: Number(part.mNumber ?? 0) };
    if (type === "NamedDataValueCalculationPart") return { type: "ranked", values: dataValue(part.mDataValue) };
    if (type === "EffectValueCalculationPart") return { type: "ranked", values: effects[Math.max(0, Number(part.mEffectIndex ?? 1) - 1)] ?? five() };
    if (type === "StatByCoefficientCalculationPart") return { type: "stat", key: statKey(part), coefficient: Number(part.mCoefficient ?? 0) };
    if (type === "StatByNamedDataValueCalculationPart") {
      return { type: "product", nodes: [
        { type: "stat", key: statKey(part) },
        { type: "ranked", values: dataValue(part.mDataValue) },
      ] };
    }
    if (type === "BuffCounterByCoefficientCalculationPart") return { type: "counter", key: String(part.mBuffName ?? part.mBuffHash ?? "buff"), coefficient: Number(part.mCoefficient ?? 0) };
    if (type === "BuffCounterByNamedDataValueCalculationPart") return { type: "product", nodes: [
      { type: "counter", key: String(part.mBuffName ?? part.mBuffHash ?? "buff") },
      { type: "ranked", values: dataValues.get(String(part.mDataValue).toLowerCase()) ?? five() },
    ] };
    if (type === "ByCharLevelInterpolationCalculationPart") return { type: "level-interpolation", start: Number(part.mStartValue ?? 0), end: Number(part.mEndValue ?? 0) };
    if (type === "ByCharLevelFormulaCalculationPart") return { type: "level-table", values: (Array.isArray(part.mValues) ? part.mValues : Array.isArray(part.values) ? part.values : []).map(Number) };
    if (type === "ByCharLevelBreakpointsCalculationPart") {
      return levelBreakpoints(part.mLevel1Value, part.mInitialBonusPerLevel, (part.mBreakpoints ?? []).map((entry: any) =>
        ({ level: entry.mLevel, perLevel: entry.mBonusPerLevelAtAndAfter, bonus: entry.mAdditionalBonusAtThisLevel })));
    }
    // The same two level shapes with every number stored under a data value name.
    if (type === "{4ce08984}" || type === "{b22609db}") {
      const missing: string[] = [];
      const named = (key: unknown) => {
        if (key === undefined) return 0;
        const values = dataValues.get(String(key).toLowerCase());
        if (!values || values.some((entry) => entry !== values[0])) missing.push(String(key));
        return values?.[0] ?? 0;
      };
      const formula = levelBreakpoints(named(part["{91d404a5}"]), named(part["{bbd778a2}"] ?? part["{b2cd0eb0}"]), (part["{9823b29a}"] ?? []).map((entry: any) =>
        ({ level: entry.level, perLevel: named(entry["{b0d8b2ac}"]), bonus: named(entry["{ae9b464d}"]) })));
      unresolvedParts.push(...missing);
      return formula;
    }
    if (type === "AbilityResourceByCoefficientCalculationPart") {
      const resource = Number(part.mAbilityResource ?? 0);
      const formula = Number(part.mStatFormula ?? 0);
      if (resource === 0) return { type: "stat", key: `${statScope(part) ?? "total"}Mana`, coefficient: Number(part.mCoefficient ?? 0) };
      return { type: "stat", key: `resource${resource}Formula${formula}`, coefficient: Number(part.mCoefficient ?? 0) };
    }
    if (type === "CooldownMultiplierCalculationPart") return { type: "stat", key: "cooldownMultiplier" };
    if (type === "ClampSubPartsCalculationPart") {
      const nodes = (Array.isArray(part.mSubparts) ? part.mSubparts : []).map(parsePart);
      const node: SerializedFormulaNode = nodes.length === 0 ? { type: "literal", value: 0 } : nodes.length === 1 ? nodes[0] : { type: "sum", nodes };
      return { type: "clamp", node, min: Number(part.mFloor ?? Number.MIN_SAFE_INTEGER), max: Number(part.mCeiling ?? Number.MAX_SAFE_INTEGER) };
    }
    if (type === "PercentageOfBuffNameElapsed") return { type: "counter", key: `buffElapsed:${String(part.buffName ?? "buff")}`, coefficient: Number(part.Coefficient ?? 1) };
    if (type === "{f3cbe7b2}" && part.mSpellCalculationKey) {
      const referenced = parseBinCalculation(String(part.mSpellCalculationKey), spellData, new Set(seen));
      if (referenced) {
        unresolvedParts.push(...referenced.unresolvedParts);
        return referenced.formula;
      }
    }
    if (type === "{ee18a47b}") {
      const names = Object.values(part).filter((value): value is string => typeof value === "string" && value !== type);
      const starts = dataValues.get(String(names[0] ?? "").toLowerCase());
      const ends = dataValues.get(String(names[1] ?? "").toLowerCase());
      if (starts && ends) return { type: "ranked-level-interpolation", starts, ends };
    }
    const children = part.mSubparts ?? part.mSubParts ?? part.mFormulaParts;
    if (type === "ProductOfSubPartsCalculationPart") {
      const nodes = [part.mPart1, part.mPart2].filter(Boolean).map(parsePart);
      return nodes.length ? { type: "product", nodes } : { type: "literal", value: 0 };
    }
    if (type === "SumOfSubPartsCalculationPart" && Array.isArray(children)) return { type: "sum", nodes: children.map(parsePart) };
    if (type === "StatBySubPartCalculationPart") return { type: "product", nodes: [{ type: "stat", key: statKey(part) }, parsePart(part.mSubpart ?? part.mSubPart)] };
    if (type === "ClampBySubpartCalculationPart") return {
      type: "clamp",
      node: parsePart(part.mSubpart ?? part.mSubPart),
      min: Number(part.mFloor ?? part.mMin ?? Number.MIN_SAFE_INTEGER),
      max: Number(part.mCeiling ?? part.mMax ?? Number.MAX_SAFE_INTEGER),
    };
    unresolvedParts.push(type);
    if (!unknownCalculationExamples.has(type)) unknownCalculationExamples.set(type, part);
    return { type: "literal", value: 0 };
  };

  if (calculation.__type === "GameCalculationModified" && calculation.mModifiedGameCalculation) {
    const base = parseBinCalculation(String(calculation.mModifiedGameCalculation), spellData, seen);
    if (!base) return null;
    const multiplier = parsePart(calculation.mMultiplier);
    return { formula: { type: "product", nodes: [base.formula, multiplier] }, displayAsPercent: Boolean(calculation.mDisplayAsPercent), unresolvedParts: [...base.unresolvedParts, ...unresolvedParts] };
  }
  if (calculation.__type === "GameCalculationConditional") {
    const whenTrueName = calculation.mConditionalGameCalculation ?? calculation.mDefaultGameCalculation;
    const whenFalseName = calculation.mDefaultGameCalculation ?? calculation.mConditionalGameCalculation;
    const whenTrue = whenTrueName ? parseBinCalculation(String(whenTrueName), spellData, new Set(seen)) : null;
    const whenFalse = whenFalseName ? parseBinCalculation(String(whenFalseName), spellData, new Set(seen)) : null;
    if (!whenTrue || !whenFalse) return null;
    return {
      formula: { type: "conditional", condition: String(calculation.mConditionalGameCalculation ?? name), whenTrue: whenTrue.formula, whenFalse: whenFalse.formula },
      displayAsPercent: Boolean(calculation.mDisplayAsPercent),
      unresolvedParts: [...whenTrue.unresolvedParts, ...whenFalse.unresolvedParts, ...unresolvedParts],
    };
  }
  const baseFormula: SerializedFormulaNode = { type: "sum", nodes: (calculation.mFormulaParts ?? []).map(parsePart) };
  const multiplied: SerializedFormulaNode = calculation.mMultiplier
    ? { type: "product", nodes: [baseFormula, parsePart(calculation.mMultiplier)] }
    : baseFormula;
  return {
    // Champions that attack from range get only this share.
    formula: calculation.mRangedMultiplier
      ? { type: "conditional", condition: "ranged", whenTrue: { type: "product", nodes: [multiplied, parsePart(calculation.mRangedMultiplier)] }, whenFalse: multiplied }
      : multiplied,
    displayAsPercent: Boolean(calculation.mDisplayAsPercent),
    unresolvedParts,
  };
}

function findDamageCalculationName(spell: any, spellData: any) {
  const calculations = Object.keys(spellData?.mSpellCalculations ?? {});
  const taggedDamage = [...String(spell.dynamicDescription ?? "").matchAll(/<(?:physicalDamage|magicDamage|trueDamage)>(.*?)<\//gi)]
    .flatMap((match) => [...match[1].matchAll(/@([^@*]+)(?:\*[^@]+)?@/g)].map((token) => token[1]));
  for (const token of taggedDamage) {
    const exact = calculations.find((name) => name.toLowerCase() === token.toLowerCase());
    if (exact) return exact;
  }
  return calculations.find((name) => /damage/i.test(name) && !/reduction|taken|amp|percent/i.test(name)) ?? null;
}

function normalizeSpell(spell: any, binSpellData?: any) {
  const calculationName = findDamageCalculationName(spell, binSpellData);
  const type = damageType(spell.dynamicDescription ?? "", calculationName);
  const resolved = calculationName ? resolveBinCalculation(calculationName, binSpellData) : null;
  const fallbackCoefficient = Number(spell.coefficients?.coefficient1 ?? 0);
  const fallbackValues = rankValues(spell);
  const parsedPrimaryCalculation = calculationName ? parseBinCalculation(calculationName, binSpellData) : null;
  const values = resolved?.baseDamage.some((value) => value > 0) ? resolved.baseDamage : fallbackValues;
  const attackDamage = resolved?.attackDamage ?? { ...scoped(), total: five(type === "physical" ? fallbackCoefficient : 0) };
  const abilityPower = resolved?.abilityPower ?? { ...scoped(), total: five(type === "magic" ? fallbackCoefficient : 0) };
  const armor = resolved?.armor ?? scoped();
  const magicResist = resolved?.magicResist ?? scoped();
  const ratioAD = attackDamage.total[0] ?? 0;
  const ratioAP = abilityPower.total[0] ?? 0;
  const ratioArmor = armor.total[0] ?? 0;
  const ratioMagicResist = magicResist.total[0] ?? 0;
  const allRatios = [attackDamage, abilityPower, armor, magicResist].flatMap((stat) => [stat.base, stat.bonus, stat.total]);
  const structuredDamage = Boolean(parsedPrimaryCalculation && parsedPrimaryCalculation.unresolvedParts.length === 0);
  const resolvedDamage = Boolean(type) && (values.some((value) => value > 0) || allRatios.some((ranked) => ranked.some((value) => value > 0)) || structuredDamage);
  const hasDamageTag = Boolean(type);
  const unsupported = hasDamageTag && !resolvedDamage;
  const calculationEntries = Object.keys(binSpellData?.mSpellCalculations ?? {})
    .map((name) => [name, parseBinCalculation(name, binSpellData)] as const)
    .filter((entry): entry is readonly [string, ParsedBinCalculation] => Boolean(entry[1]));
  const combatRelevantNonDamage = /attack damage|ability power|armor|magic resist|shield|damage reduction|increased damage|takes? .*damage|cooldown/i.test(cleanHtml(spell.dynamicDescription ?? spell.description));
  const scalings = (Object.entries({ attackDamage, abilityPower, armor, magicResist }) as Array<["attackDamage" | "abilityPower" | "armor" | "magicResist", ScopedRankedValues]>)
    .flatMap(([stat, scopes]) => (Object.entries(scopes) as Array<["base" | "bonus" | "total", number[]]>)
      .filter(([, ranked]) => ranked.some(Boolean))
      .map(([scope, ranked]) => ({ stat, scope, values: ranked })));
  // A calculation shape this parser does not know must not block the patch or produce a guessed number.
  const unreadableParts = [...new Set(parsedPrimaryCalculation?.unresolvedParts ?? [])];
  const unreadable = unreadableParts.length > 0;
  const description = cleanHtml(spell.dynamicDescription ?? spell.description);
  // Without a readable text nobody can say that an ability has no effect on the fight.
  const missingText = !description || description.includes("{{");
  return {
    key: String(spell.spellKey ?? "?").toUpperCase(),
    name: String(spell.name ?? "Unknown ability"),
    description,
    icon: assetUrl(spell.abilityIconPath),
    damageType: type,
    baseDamage: values,
    ratioAD,
    ratioAP,
    ratioArmor,
    ratioMagicResist,
    cooldown: Array.isArray(spell.cooldownCoefficients)
      ? spell.cooldownCoefficients.slice(0, 5).map(Number)
      : [],
    classification: unreadable ? "unsupported" : resolvedDamage ? "partial" : unsupported || missingText || combatRelevantNonDamage ? "unsupported" : "out-of-scope",
    coverageNote: unreadable
      ? `CommunityDragon calculation ${calculationName} uses parts that cannot be read yet: ${unreadableParts.join(", ")}.`
      : resolvedDamage
      ? `CommunityDragon calculation ${calculationName ?? "fallback effect values"} was preserved. Stateful and alternate effects require an explicit module.`
      : unsupported
        ? "This ability deals damage, but its numbers could not be read from the patch data."
        : missingText
          ? "The patch data has no readable description for this ability, so its effect is unknown."
        : combatRelevantNonDamage
          ? "This changes the fight, but it is not included yet."
          : "This does not change the damage of a combo.",
    castable: true,
    scalings,
    calculations: Object.fromEntries(calculationEntries),
    primaryCalculation: unreadable ? undefined : calculationName ?? undefined,
    effects: resolvedDamage && !unreadable ? [{
      id: `${String(spell.spellKey ?? "spell").toLowerCase()}-primary`,
      label: "Primary Damage",
      kind: "direct-damage",
      coverage: "partial",
      description: "The main damage of this ability.",
      damageType: type,
      formula: parsedPrimaryCalculation?.formula,
    }] : [],
  };
}

/** The same record as it is before the first rank is learned. */
const unlearned = (record: any) => record && { ...record, DataValues: (record.DataValues ?? []).map((entry: any) => ({ ...entry, values: Array.isArray(entry.values) ? entry.values.map(() => entry.values[0]) : entry.values })) };

/**
 * Looks up named values in one ability record, or in another one written as "spell.Name:Value".
 * "spell.Name@0:Value" reads an ability before its first rank, and "pet.Name:AttackSpeed" reads a pet.
 */
function patchValues(ownRecord: any, binObject: Record<string, any>) {
  const recordFor = (name: string): [any, string] => {
    const reference = name.match(/^spell\.(\w+)(@0)?:(.+)$/i);
    if (!reference) return [ownRecord, name];
    const record = Object.keys(binObject).find((entry) => entry.toLowerCase().endsWith(`/${reference[1].toLowerCase()}`) && binObject[entry]?.mSpell?.mSpellCalculations);
    // Some patches publish a record under a number, and only its script name is readable.
    const spell = record ? binObject[record]?.mSpell : Object.values(binObject).find((entry: any) => String(entry?.mScriptName).toLowerCase() === reference[1].toLowerCase())?.mSpell;
    return [reference[2] ? unlearned(spell) : spell, reference[3]];
  };
  return {
    calculation: (name: string) => {
      const [record, own] = recordFor(name);
      return (parseBinCalculation(own, record) ?? parseBinCalculation(hashedName(own), record)) as ReturnType<AbilitySource["calculation"]>;
    },
    data: (name: string) => {
      const pet = name.match(/^pet\.(\w+):AttackSpeed(Ratio)?$/i);
      if (pet) {
        const record = binObject[Object.keys(binObject).find((entry) => entry.toLowerCase() === `characters/${pet[1].toLowerCase()}/characterrecords/root`) ?? ""];
        const speed = pet[2] ? record?.attackSpeedRatioModifiable?.baseValue ?? record?.attackSpeedRatio : record?.attackSpeedModifiable?.baseValue ?? record?.attackSpeed;
        return typeof speed === "number" ? five().map(() => speed) : null;
      }
      const [record, own] = recordFor(name);
      const effect = own.match(/^Effect(\d+)Amount$/i);
      const values = effect ? record?.mEffectAmount?.[Number(effect[1]) - 1]?.value
        : (record?.DataValues ?? []).find((entry: any) => String(entry.name).toLowerCase() === own.toLowerCase())?.values
          ?? ({ Cooldown: record?.cooldownTime, AmmoRechargeTime: record?.mAmmoRechargeTime, MaxAmmo: record?.mMaxAmmo } as Record<string, unknown>)[own];
      return Array.isArray(values) ? rankedBinValues(values) : null;
    },
  };
}

/** Builds a passive from the reviewed catalog. When a name is gone from the patch data it falls back to its description. */
/**
 * The formula of an ability text: only its own ranks, plain numbers worked out, and without the part that
 * needs critical chance. `noted` tells that such a part was left out.
 */
function textFormula(node: FormulaNode, ranks: number, noted: { criticalChance: boolean }): FormulaNode {
  if (node.type === "ranked") return { ...node, values: node.values.slice(0, ranks) };
  if (node.type !== "sum" && node.type !== "product") return node;
  const adds = node.type === "sum";
  const kept = node.nodes.filter((entry) => !(entry.type === "stat" && entry.key === "cooldownMultiplier")).filter((entry) => !adds || !(entry.type === "product" && JSON.stringify(entry).includes('"totalCritChance"')));
  if (!kept.length) return node;
  if (kept.length < node.nodes.length) noted.criticalChance = true;
  const nodes = kept.map((entry) => textFormula(entry, ranks, noted)).flatMap((entry) => entry.type === node.type ? entry.nodes : [entry]);
  const constants = nodes.flatMap((entry) => entry.type === "literal" ? [[entry.value]] : entry.type === "ranked" ? [entry.values] : []);
  const rest = nodes.filter((entry) => entry.type !== "literal" && entry.type !== "ranked");
  const values = Array.from({ length: Math.max(1, ...constants.map((entry) => entry.length)) }, (_, index) =>
    constants.map((entry) => entry[index] ?? entry.at(-1) ?? 0).reduce((total, value) => adds ? total + value : total * value, adds ? 0 : 1));
  const plain = values.every((value) => value === (adds ? 0 : 1)) && rest.length ? [] : [{ type: "ranked" as const, values }];
  const [only] = rest;
  if (!adds && rest.length === 1 && only.type === "sum" && plain.length) return textFormula({ type: "sum", nodes: only.nodes.map((entry) => ({ type: "product", nodes: [entry, ...plain] })) }, ranks, noted);
  const all = [...plain, ...rest];
  return all.length === 1 ? all[0] : { type: node.type, nodes: all };
}

/**
 * Puts the numbers of the patch into an ability text, as one value per rank: "@Slow*-100@%" becomes "30/40/50%",
 * and a formula reads as "60/90/120 (+ 80% AP)". Names without a readable value stay out, and are counted.
 * Numbers such as @f1@ only exist while playing, so the words that need them go too.
 */
function filledText(text: string, values: Pick<ReturnType<typeof patchValues>, "calculation" | "data">, ranks: number, missing: string[]) {
  const perRank = (list: number[]) => {
    const shown = list.map((value) => String(Number(value.toFixed(2))));
    return shown.every((value) => value === shown[0]) ? shown[0] : shown.join("/");
  };
  const live = "@f\\d+(?:\\.\\d+)?@%?";
  const plain = cleanHtml(text.replace(/<\/?(?:li|p|section)[^>]*>/gi, " ").replace(/\{\{[^{}]*\}\}|%i:\w+%|@SpellModifierDescriptionAppend@/g, "")
    .replace(new RegExp(`Current[^:<@]*:(?:(?!<br).)*${live}(?:(?!<br).)*`, "g"), "")
    .replace(new RegExp(`\\([^()]*${live}[^()]*\\)| (?:of|for) ${live} seconds`, "g"), "")
    .replace(new RegExp(`${live}(?= times)`, "g"), "several").replace(new RegExp(live, "g"), "").replace(/@/g, "\u0001")).replaceAll("\u0001", "@");
  return plain.replace(/@([^@]+)@(%?)/g, (whole, token: string, sign: string, offset: number) => {
    const [, name, times] = token.match(/^(.+?)(?:\.\d+)?(?:\*(-?[\d.]+))?$/) ?? [];
    const scale = Number(times ?? 1);
    // Some shares are not marked as one, and only the words around them tell.
    const share = !sign && scale === 1 && (/^ (max|missing|current|bonus)? ?(health|move speed)|^ when moving/i.test(plain.slice(offset + whole.length)) || /Slow\w*( \w+)* by $/.test(plain.slice(0, offset)));
    const isShare = (list: number[]) => share && list.every((value) => value > 0 && value < 1);
    const known = name && values.data(name)?.slice(0, ranks);
    if (known && known.length) return isShare(known) ? `${perRank(known.map((value) => value * 100))}%` : perRank(known.map((value) => value * scale)) + sign;
    const calculation = name && values.calculation(name);
    if (!calculation || calculation.unresolvedParts.length) {
      missing.push(name);
      return "";
    }
    const noted = { criticalChance: false };
    const formula = textFormula(calculation.formula, ranks, noted);
    const parts = formula.type === "sum" ? formula.nodes : [formula];
    const points = Boolean(sign) && !calculation.displayAsPercent;
    const percent = points || calculation.displayAsPercent || parts.some((part) => part.type === "ranked" && isShare(part.values));
    const described = describeFormula(formula, percent, points ? scale / 100 : scale).replaceAll(" / ", "/").replace(/\d+\.\d{3,}/g, (value) => Number(value) < 0.01 ? value : String(Number(Number(value).toFixed(Number(value) < 10 ? 2 : 1))));
    if (!described || /NaN|patch/.test(described)) {
      missing.push(name);
      return "";
    }
    const [first, ...rest] = formula.type !== "sum" ? [described] : described.split(/ \+ (?![^(]*\))/);
    const extra = [...(rest.length ? [`+ ${rest.join(" + ")}`] : []), ...(noted.criticalChance ? ["more with critical chance"] : [])];
    const start = extra.length ? first : first.replace(/ by level$/, " (by level)");
    return `${start}${extra.length ? ` (${extra.join(", ")})` : ""}${percent ? "" : sign}`;
  }).replace(/([\d.]+) \(melee\) or ([\d.]+) \(ranged\)%/g, "$1% (melee) or $2% (ranged)").replace(/\(\s*\)|, up to a maximum of(?=\.)| by(?= %? ?(?:for |[.,]))|(?<![\d)]) %/g, "").replace(/\s+/g, " ").replace(/ ([,.;:)])/g, "$1").trim();
}

/** Marks the attack speed of effects that change its limit. */
function raiseAttackSpeedCap(programs: EffectProgramDefinition[]) {
  for (const program of programs) for (const operation of program.triggers.flatMap((trigger) => trigger.operations)) {
    const cap = attackSpeedLimits.whileActive[program.sourceId];
    if (cap && operation.type === "stat-modifier" && operation.stat === "attackSpeed") operation.attackSpeedCap = cap;
  }
}

function passiveModel(championId: number, name: string, passiveSpell: any, binObject: Record<string, any>, strings: any, bindingErrors: Map<string, string>) {
  const fragments = passiveCatalog[championId];
  const reason = passivesWithoutDamage[championId];
  if (!fragments) return reason ? compilePassive(championId, name, [aside(reason)], { description: "", calculation: () => null, data: () => null }) : undefined;
  const keys = passiveSpell?.mClientData?.mTooltipData?.mLocKeys ?? {};
  const text = strings[String(keys.keyTooltipExtended ?? "").toLowerCase()] ?? strings[String(keys.keyTooltip ?? "").toLowerCase()] ?? "";
  try {
    return compilePassive(championId, name, fragments, { description: resolveTextPointers(text, strings), ...patchValues(passiveSpell, binObject) });
  } catch (error) {
    bindingErrors.set(`champion:${championId}:P`, (error as Error).message);
    return undefined;
  }
}

/** Builds an ability that sets something up instead of hitting, such as a mark that later attacks use. */
function spellModel(championId: number, spell: any, detail: any, binSpell: any, binObject: Record<string, any>, bindingErrors: Map<string, string>) {
  const fragments = abilityStateCatalog[`${championId}:${spell.key}`];
  // When the damage itself could not be read, the ability is not complete either.
  if (!fragments || bindingErrors.has(`champion:${championId}:${spell.key}`)) return undefined;
  try {
    const model = compilePassive(championId, spell.name, fragments, { description: String(detail?.dynamicDescription ?? ""), ...patchValues(binSpell, binObject) }, spell.key);
    return { ...model, castable: !abilitiesNeverCast.has(`${championId}:${spell.key}`) };
  } catch (error) {
    bindingErrors.set(`champion:${championId}:${spell.key}`, (error as Error).message);
    return undefined;
  }
}

/** Applies the reviewed damage parts. When a name is gone from the patch data, the ability keeps its plain single calculation. */
function applyAbilityDamage(key: string, spell: any, detail: any, binSpell: any, binObject: Record<string, any>, bindingErrors: Map<string, string>) {
  const fragments = abilityDamageCatalog[key];
  if (!fragments) return;
  const ranks = spell.key === "R" ? 3 : 5;
  const values = patchValues(binSpell, binObject);
  try {
    const { damage, parameters, gap, covered } = compileAbilityDamage(fragments, {
      ranks,
      description: String(detail?.dynamicDescription ?? ""),
      calculation: values.calculation,
      data: (name) => values.data(name)?.slice(0, ranks) ?? null,
    });
    applyCooldownRule(key, spell, values.data);
    const first = damage.parts[0];
    const plain = { championLevel: 1, effects: {}, named: {}, stats: {}, targetStats: {}, inputs: Object.fromEntries(parameters.map((entry) => [entry.id, entry.defaultValue])), conditions: {} };
    spell.damage = damage;
    spell.actionParameters = parameters;
    // Some abilities only have versions to choose from, and the damage follows with a later attack.
    spell.damageType = first?.damageType ?? null;
    spell.baseDamage = five().map((_, index) => first ? evaluateFormula(first.formula, { ...plain, spellRank: index + 1 }) : 0);
    spell.effects = damage.parts.map((part, index) => ({
      id: `${spell.key.toLowerCase()}-part-${index + 1}`, label: part.label ?? "Damage", kind: "direct-damage", coverage: "modeled",
      description: `${part.damageType.charAt(0).toUpperCase()}${part.damageType.slice(1)} damage${part.hits ? " per hit" : ""}.`, damageType: part.damageType, formula: part.formula, formulaLabel: describeFormula(part.formula),
    }));
    spell.remainingBehavior = abilityStateCatalog[key] ? gap ? [gap] : [] : remainingBehavior(spell.description, JSON.stringify(damage), gap, (binSpell?.DataValues ?? []).map((entry: any) => String(entry.name)), covered);
  } catch (error) {
    bindingErrors.set(`champion:${key}`, (error as Error).message);
  }
}

function normalizeStats(stats: any) {
  return {
    health: Number(stats.hp ?? 600),
    healthPerLevel: Number(stats.hpperlevel ?? 100),
    mana: Number(stats.mp ?? 0),
    manaPerLevel: Number(stats.mpperlevel ?? 0),
    armor: Number(stats.armor ?? 30),
    armorPerLevel: Number(stats.armorperlevel ?? 4.5),
    magicResist: Number(stats.spellblock ?? 30),
    magicResistPerLevel: Number(stats.spellblockperlevel ?? 1.3),
    attackDamage: Number(stats.attackdamage ?? 60),
    attackDamagePerLevel: Number(stats.attackdamageperlevel ?? 3),
    attackSpeed: Number(stats.attackspeed ?? 0.65),
    attackSpeedPerLevel: Number(stats.attackspeedperlevel ?? 2),
    moveSpeed: Number(stats.movespeed ?? 335),
    attackRange: Number(stats.attackrange ?? 125),
  };
}

function findCharacterRecord(value: any): any {
  if (!value || typeof value !== "object") return null;
  if ((value.baseHP != null || value.baseHPModifiable != null) &&
      (value.baseDamage != null || value.baseDamageModifiable != null)) return value;
  for (const child of Object.values(value)) {
    const found = findCharacterRecord(child);
    if (found) return found;
  }
  return null;
}

function normalizeBinStats(record: any) {
  const numeric = (value: any, fallback: number) => {
    const candidate = typeof value === "object" && value
      ? value.mBaseValue ?? value.baseValue ?? value.value ?? value.mValue
      : value;
    return Number.isFinite(Number(candidate)) ? Number(candidate) : fallback;
  };
  return {
    health: numeric(record.baseHP ?? record.baseHPModifiable, 600),
    healthPerLevel: numeric(record.hpPerLevel ?? record.hpPerLevelModifiable, 100),
    mana: numeric(record.primaryAbilityResource?.arBase ?? record.baseMP, 0),
    manaPerLevel: numeric(record.primaryAbilityResource?.arPerLevel ?? record.mpPerLevel, 0),
    armor: numeric(record.baseArmor ?? record.baseArmorModifiable, 30),
    armorPerLevel: numeric(record.armorPerLevel ?? record.armorPerLevelModifiable, 4.5),
    magicResist: numeric(record.baseSpellBlock ?? record.baseMR, 30),
    magicResistPerLevel: numeric(record.spellBlockPerLevel ?? record.mPerLevelStats?.mSpellBlock, 1.3),
    attackDamage: numeric(record.baseDamage ?? record.baseDamageModifiable, 60),
    attackDamagePerLevel: numeric(record.damagePerLevel ?? record.damagePerLevelModifiable, 3),
    attackSpeed: numeric(record.attackSpeed ?? record.attackSpeedModifiable ?? record.baseAttackSpeed, 0.65),
    attackSpeedRatio: numeric(record.attackSpeedRatio ?? record.attackSpeedRatioModifiable, numeric(record.attackSpeed ?? record.attackSpeedModifiable ?? record.baseAttackSpeed, 0.65)),
    attackSpeedPerLevel: numeric(record.attackSpeedPerLevel ?? record.attackSpeedPerLevelModifiable, 0),
    moveSpeed: numeric(record.mMoveSpeed ?? record.baseMoveSpeedModifiable, 335),
    attackRange: numeric(record.attackRange ?? record.attackRangeModifiable, 125),
  };
}

const DAMAGE_NEUTRAL_STATS = /^(Ability Haste|Mana|Base Mana Regen|Move Speed|Heal and Shield Power|Attack Speed|Life Steal|Omnivamp|Base Health Regen|Gold Per 10 Seconds|Tenacity)$/i;

/** Lists the stat lines shown in the shop that the calculator does not apply, so none is dropped silently. */
function unreadStats(lines: string[], stats: ItemDefinition["stats"]) {
  const applied: Record<string, number> = {
    "Health": stats.health, "Attack Damage": stats.attackDamage, "Ability Power": stats.abilityPower, "Armor": stats.armor,
    "Magic Resist": stats.magicResist, "Lethality": stats.lethality, "% Critical Strike Chance": stats.critChancePercent,
    "% Critical Strike Damage": stats.critDamagePercent, "Magic Penetration": stats.flatMagicPen,
    "% Magic Penetration": stats.percentMagicPen, "% Armor Penetration": stats.percentArmorPen, "Adaptive Force": stats.adaptiveForce ?? 0,
  };
  return lines.filter((line) => {
    const match = line.match(/^([\d.]+)(%?)\s*(.+)$/);
    if (!match) return true;
    if (DAMAGE_NEUTRAL_STATS.test(match[3])) return false;
    const value = applied[`${match[2] ? "% " : ""}${match[3]}`];
    return value === undefined || Math.abs(value - Number(match[1])) > 0.51;
  });
}

function itemStats(stats: any, description: string, record: any, lines: string[]) {
  const percentage = (key: string) => Number((Number(record?.[key] ?? 0) * 100).toFixed(2));
  const read = (key: string) => Number(stats?.[key] ?? 0);
  const lethalityMatch = description.match(/<attention>\s*([\d.]+)\s*<\/attention>\s*Lethality/i);
  // These have no field of their own in the item file, so they come from the same line the player reads.
  const shown = (label: string) => Number(lines.map((line) => line.match(new RegExp(`^([\\d.]+)%? ${label}$`))?.[1]).find(Boolean) ?? 0);
  const magicPenMatch = description.match(/<attention>\s*([\d.]+)\s*<\/attention>\s*Magic Penetration/i);
  return {
    health: read("FlatHPPoolMod"),
    mana: read("FlatMPPoolMod"),
    attackDamage: read("FlatPhysicalDamageMod"),
    abilityPower: read("FlatMagicDamageMod"),
    armor: read("FlatArmorMod"),
    magicResist: read("FlatSpellBlockMod"),
    attackSpeedPercent: read("PercentAttackSpeedMod") * 100,
    critChancePercent: read("FlatCritChanceMod") * 100,
    moveSpeedPercent: read("PercentMovementSpeedMod") * 100,
    lethality: Number(lethalityMatch?.[1] ?? 0),
    flatMagicPen: Number(magicPenMatch?.[1] ?? 0),
    percentArmorPen: percentage("mPercentArmorPenetrationMod"),
    percentMagicPen: percentage("mPercentMagicPenetrationMod"),
    critDamagePercent: percentage("mFlatCritDamageMod"),
    abilityHaste: shown("Ability Haste"),
    healShieldPowerPercent: shown("Heal and Shield Power"),
    manaRegenPercent: shown("Base Mana Regen"),
    adaptiveForce: shown("Adaptive Force"),
  };
}

/** The hash the game files use for a name they do not spell out: 32-bit FNV-1a of the lower-case name. */
function hashedName(name: string) {
  let hash = 0x811c9dc5;
  for (const letter of name.toLowerCase()) hash = Math.imul(hash ^ letter.charCodeAt(0), 0x01000193) >>> 0;
  return `{${hash.toString(16).padStart(8, "0")}}`;
}

function runeClassification(name: string) {
  const statOnly = new Set(["Adaptive Force", "Health", "Health Scaling", "Attack Speed", "Ability Haste"]);
  const irrelevant = new Set([
    "Taste of Blood", "Deep Ward", "Grisly Mementos", "Sixth Sense", "Relentless Hunter", "Treasure Hunter",
    "Glacial Augment", "Unsealed Spellbook", "Cash Back", "Hextech Flashtraption", "Magical Footwear",
    "Time Warp Tonic", "Approach Velocity", "Fleet Footwork", "Absorb Life", "Presence of Mind", "Triumph",
    "Guardian", "Demolish", "Font of Life", "Second Wind", "Stormraider's Surge", "Nimbus Cloak", "Celerity",
    "Move Speed", "Tenacity and Slow Resist",
  ]);
  if (statOnly.has(name)) return "stat-only";
  if (irrelevant.has(name)) return "out-of-scope";
  return "unsupported";
}

function runeCoverageNote(classification: string) {
  if (classification === "stat-only") return "This stat counts in full.";
  if (classification === "out-of-scope") return "This does not change the damage of a combo.";
  return "This rune is new and was not reviewed yet, so it does not count.";
}

/** Never answers "modeled": only a module that built an effect may claim that. */
function itemClassification(description: string, effectText: string) {
  if (!effectText) return "stat-only";
  if (/\bdeal(?:s|ing)?\b|on-hit|spellblade|burn|wound|shield|detonat|explode|immolate|lifeline|stasis|invulnerab|reduce incoming|damage reduction|take(?:s)?\s+\d+(?:\.\d+)?%\s+more\s+(?:physical|magic|true|adaptive)?\s*damage|amplif(?:y|ies)|increased?\s+(?:physical|magic|true|adaptive)?\s*damage/i.test(description)) return "unsupported";
  // An effect that changes offensive or defensive stats, executes, or adds damage also changes the result.
  if (/attack damage|ability power|adaptive force|critical strike chance|vulnerable|executes?\b|bonus (?:physical|magic|true) damage|(?:increase|gain)(?![^.]*restore)[^.]*(?:armor|magic resist|health)\b|reduc(?:e|es|ing) (?:all|incoming)|receive \d+% less|damage taken is/i.test(effectText)) return "unsupported";
  return "stat-only";
}

function itemCoverageNote(classification: string) {
  if (classification === "stat-only") return "Only the listed stats of this item matter for the damage.";
  return "This effect is new and was not reviewed yet, so only the listed stats count.";
}

function assertFiniteNumbers(value: unknown, location = "snapshot") {
  if (typeof value === "number" && !Number.isFinite(value)) throw new Error(`${location} contains a non-finite number.`);
  if (Array.isArray(value)) value.forEach((entry, index) => assertFiniteNumbers(entry, `${location}[${index}]`));
  else if (value && typeof value === "object") {
    for (const [key, entry] of Object.entries(value)) assertFiniteNumbers(entry, `${location}.${key}`);
  }
}

function validateSnapshot(champions: any[], items: any[], runes: any[], summonerSpells: SummonerSpellDefinition[], patch: string) {
  const spells = champions.flatMap((champion) => champion.spells.map((spell: any) => ({ champion: champion.name, ...spell })));
  const missingSpellReasons = spells.filter((spell) => !spell.coverageNote);
  if (missingSpellReasons.length) throw new Error(`Ability coverage reasons are missing for ${missingSpellReasons.length} spells.`);
  if (items.some((item) => !item.coverageNote) || runes.some((rune) => !rune.coverageNote)) throw new Error("Every item and rune classification must include a reviewed reason.");
  const sources = champions.flatMap((champion) => [champion.passive, ...champion.spells].filter(Boolean));
  const expectedSources = champions.length + spells.length;
  const reviewValidation = validateReviewCatalog(sources, patch, expectedSources);
  if (reviewValidation.errors.length) throw new Error(`Champion review validation failed:\n${reviewValidation.errors.join("\n")}`);
  const duplicateProgramIds = champions.flatMap((champion) => champion.effectPrograms ?? [])
    .map((program) => program.id)
    .filter((id, index, ids) => ids.indexOf(id) !== index);
  if (duplicateProgramIds.length) throw new Error(`Duplicate effect program IDs: ${[...new Set(duplicateProgramIds)].join(", ")}`);
  const sourceIds = new Set<string>([
    ...champions.flatMap((champion) => [`champion:${champion.id}:AA`, ...[champion.passive, ...champion.spells].filter(Boolean).map((source: any) => source.review.sourceId)]),
    ...items.map((item) => `item:${item.id}`),
    ...runes.map((rune) => `rune:${rune.id}`),
    ...summonerSpells.map((spell) => `summoner:${spell.id}`),
  ]);
  const programErrors = validateEffectPrograms([
    ...champions.flatMap((champion) => champion.effectPrograms ?? []),
    ...items.flatMap((item) => item.effectPrograms ?? []),
    ...runes.flatMap((rune) => rune.effectPrograms ?? []),
    ...summonerSpells.flatMap((spell) => spell.effectPrograms),
  ], sourceIds);
  if (programErrors.length) throw new Error(`Effect program validation failed:\n${programErrors.join("\n")}`);
  const actionErrors = champions.flatMap((champion) => validateActionDefinitions(champion.actions ?? []));
  if (actionErrors.length) throw new Error(`Action definition validation failed:\n${actionErrors.join("\n")}`);
  const invalidModeledComponents = sources.flatMap((source) => source.review.components)
    .filter((component) => component.coverage === "modeled" && component.disposition === "template" && !component.template);
  if (invalidModeledComponents.length) throw new Error("A modeled template component is missing its template ID.");
  const malformedScalings = spells.flatMap((spell) => spell.scalings ?? []).filter((scaling: any) => !Array.isArray(scaling.values) || scaling.values.length < 5 || scaling.values.some((value: number) => !Number.isFinite(value)));
  if (malformedScalings.length) throw new Error("A spell scaling was flattened or contains a non-finite rank value.");
  const armedSourceIds = new Set(champions.flatMap((champion) => champion.effectPrograms ?? [])
    .filter((program: any) => program.template === "arm-next-hit")
    .map((program: any) => program.sourceId));
  const malformedEmpoweredAttacks = champions.flatMap((champion) => champion.spells
    .filter((spell: any) => armedSourceIds.has(`champion:${champion.id}:${spell.key}`))
    .filter((spell: any) => spell.classification !== "modeled" || spell.baseDamage.some(Boolean) || !spell.effects.some((effect: any) => effect.kind === "next-attack" && effect.formula))
    .map((spell: any) => `champion:${champion.id}:${spell.key}`));
  if (malformedEmpoweredAttacks.length) throw new Error(`Empowered attacks must be modeled as structured next-attack state: ${malformedEmpoweredAttacks.join(", ")}`);
  if (items.find((item) => item.id === 8020)?.classification !== "modeled") throw new Error("Abyssal Mask must remain modeled.");
  if (runes.find((rune) => rune.id === 8010)?.classification !== "modeled") throw new Error("Conqueror must remain modeled.");
  assertFiniteNumbers({ champions, items, runes, summonerSpells });
}

const dataRoot = path.join(process.cwd(), "public", "data");
const reviewRoot = path.join(process.cwd(), "review");
const KEPT_PATCHES = 2;

async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function loadSnapshot(patch: string | undefined): Promise<Snapshot | null> {
  if (!patch) return null;
  const root = path.join(dataRoot, patch);
  const [index, items, runes] = await Promise.all(["champions", "items", "runes"].map((name) => readJson<any[]>(path.join(root, `${name}.json`))));
  if (!index || !items || !runes) return null;
  const champions = await Promise.all(index.map((entry) => readJson<any>(path.join(root, "champions", `${entry.id}.json`))));
  return { patch, champions: champions.filter(Boolean), items, runes };
}

const patchOrder = (left: string, right: string) => {
  const [a, b] = [left, right].map((value) => value.split(".").map(Number));
  return a[0] - b[0] || a[1] - b[1];
};

async function bundledPatches() {
  const entries = await readdir(dataRoot, { withFileTypes: true }).catch(() => []);
  return entries.filter((entry) => entry.isDirectory() && /^\d+\.\d+$/.test(entry.name)).map((entry) => entry.name).sort(patchOrder);
}

function parseArguments(args: string[]) {
  const options: { patch?: string; check: boolean } = { check: false };
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === "--check") options.check = true;
    else if (args[index] === "--patch" && /^\d+\.\d+$/.test(args[index + 1] ?? "")) options.patch = args[index += 1];
    else throw new Error(`Unknown option ${args[index]}. Use --check or --patch <major.minor>.`);
  }
  return options;
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const ledger = await readJson<Ledger>(path.join(reviewRoot, "ledger.json")) ?? { sources: {} };
  const evidence: Record<string, SourceEvidence> = {};
  const bindingErrors = new Map<string, string>();
  const metadataResult = await getJson<{ version: string }>(`${CDRAGON}/${options.patch ?? "latest"}/compat-version-metadata.json`);
  const patchMatch = metadataResult.data.version.match(/releases-(\d+)-(\d+)/);
  if (!patchMatch) throw new Error(`Unable to resolve a numbered patch from ${metadataResult.data.version}`);
  const patch = `${Number(patchMatch[1])}.${Number(patchMatch[2])}`;
  resolvedAssetPatch = patch;
  const previous = await loadSnapshot((await bundledPatches()).filter((entry) => patchOrder(entry, patch) < 0).at(-1));
  cdragonGameData = `${CDRAGON}/${patch}/plugins/rcp-be-lol-game-data/global/default/v1`;
  const versionsResult = await getJson<string[]>("https://ddragon.leagueoflegends.com/api/versions.json");
  const ddragonPatch = versionsResult.data.find((version) => version.startsWith(`${patch}.`)) ?? versionsResult.data[0];
  const outputDir = path.join(dataRoot, patch);
  const championDir = path.join(outputDir, "champions");

  const [summaryResult, itemsResult, perksResult, stylesResult, ddragonChampions, ddragonItems, itemBinResult, perkBinResult, stringsResult, summonersResult, sharedBinResult] = await Promise.all([
    getJson<any[]>(`${cdragonGameData}/champion-summary.json`),
    getJson<any[]>(`${cdragonGameData}/items.json`),
    getJson<any[]>(`${cdragonGameData}/perks.json`),
    getJson<any[]>(`${cdragonGameData}/perkstyles.json`),
    getJson<any>(`https://ddragon.leagueoflegends.com/cdn/${ddragonPatch}/data/en_US/champion.json`),
    getJson<any>(`https://ddragon.leagueoflegends.com/cdn/${ddragonPatch}/data/en_US/item.json`),
    getJson<any>(`${CDRAGON}/${patch}/game/items.cdtb.bin.json`),
    getJson<any>(`${CDRAGON}/${patch}/game/perks.cdtb.bin.json`),
    getJson<any>(`${CDRAGON}/${patch}/game/en_us/data/menu/en_us/lol.stringtable.json`),
    getJson<any[]>(`${cdragonGameData}/summoner-spells.json`),
    getJson<any>(`${CDRAGON}/${patch}/game/shared.cdtb.bin.json`),
  ]);

  const localizedStringData = (stringsResult.data as any).entries ?? (stringsResult.data as any).strings ?? stringsResult.data;
  const unfilled: string[] = [];
  const uncheckedCrowdControl: string[] = [];
  const summaries = summaryResult.data.filter((champion) => champion.id > 0 && champion.id < 1000 && champion.name);
  const champions: any[] = [];
  const detailSources: SourceRecord[] = [];
  const binSources: SourceRecord[] = [];
  for (let index = 0; index < summaries.length; index += 10) {
    const batch = summaries.slice(index, index + 10);
    const details = await Promise.all(batch.map((champion) => getJson<any>(`${cdragonGameData}/champions/${champion.id}.json`)));
    const bins = await Promise.all(batch.map((champion) =>
      getJson<any>(`${CDRAGON}/${patch}/game/data/characters/${String(champion.alias).toLowerCase()}/${String(champion.alias).toLowerCase()}.bin.json`)
    ));
    const petBins = await Promise.all(batch.map((champion) => Promise.all((petRecords[champion.id] ?? []).map((name) => getJson<any>(`${CDRAGON}/${patch}/game/data/characters/${name}/${name}.bin.json`)))));
    for (let batchIndex = 0; batchIndex < batch.length; batchIndex += 1) {
      const summary = batch[batchIndex];
      const detail = details[batchIndex].data;
      detailSources.push(details[batchIndex].source);
      binSources.push(bins[batchIndex].source);
      const binRecord = findCharacterRecord(bins[batchIndex].data);
      const binObject = Object.assign({}, ...petBins[batchIndex].map((entry) => entry.data), bins[batchIndex].data) as Record<string, any>;
      binSources.push(...petBins[batchIndex].map((entry) => entry.source));
      const binSpells = (binRecord?.spellNames ?? []).map((spellName: string) => {
        const spellKey = Object.keys(binObject).find((key) => key.endsWith(`/Spells/${spellName}`));
        return spellKey ? binObject[spellKey]?.mSpell : null;
      });
      const ddragon = ddragonChampions.data.data?.[summary.alias] ??
        Object.values(ddragonChampions.data.data ?? {}).find((candidate: any) => Number(candidate.key) === summary.id);
      if (!ddragon && !binRecord) {
        const entries = Object.entries(bins[batchIndex].data);
        const rootEntry = entries.find(([key]) => /CharacterRecords\/Root/i.test(key));
        throw new Error(`Missing base stats for ${summary.name}; BIN root keys: ${JSON.stringify(rootEntry?.[1] ? Object.keys(rootEntry[1] as object).slice(0, 40) : entries.slice(0, 5).map(([key]) => key))}`);
      }
      const binStats = binRecord ? normalizeBinStats(binRecord) : null;
      const riotStats = ddragon ? normalizeStats(ddragon.stats) : null;
      const resolvedStats = binStats && riotStats
        ? { ...binStats, mana: riotStats.mana, manaPerLevel: riotStats.manaPerLevel, magicResistPerLevel: riotStats.magicResistPerLevel }
        : binStats ?? riotStats;
      if (!resolvedStats) throw new Error(`No resolved base stats found for ${summary.name}.`);
      const detailSpells = (detail.spells ?? []).map((spell: any) => typeof spell.dynamicDescription === "string"
        ? { ...spell, dynamicDescription: resolveTextPointers(spell.dynamicDescription, localizedStringData) }
        : spell);
      const normalizedSpells = detailSpells.map((spell: any, spellIndex: number) => normalizeSpell(spell, binSpells[spellIndex]));
      for (const [spellIndex, spell] of normalizedSpells.entries()) if (binSpells[spellIndex]?.mCooldownNotAffectedByCDR) spell.cooldownIgnoresHaste = true;
      // With a single charge, the time to get it back is the real cooldown.
      for (const [spellIndex, spell] of normalizedSpells.entries()) {
        const { mMaxAmmo, mAmmoRechargeTime } = binSpells[spellIndex] ?? {};
        if (Array.isArray(mMaxAmmo) && Array.isArray(mAmmoRechargeTime) && mMaxAmmo.every((amount: number) => amount === 1)) {
          const recharge = rankedBinValues(mAmmoRechargeTime);
          spell.cooldown = spell.cooldown.map((cooldown: number, rank: number) => Math.max(cooldown, recharge[rank] ?? 0));
          delete spell.cooldownIgnoresHaste;
        }
      }
      // Some cooldowns follow attack speed instead of ability haste.
      for (const [spellIndex, spell] of normalizedSpells.entries()) {
        const named = (ending: string) => binSpells[spellIndex]?.DataValues?.find((entry: any) => entry.name === `${spell.key}AttackSpeedCD${ending}`)?.values?.[1];
        const [share, most] = [named("Percent"), named("Max")];
        const known = cooldownsByAttackSpeed[`champion:${summary.id}:${spell.key}`];
        if (share > 0 && most > 0) spell.cooldownByAttackSpeed = { share, most };
        else if (known) spell.cooldownByAttackSpeed = { share: known.share, most: known.most };
      }
      const critDamage = Number(binRecord?.critDamageMultiplier) * 100;
      if (!Number.isFinite(critDamage)) throw new Error(`Missing critical strike damage for ${summary.name}.`);
      const adaptiveType = Number(binRecord?.mAdaptiveForceToAbilityPowerWeight ?? 0) > 0 ? "magic" as const : "physical" as const;
      for (const spell of normalizedSpells) if (abilitiesApplyingOnHit[`champion:${summary.id}:${spell.key}`] === spell.name) spell.appliesOnHit = true;
      for (const spell of normalizedSpells) if (/treated as an attack/i.test(spell.description)) spell.countsAsAttack = true;
      for (const [spellIndex, spell] of normalizedSpells.entries()) applyAbilityDamage(`${summary.id}:${spell.key}`, spell, detailSpells[spellIndex], binSpells[spellIndex], binObject, bindingErrors);
      const passiveSpell = binObject[binRecord?.mCharacterPassiveSpell ?? ""]?.mSpell;
      const ownValue = (name: string) => passiveSpell?.DataValues?.find((entry: any) => entry.name === name)?.values?.[1];
      // Without a ratio, the passive holds what levels give.
      if ((resolvedStats as { attackSpeedRatio?: number }).attackSpeedRatio === 0 && ownValue("PercentAttackSpeedPerLevel") > 0) resolvedStats.attackSpeedPerLevel = Math.round(ownValue("PercentAttackSpeedPerLevel") * 1e6) / 1e4;
      const ammo = summary.id === 104 ? gravesAmmo : ownValue("MaxAmmo") > 0 && ownValue("ReloadTime") > 0 ? { shots: ownValue("MaxAmmo"), reload: ownValue("ReloadTime") } : undefined;
      const speedLimits = { least: attackSpeedLimits.least, most: attackSpeedLimits.raised[summary.id] ?? attackSpeedLimits.most };
      const champion = applyChampionCatalog({
        id: summary.id,
        alias: summary.alias,
        name: summary.name,
        title: detail.title ?? summary.description,
        roles: summary.roles ?? detail.roles ?? [],
        icon: assetUrl(summary.squarePortraitPath),
        stats: { ...resolvedStats, critDamage, adaptiveType, attackSpeedLimits: speedLimits, ...(ammo ? { ammo } : {}) },
        passive: detail.passive
          ? { name: detail.passive.name, description: cleanHtml(detail.passive.description), icon: assetUrl(detail.passive.abilityIconPath) }
          : null,
        passiveModel: detail.passive ? passiveModel(summary.id, detail.passive.name, passiveSpell, binObject, localizedStringData, bindingErrors) : undefined,
        spellModels: Object.fromEntries(normalizedSpells.flatMap((spell: any, spellIndex: number) => {
          const model = spellModel(summary.id, spell, detailSpells[spellIndex], binSpells[spellIndex], binObject, bindingErrors);
          return model ? [[spell.key, model]] : [];
        })),
        spells: normalizedSpells,
      }, patch, {
        championDetail: details[batchIndex].source.sha256,
        championBin: bins[batchIndex].source.sha256,
      }, binObject, bindingErrors);
      if (!isModeled(champion.id)) {
        // These notes show in the app, next to every ability of a champion that is new in the patch.
        for (const spell of champion.spells) if (spell.classification !== "out-of-scope") {
          spell.coverageNote = `${champion.name} is new. ${spell.classification === "unsupported" ? "This ability is not included yet." : "Only the main damage of this ability is included so far."}`;
        }
        if (champion.passive && champion.passive.classification !== "out-of-scope") champion.passive.coverageNote = `${champion.name} is new. This passive is not included yet.`;
      }
      for (const entry of [champion.passive, ...champion.spells]) {
        const id = entry && `champion:${summary.id}:${entry === champion.passive ? "P" : entry.key}`;
        const known = id ? basicDamage[id] : undefined;
        if (!known) continue;
        if (known.name !== entry!.name) { console.warn(`${id}: ${known.name} is now ${entry!.name}, so check its basic attack damage`); continue; }
        if (known.cast) (entry as { basicDamage?: unknown }).basicDamage = known.cast;
        if (!known.attack) continue;
        const operations = champion.effectPrograms.filter((program) => program.sourceId === id).flatMap((program) => program.triggers).flatMap((trigger) => trigger.operations)
          .filter((operation) => operation.type === "damage" && (known.attack === true || new RegExp(known.attack!).test(operation.label)));
        if (!operations.length) console.warn(`${id}: no damage found for the basic attack damage of ${known.name}`);
        for (const operation of operations) Object.assign(operation, { basic: true });
      }
      for (const spell of champion.spells) {
        const { name, ...reset } = attackResets[`champion:${summary.id}:${spell.key}`] ?? {};
        if (name === spell.name) spell.resetsAttack = reset;
        else if (name) console.warn(`champion:${summary.id}:${spell.key}: ${name} is now ${spell.name}, so check if it resets the attack`);
      }
      raiseAttackSpeedCap(champion.effectPrograms);
      // Runs after the catalog, which moves the damage of some abilities to a later attack.
      for (const [spellIndex, spell] of champion.spells.entries()) {
        const copied = copiedUltimates[`champion:${summary.id}:${spell.key}`];
        if (copied) spell.copiesUltimate = copied;
        if (spell.damageType || !/<status>/i.test(detailSpells[spellIndex].dynamicDescription ?? "")) continue;
        const checked = crowdControlWithoutDamage[`champion:${summary.id}:${spell.key}`];
        if (checked?.name !== spell.name) uncheckedCrowdControl.push(`${summary.name} ${spell.key} - ${spell.name}`);
        else if (checked.effect === "applies") spell.appliesCrowdControl = true;
      }
      for (const [index, source] of [champion.passive, ...champion.spells].entries()) {
        const binding = source && reviewedModules.get(source.review?.sourceId ?? "");
        if (!source?.review || !binding) continue;
        const spellData = index === 0 ? passiveSpell : binSpells[index - 1];
        const calculations = Object.fromEntries(Object.keys(spellData?.mSpellCalculations ?? {})
          .map((name) => [name, parseBinCalculation(name, spellData)] as const)
          .filter((entry): entry is readonly [string, ParsedBinCalculation] => Boolean(entry[1])));
        // Modeled abilities may read their values from other records, and report each name that is gone themselves.
        const bindingError = bindingErrors.get(source.review.sourceId) ?? (spellData || `${summary.id}:${source.key}` in abilityStateCatalog ? undefined : "The ability record is missing.");
        evidence[source.review.sourceId] = {
          name: `${champion.name} ${source.key} - ${source.name}`,
          binding,
          description: source.description,
          values: spellValues(spellData, calculations, "cooldown" in source ? source.cooldown : []),
          ...(bindingError ? { bindingError } : {}),
        };
      }
      // After the review, which compares the text without its numbers.
      for (const [spellIndex, spell] of champion.spells.entries()) {
        const missing: string[] = [];
        const own = patchValues(binSpells[spellIndex], binObject);
        const raw = String(detailSpells[spellIndex]?.dynamicDescription ?? "");
        // A few abilities keep the values of their text in another record of the champion.
        const names = [...raw.matchAll(/@([A-Za-z]\w*)/g)].map((entry) => entry[1]).filter((name) => !/^f\d+$|^SpellModifier/.test(name) && !own.data(name) && !own.calculation(name));
        const other = names.length > 1 ? Object.values<any>(binObject).map((entry) => entry?.mSpell && patchValues(entry.mSpell, binObject)).find((entry) => entry && names.every((name) => entry.data(name) ?? entry.calculation(name))) : undefined;
        const text = filledText(raw, { data: (name) => own.data(name) ?? other?.data(name) ?? null, calculation: (name) => own.calculation(name) ?? other?.calculation(name) ?? null }, spell.key === "R" ? 3 : 5, missing);
        if (text) spell.description = text;
        if (missing.length) unfilled.push(`${champion.name} ${spell.key}: ${missing.join(", ")}`);
      }
      if (!champion.spells.length) throw new Error(`No ability definitions found for ${champion.name}`);
      champions.push(champion);
    }
  }

  if (unfilled.length) console.log(`Ability texts with numbers that could not be read: ${unfilled.join("; ")}`);

  const itemRecords = Object.values<any>(itemBinResult.data);
  const cdragonItems = new Map(itemsResult.data.map((item) => [String(item.id), item]));
  /** The game limits some groups of items, such as boots, to one per champion. */
  const limitedGroups = (id: number) => (itemRecords.find((entry) => entry?.itemID === id)?.mItemGroups ?? [])
    .filter((group: string) => itemBinResult.data[group]?.mMaxGroupOwnable === 1)
    .map((group: string) => group.split("/").at(-1)!);
  /** Where an item belongs in the item list, so full items are not mixed with their parts. */
  const shelf = (id: number): ItemDefinition["shelf"] => {
    const record = itemRecords.find((entry) => entry?.itemID === id);
    const groups: string[] = (record?.mItemGroups ?? []).map((group: string) => group.split("/").at(-1)!);
    if (groups.includes("Boots")) return "boots";
    if (groups.includes("Consumable")) return "consumable";
    if (record?.epicness === 1) return "starter";
    // Riot marks finished items with 5, and the special ones of other modes with 9.
    return record?.epicness === 5 || record?.epicness === 9 ? "full" : "part";
  };
  /** Items such as Muramana cannot be bought, but another item in the shop turns into them. */
  const grown = (id: string, item: any) => {
    const before = ddragonItems.data.data?.[String(item.specialRecipe)];
    return Boolean(before?.gold?.purchasable && String((cdragonItems.get(String(item.specialRecipe)) as any)?.description ?? before.description ?? "").replace(/<[^>]+>/g, "").includes(`Transforms into ${(cdragonItems.get(id) as any)?.name ?? item.name}`));
  };
  const itemCandidates = Object.entries<any>(ddragonItems.data.data ?? {})
    .filter(([id, item]) => item.maps?.["11"] && item.gold?.total > 0 && (item.gold?.purchasable || grown(id, item)))
    .map(([id, item]) => {
      const cdragon = cdragonItems.get(id) as any;
      const description = cdragon?.description ?? item.description ?? "";
      const name = cdragon?.name ?? item.name;
      const cleanedDescription = cleanHtml(description);
      const sections = itemTextSections(description);
      const stats = itemStats(item.stats, description, itemRecords.find((entry) => entry?.itemID === Number(id)), sections.statsText);
      const missingStats = unreadStats(sections.statsText, stats);
      const classification = missingStats.length ? "unsupported" : itemClassification(cleanedDescription, sections.effectText);
      return {
        id: Number(id),
        name,
        description: cleanedDescription,
        ...sections,
        icon: cdragon ? assetUrl(cdragon.iconPath) : `${CDRAGON}/${resolvedAssetPatch}/plugins/rcp-be-lol-game-data/global/default/assets/items/icons2d/${id}.png`,
        price: Number(item.gold.total),
        shelf: shelf(Number(id)),
        onlyOneOf: limitedGroups(Number(id)),
        stats,
        classification,
        coverageNote: missingStats.length ? `These stats are not applied yet: ${missingStats.join(", ")}.` : itemCoverageNote(classification),
        inputs: [],
        effectPrograms: [],
      } as ItemDefinition;
    });
  const items = [...new Map(
    itemCandidates
      .sort((left, right) => right.id - left.id)
      .map((item) => [item.name.toLocaleLowerCase("en-US"), item]),
  ).values()].sort((a, b) => a.name.localeCompare(b.name));

  const perkSlots = new Map<number, { styleId: number; styleName: string; slot: number; slotType: string }>();
  const perkStyles = Array.isArray((stylesResult.data as any).styles) ? (stylesResult.data as any).styles : stylesResult.data;
  const runeStyles = (perkStyles as any[])
    .filter((style) => Number(style.id) > 0 && style.name)
    .map((style) => ({
      id: Number(style.id),
      name: String(style.name),
      icon: assetUrl(style.iconPath),
      slots: (style.slots ?? [])
        .map((slot: any, slotIndex: number) => ({
          index: slotIndex,
          type: String(slot.type),
          runeIds: (slot.perks ?? []).map(Number),
        })),
    }));
  for (const style of perkStyles as any[]) {
    for (const [slotIndex, slot] of (style.slots ?? []).entries()) {
      for (const perkId of slot.perks ?? []) {
        if (!perkSlots.has(perkId) || slot.type === "kStatMod") {
          perkSlots.set(perkId, {
            styleId: slot.type === "kStatMod" ? 0 : Number(style.id),
            styleName: slot.type === "kStatMod" ? "Stat shard" : String(style.name),
            slot: slot.type === "kStatMod" ? slotIndex - 4 : slotIndex,
            slotType: String(slot.type),
          });
        }
      }
    }
  }
  const runes = perksResult.data
    .filter((perk) => perk.id > 0 && perk.name && perkSlots.has(perk.id))
    .map((perk) => {
      const slot = perkSlots.get(perk.id);
      const classification = runeClassification(perk.name);
      return {
        id: perk.id,
        name: perk.name,
        description: cleanHtml(perk.longDesc ?? perk.shortDesc),
        icon: assetUrl(perk.iconPath),
        classification,
        coverageNote: runeCoverageNote(classification),
        styleId: slot?.styleId ?? -1,
        styleName: slot?.styleName ?? "Unassigned",
        slot: slot?.slot ?? -1,
        slotType: slot?.slotType ?? "unknown",
        staticModifiers: [],
        effectPrograms: [],
      } as RuneDefinition;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const perkRecords = Object.values<any>(perkBinResult.data);
  /** Reads an item or rune record through the same parser as champion abilities. */
  const patchSource = (values: Array<[string, unknown]>, calculations: Record<string, unknown> = {}, description = "") => {
    const numbers = new Map(values.filter((entry): entry is [string, number] => typeof entry[1] === "number"));
    // Some formulas name a value by its hash only.
    const spellData = { DataValues: [...numbers].flatMap(([name, value]) => [name, hashedName(name)].map((key) => ({ name: key, values: five(value) }))), mSpellCalculations: calculations, namesMustExist: true };
    const used: Record<string, ParsedBinCalculation> = {};
    const source: PatchSource = {
      value(name) {
        const value = numbers.get(name);
        if (value === undefined) throw new Error(`Patch value ${name} is missing or non-numeric.`);
        return Number(value.toPrecision(6));
      },
      formula(name) {
        const parsed = parseBinCalculation(name, spellData);
        if (!parsed || parsed.unresolvedParts.length) throw new Error(`Patch formula ${name} is missing or has an unknown part.`);
        used[name] = parsed;
        return parsed.formula;
      },
      ability: {
        description,
        calculation: (name) => {
          const parsed = parseBinCalculation(name, spellData) ?? parseBinCalculation(hashedName(name), spellData);
          if (parsed) used[name] = parsed;
          return parsed as ReturnType<AbilitySource["calculation"]>;
        },
        data: (name) => numbers.has(name) ? five(source.value(name)) : null,
      },
    };
    return { source, evidence: () => spellValues({ ...spellData, DataValues: [...numbers].map(([name, value]) => ({ name, values: five(value) })) }, used) };
  };
  /** Runs a module and derives its coverage from what it built, so a label can never outrun the code. */
  const applyModule = <T extends ItemDefinition | RuneDefinition | SummonerSpellDefinition>(kind: "item" | "rune" | "summoner", entry: T, module: ((entry: T, source: PatchSource) => T["classification"] | void) | undefined, values: Array<[string, unknown]>, calculations?: Record<string, unknown>) => {
    if (!module) return;
    if (kind === "item" && innateStatKinds[entry.id]) (entry as { innateStatKinds?: string[] }).innateStatKinds = innateStatKinds[entry.id];
    const patchData = patchSource(values, calculations, ("effectText" in entry && entry.effectText) || entry.description);
    let bindingError: string | undefined;
    try {
      const classification = module(entry, patchData.source);
      if (classification) entry.classification = classification;
      else if (entry.effectPrograms?.length || (kind === "item" && (entry as ItemDefinition).staticModifiers?.length)) entry.classification = "modeled";
    } catch (error) {
      bindingError = error instanceof Error ? error.message : String(error);
      console.warn(`${kind}:${entry.id} ${entry.name}: ${bindingError}`);
      Object.assign(entry, { effectPrograms: [], ...(kind === "summoner" ? {} : { staticModifiers: [], inputs: [], actionParameters: [] }) });
      entry.classification = "unsupported";
      entry.coverageNote = "The reviewed module could not read this patch's values, so its effect is not applied.";
    }
    evidence[`${kind}:${entry.id}`] = {
      name: entry.name, binding: "bound", description: ("effectText" in entry && entry.effectText) || entry.description,
      values: patchData.evidence(), ...(bindingError ? { bindingError } : {}),
    };
  };
  for (const item of items) {
    const record = itemRecords.find((entry) => entry?.itemID === item.id);
    applyModule("item", item, itemModules.get(item.id), (record?.mDataValues ?? []).map((entry: any) => [String(entry.mName), entry.mValue]), record?.mItemCalculations);
    // Some shop texts come without a few of their numbers, and the text in the game files names them.
    const raw = resolveTextPointers(String(localizedStringData[`generatedtip_item_${item.id}_description`] ?? ""), localizedStringData).replace(/%i:\w+%/g, (icon) => icon.startsWith("%i:scale") ? icon : "").replace(/<section>(?:(?!<\/section>).)*%i:scale(?:(?!<\/section>).)*<\/section>|<flavorText>.*?<\/flavorText>/g, "");
    const missing: string[] = [];
    const text = filledText(raw, patchSource((record?.mDataValues ?? []).map((entry: any) => [String(entry.mName), entry.mValue]), record?.mItemCalculations).source.ability, 1, missing);
    const amounts = (value = "") => value.match(/\d+(?:\.\d+)?/g)?.length ?? 0;
    if (!missing.length && !/\{\{/.test(raw) && amounts(text) > amounts(item.effectText)) item.effectText = text;
    else if (/ (?:for|after|over|within) seconds| %|^%/.test(item.effectText ?? "")) item.effectText = text;
  }
  for (const rune of runes) {
    const script = perkRecords.find((entry) => entry?.mPerkId === rune.id)?.mScript?.mSpellScriptData;
    applyModule("rune", rune, runeModules.get(rune.id), Object.entries(script?.mEffectAmount ?? {}), script?.mCalculations);
  }
  const summonerSpells = summonersResult.data.filter((spell) => spell.gameModes?.includes("CLASSIC") && spell.iconPath).map((spell): SummonerSpellDefinition => ({
    id: spell.id, name: spell.name, description: cleanHtml(spell.description), icon: assetUrl(spell.iconPath), cooldown: spell.cooldown,
    classification: "unsupported", coverageNote: "The reviewed catalog does not have this summoner spell yet.", casters: [], effectPrograms: [],
  })).sort((left, right) => left.name.localeCompare(right.name));
  for (const spell of summonerSpells) {
    const entry = summonerCatalog[spell.id];
    if (!entry) continue;
    const record = sharedBinResult.data[`Shared/Spells/${entry.record}`]?.mSpell;
    spell.casters = entry.casters;
    if (entry.stoppedBySpellShield) spell.stoppedBySpellShield = true;
    if (record?.cooldownTime?.[1] !== undefined) spell.cooldown = record.cooldownTime[1];
    if (record?.mMaxAmmo?.[1] > 1) spell.charges = { most: record.mMaxAmmo[1], recharge: record.mAmmoRechargeTime[1] };
    // Values have one entry per rank, and summoner spells have a single rank.
    applyModule("summoner", spell, (target, source) => compileSummonerSpell(target, entry, source), (record?.DataValues ?? []).map((value: any) => [String(value.name), value.values?.[1] ?? value.values?.[0]]), record?.mSpellCalculations);
  }
  const missingSummoners = summonerSpells.filter((spell) => !summonerCatalog[spell.id]);
  if (missingSummoners.length) console.log(`Summoner spells to add in scripts/summoner-catalog.ts: ${missingSummoners.map((spell) => spell.name).join(", ")}`);

  for (const entry of [...items, ...runes]) raiseAttackSpeedCap(entry.effectPrograms ?? []);
  for (const item of items) for (const { definition } of item.actionParameters ?? []) if (attackResetItems[item.id] && definition.id.startsWith("passiveUse")) definition.resetsAttack = attackResetItems[item.id];
  // Some champions copy the summoner spells and items of others, or respond to their own.
  for (const spell of champions.flatMap((champion) => champion.spells as any[])) {
    if (!/casts this Ability or any Summoner Spell/i.test(spell.description)) continue;
    spell.followsSummonerSpells = true;
    const copied = {
      id: "copied", type: "select", label: "Copied Spell", defaultValue: "none",
      options: [
        { value: "none", label: "None" },
        ...summonerSpells.filter((entry) => entry.casters.includes("attacker")).map((entry) => ({ value: `summoner:${entry.id}`, label: entry.name })),
        ...items.filter((item) => item.id in copiedActives.items && item.actionParameters?.length).map((item) => ({ value: `item:${item.id}`, label: item.name })),
      ],
    };
    spell.actionParameters = [...(spell.actionParameters ?? []), copied];
    for (const action of champions.flatMap((champion) => champion.actions as any[])) if (action.sourceId === spell.review.sourceId) action.parameters = [...action.parameters, copied];
  }

  const reviewed: ReviewedSource[] = Object.entries(evidence).map(([id, entry]) => ({ id, name: entry.name, status: compareEvidence(id, entry, ledger) }));
  const statusById = new Map(reviewed.map((entry) => [entry.id, entry.status]));
  const reviewNote = (id: string) => {
    const status = statusById.get(id);
    if (status?.state === "needs-review") return ` This effect changed after its last review${status.reviewedPatch ? ` for patch ${status.reviewedPatch}` : ""}, so its result may be out of date.`;
    if (status?.state === "auto-updated") return ` Its numbers were updated for patch ${patch}. Written descriptions may still quote earlier values.`;
    return "";
  };
  for (const source of champions.flatMap((champion) => [champion.passive, ...champion.spells].filter(Boolean))) {
    const status = statusById.get(source.review.sourceId);
    if (!status) continue;
    source.review.status = status;
    source.coverageNote += reviewNote(source.review.sourceId);
  }
  for (const [kind, entries] of [["item", items], ["rune", runes], ["summoner", summonerSpells]] as const) {
    for (const entry of entries) {
      const status = statusById.get(`${kind}:${entry.id}`);
      if (!status) continue;
      entry.reviewStatus = status;
      entry.coverageNote = `${entry.coverageNote ?? ""}${reviewNote(`${kind}:${entry.id}`)}`;
    }
  }

  validateSnapshot(champions, items, runes, summonerSpells, patch);
  if (uncheckedCrowdControl.length) console.log(`Crowd control to check in scripts/wiki-values.ts: ${uncheckedCrowdControl.join(", ")}`);

  const sources = [
    metadataResult.source,
    versionsResult.source,
    summaryResult.source,
    itemsResult.source,
    perksResult.source,
    stylesResult.source,
    ddragonChampions.source,
    ddragonItems.source,
    itemBinResult.source,
    perkBinResult.source,
    stringsResult.source,
    summonersResult.source,
    sharedBinResult.source,
    ...detailSources,
    ...binSources,
  ];
  const allSpells = champions.flatMap((champion) => champion.spells.map((spell: any) => ({ champion: champion.name, ...spell })));
  const allChampionSources = champions.flatMap((champion) => [
    ...(champion.passive ? [{ champion: champion.name, key: "P", ...champion.passive }] : []),
    ...champion.spells.map((spell: any) => ({ champion: champion.name, ...spell })),
  ]);
  const spellCoverage = allSpells.reduce((counts, spell) => {
    counts[spell.classification] = (counts[spell.classification] ?? 0) + 1;
    return counts;
  }, {} as Record<string, number>);
  const unsupportedSpells = allSpells
    .filter((spell) => spell.classification === "unsupported")
    .map((spell) => ({ champion: spell.champion, key: spell.key, name: spell.name, note: spell.coverageNote }));
  const itemCoverage = items.reduce((counts, item) => {
    counts[item.classification] = (counts[item.classification] ?? 0) + 1;
    return counts;
  }, {} as Record<string, number>);
  const runeCoverage = runes.reduce((counts, rune) => {
    counts[rune.classification] = (counts[rune.classification] ?? 0) + 1;
    return counts;
  }, {} as Record<string, number>);
  const championSourceCoverage = allChampionSources.reduce((counts, source) => {
    counts[source.classification] = (counts[source.classification] ?? 0) + 1;
    return counts;
  }, {} as Record<string, number>);
  const reviewDisposition = allChampionSources.flatMap((source) => source.review.components).reduce((counts, component) => {
    counts[component.disposition] = (counts[component.disposition] ?? 0) + 1;
    return counts;
  }, {} as Record<string, number>);
  const effectFamilies = allChampionSources.flatMap((source) => source.review.components).reduce((counts, component) => {
    if (component.template) counts[component.template] = (counts[component.template] ?? 0) + 1;
    return counts;
  }, {} as Record<string, number>);
  const unknownCalculationParts = allSpells
    .flatMap((spell) => Object.values<any>(spell.calculations ?? {}).flatMap((calculation) => calculation.unresolvedParts ?? []))
    .reduce((counts, part) => {
      counts[part] = (counts[part] ?? 0) + 1;
      return counts;
    }, {} as Record<string, number>);
  const notModeled = champions.filter((champion) => !isModeled(champion.id)).map(({ id, name }) => ({ id, name }));
  const manifest = {
    schemaVersion: SCHEMA_VERSION,
    patch,
    gameVersion: metadataResult.data.version,
    generatedAt: new Date().toISOString(),
    locale: "en_US",
    championCount: champions.length,
    itemCount: items.length,
    runeCount: runes.length,
    spellCoverage,
    unsupportedSpells,
    itemCoverage,
    runeCoverage,
    championSourceCoverage,
    reviewedChampionSourceCount: allChampionSources.length,
    unreviewedChampionSourceCount: 0,
    reviewDisposition,
    effectFamilies,
    unknownCalculationParts,
    needsReview: reviewed.filter((entry) => entry.status.state === "needs-review").map(({ id, name, status }) => ({ id, name, reviewedPatch: status.reviewedPatch, changes: status.changes })),
    notModeled,
    autoUpdated: reviewed.filter((entry) => entry.status.state === "auto-updated").map(({ id, name }) => ({ id, name })),
    unknownCalculationExamples: Object.fromEntries(unknownCalculationExamples),
    binInspection: {
      itemEntryCount: Object.keys(itemBinResult.data).length,
      perkEntryCount: Object.keys(perkBinResult.data).length,
      localizedStringCount: Object.keys(localizedStringData ?? {}).length,
    },
    validation: {
      finiteNumbers: true,
      rankArraysPreserved: true,
      legacyEstimatedStates: 0,
      reviewedCoverageReasons: true,
      reviewedChampionSources: allChampionSources.length,
      unreviewedChampionSources: 0,
    },
    sources,
  };

  const report = buildPatchReport(previous, { patch, champions, items, runes }, reviewed, notModeled);
  if (options.check) {
    console.log(report);
    console.log("\nCheck only. No files were written.");
    return;
  }

  // Everything above validates in memory, so a failed sync never damages the bundled data.
  await rm(outputDir, { recursive: true, force: true });
  await mkdir(championDir, { recursive: true });
  await mkdir(reviewRoot, { recursive: true });
  const reportDir = path.join(process.cwd(), "docs", "patch-reports");
  await mkdir(reportDir, { recursive: true });
  const observed: EvidenceFile = { patch, sources: evidence };
  if (previous) await writeFile(path.join(reportDir, `${patch}.md`), report);
  await writeFile(path.join(reviewRoot, "observed.json"), `${JSON.stringify(observed, null, 2)}\n`);
  await Promise.all(champions.map((champion) => writeFile(path.join(championDir, `${champion.id}.json`), JSON.stringify(champion))));
  await Promise.all([
    writeFile(path.join(outputDir, "manifest.json"), JSON.stringify(manifest, null, 2)),
    writeFile(path.join(outputDir, "champions.json"), JSON.stringify(champions.map(({ id, alias, name, title, roles, icon }) => ({ id, alias, name, title, roles, icon })))),
    writeFile(path.join(outputDir, "items.json"), JSON.stringify(items)),
    writeFile(path.join(outputDir, "runes.json"), JSON.stringify(runes)),
    writeFile(path.join(outputDir, "summoner-spells.json"), JSON.stringify(summonerSpells)),
    writeFile(path.join(outputDir, "rune-styles.json"), JSON.stringify(runeStyles)),
    writeFile(path.join(outputDir, "perk-styles.json"), JSON.stringify(stylesResult.data)),
    writeFile(path.join(process.cwd(), "public", "data", "current.json"), JSON.stringify({ schemaVersion: SCHEMA_VERSION, patch })),
  ]);
  await writeChampionReviewDocs(champions, patch, championSourceCoverage, effectFamilies);
  for (const expired of (await bundledPatches()).slice(0, -KEPT_PATCHES)) {
    if (expired !== patch) await rm(path.join(dataRoot, expired), { recursive: true, force: true });
  }
  if (notModeled.length) console.log(`Not modeled yet: ${notModeled.map((entry) => entry.name).join(", ")}`);
  const waiting = manifest.needsReview.length;
  console.log(waiting ? `${waiting} module(s) need review. Run npm run data:review to list them.` : "No modules need review.");
  console.log(`All In snapshot ${patch}: ${champions.length} champions, ${items.length} items, ${runes.length} runes`);
}

async function writeChampionReviewDocs(champions: any[], patch: string, coverage: Record<string, number>, families: Record<string, number>) {
  const root = path.join(process.cwd(), "docs", "champion-reviews");
  await rm(root, { recursive: true, force: true });
  await mkdir(root, { recursive: true });
  const indexLines = [
    "# Champion combat reviews",
    "",
    `Generated from the machine-readable patch ${patch} review catalog. The catalog contains ${champions.length} champions and ${champions.length * 5} primary passive and ability sources.`,
    "",
    "## Coverage",
    "",
    ...Object.entries(coverage).sort().map(([key, value]) => `- ${key}: ${value}`),
    "",
    "## Effect families",
    "",
    ...Object.entries(families).sort((left, right) => right[1] - left[1]).map(([key, value]) => `- ${key}: ${value}`),
    "",
    "## Champions",
    "",
    ...champions.sort((left, right) => left.name.localeCompare(right.name)).map((champion) => `- [${champion.name}](./${String(champion.alias).toLowerCase()}.md)`),
    "",
  ];
  await writeFile(path.join(root, "README.md"), indexLines.join("\n"));
  await Promise.all(champions.map(async (champion) => {
    const sources = [champion.passive, ...champion.spells].filter(Boolean);
    const lines = [`# ${champion.name} combat review`, "", `Patch: ${patch}`, ""];
    for (const source of sources) {
      lines.push(
        `## ${source.key} - ${source.name}`,
        "",
        `Coverage: ${source.classification}`,
        "",
        `Description signature: ${source.review.sourceHash}`,
        "",
        ...Object.entries(source.review.sourceHashes).map(([label, hash]) => `- ${label}: ${hash}`),
        "",
        ...source.review.validationNotes.map((note: string) => `Validation: ${note}`),
        "",
        source.coverageNote,
        "",
      );
      for (const reviewed of source.review.components) {
        lines.push(`### ${reviewed.label}`, "", `- Relevance: ${reviewed.relevance}`, `- Disposition: ${reviewed.disposition}`, `- Coverage: ${reviewed.coverage}`, `- Template or handler: ${reviewed.template ?? reviewed.customHandlerId ?? "none"}`, `- Reason: ${reviewed.reason}`, "", reviewed.description, "");
        if (reviewed.omissions?.length) lines.push(`Omissions: ${reviewed.omissions.join("; ")}`, "");
        if (reviewed.formulaBindings?.length) lines.push(`Formula bindings: ${reviewed.formulaBindings.join(", ")}`, "");
        if (reviewed.valueBindings?.length) lines.push(`Value bindings: ${reviewed.valueBindings.join(", ")}`, "");
      }
    }
    await writeFile(path.join(root, `${String(champion.alias).toLowerCase()}.md`), lines.join("\n"));
  }));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
