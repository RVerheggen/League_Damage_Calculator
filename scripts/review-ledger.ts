import { createHash } from "node:crypto";
import type { FormulaNode } from "../src/domain/formula";
import type { ReviewStatus } from "../src/domain/model";

/**
 * The game data a reviewed module was written against. "bound" modules read every
 * number from patch data, so only wording or structure changes need a person.
 * "hand-typed" modules hold at least one number in code, so any change needs one.
 */
export type SourceEvidence = {
  name: string;
  binding: "bound" | "hand-typed";
  description: string;
  values: Record<string, string>;
  bindingError?: string;
};

export type LedgerEntry = SourceEvidence & { patch: string };
export type EvidenceFile = { patch: string; sources: Record<string, SourceEvidence> };
export type Ledger = { sources: Record<string, LedgerEntry> };

const IRRELEVANT_VALUE = /monster|minion|nonhero|jungle|turret|tooltiponly/i;

const round = (value: number) => Number(value.toPrecision(6));

function compact(value: unknown): unknown {
  if (typeof value === "number") return round(value);
  if (Array.isArray(value)) return value.map(compact);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, compact(entry)]));
  return value;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Extracts the combat values of one BIN spell without its presentation fields. */
export function spellValues(spellData: any, calculations: Record<string, { formula: FormulaNode }>, cooldown: number[] = []) {
  const values: Record<string, string> = {};
  const ranks = (list: unknown) => (Array.isArray(list) ? (list.length >= 7 ? list.slice(1, 6) : list).map((value) => round(Number(value))) : []);
  const store = (key: string, list: number[]) => {
    if (list.length) values[key] = (list.every((value) => value === list[0]) ? list.slice(0, 1) : list).join(" / ");
  };
  const dataValues = (spellData?.DataValues ?? []) as any[];
  for (const entry of dataValues) {
    if (!IRRELEVANT_VALUE.test(String(entry.name)) && !String(entry.name).startsWith("{")) store(String(entry.name), ranks(entry.values));
  }
  if (!dataValues.length) {
    for (const [index, effect] of ((spellData?.mEffectAmount ?? []) as any[]).entries()) store(`Effect${index + 1}`, ranks(effect?.value));
  }
  for (const [name, calculation] of Object.entries(calculations)) {
    if (!name.startsWith("{") && !IRRELEVANT_VALUE.test(name)) values[`formula:${name}`] = formulaShape(calculation.formula);
  }
  store("Cooldown", cooldown.map(round));
  return values;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Ranked numbers already appear as data values, so a formula only contributes its shape and literals. */
function formulaShape(node: FormulaNode): string {
  if (node.type === "ranked") return "ranked";
  if ("nodes" in node) return `${node.type}(${node.nodes.map(formulaShape).join(",")})`;
  return JSON.stringify(compact(node));
}

const shapeOnly = (value: string) => value.replace(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g, "#").replace(/#(?: \/ #)*/g, "#");
const digest = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 16);

export function compareEvidence(sourceId: string, observed: SourceEvidence, ledger: Ledger): ReviewStatus {
  const reviewed = ledger.sources[sourceId];
  if (observed.bindingError) {
    return { state: "needs-review", reviewedPatch: reviewed?.patch ?? null, changes: [`Values could not be read from the patch data: ${observed.bindingError}`] };
  }
  if (!reviewed) return { state: "needs-review", reviewedPatch: null, changes: ["This module has no recorded review."] };
  const changes: string[] = [];
  let structural = false;
  if (digest(observed.description) !== digest(reviewed.description)) {
    changes.push("The ability description changed.");
    structural = true;
  }
  for (const key of [...new Set([...Object.keys(reviewed.values), ...Object.keys(observed.values)])].sort()) {
    const before = reviewed.values[key];
    const after = observed.values[key];
    if (before === after) continue;
    const isFormula = key.startsWith("formula:");
    if (before === undefined) changes.push(`${key} was added${isFormula ? "" : `: ${after}`}.`);
    else if (after === undefined) changes.push(`${key} was removed${isFormula ? "" : ` (was ${before})`}.`);
    else changes.push(isFormula ? `${key} changed.` : `${key}: ${before} -> ${after}`);
    if (before !== undefined && (after === undefined || (isFormula && shapeOnly(before) !== shapeOnly(after)))) structural = true;
  }
  if (!changes.length) return { state: "current", reviewedPatch: reviewed.patch, changes };
  return {
    state: observed.binding === "bound" && !structural ? "auto-updated" : "needs-review",
    reviewedPatch: reviewed.patch,
    changes,
  };
}

/** Records the observed evidence as reviewed. Returns IDs that are not reviewable. */
export function approveSources(ledger: Ledger, observed: EvidenceFile, sourceIds: string[]) {
  const unknown = sourceIds.filter((id) => !observed.sources[id]);
  const broken = sourceIds.filter((id) => observed.sources[id]?.bindingError);
  for (const id of sourceIds) {
    const evidence = observed.sources[id];
    if (evidence && !evidence.bindingError) ledger.sources[id] = { ...evidence, patch: observed.patch };
  }
  return { unknown, broken };
}
