import assert from "node:assert/strict";
import test from "node:test";
import { approveSources, compareEvidence, spellValues, type Ledger, type SourceEvidence } from "../scripts/review-ledger";
import { isModeled } from "../scripts/champion-effect-catalog";
import { buildPatchReport } from "../scripts/patch-report";
import { reviewedModules } from "../scripts/champion-effect-catalog";
import { describeFormula } from "../src/domain/describe-formula";
import type { FormulaNode } from "../src/domain/formula";

const evidence = (overrides: Partial<SourceEvidence> = {}): SourceEvidence => ({
  name: "Fixture Q", binding: "bound", description: "Deals damage.", values: { Damage: "10 / 20", "formula:Total": "sum(ranked)" }, ...overrides,
});
const reviewedLedger = (entry = evidence()): Ledger => ({ sources: { fixture: { ...entry, patch: "1.1" } } });

test("unchanged modules stay current", () => {
  assert.equal(compareEvidence("fixture", evidence(), reviewedLedger()).state, "current");
});

test("number changes flow through bound modules but flag hand-typed ones", () => {
  const values = { Damage: "15 / 25", "formula:Total": "sum(ranked)" };
  const bound = compareEvidence("fixture", evidence({ values }), reviewedLedger());
  assert.equal(bound.state, "auto-updated");
  assert.deepEqual(bound.changes, ["Damage: 10 / 20 -> 15 / 25"]);
  const typed = evidence({ binding: "hand-typed", values });
  assert.equal(compareEvidence("fixture", typed, reviewedLedger()).state, "needs-review");
});

test("behavior changes, removed values, unread values, and unreviewed modules always need review", () => {
  const states = [
    evidence({ description: "Deals different damage." }),
    evidence({ values: { "formula:Total": "sum(ranked)" } }),
    evidence({ values: { Damage: "10 / 20", "formula:Total": "max(ranked)" } }),
    evidence({ bindingError: "Damage is missing." }),
  ].map((entry) => compareEvidence("fixture", entry, reviewedLedger()).state);
  assert.deepEqual(states, ["needs-review", "needs-review", "needs-review", "needs-review"]);
  assert.equal(compareEvidence("fixture", evidence(), { sources: {} }).state, "needs-review");
});

test("approval records the observed patch and refuses modules whose values cannot be read", () => {
  const ledger = reviewedLedger();
  const changed = evidence({ description: "Deals different damage." });
  const observed = { patch: "1.2", sources: { fixture: changed, broken: evidence({ bindingError: "Missing." }) } };
  assert.deepEqual(approveSources(ledger, observed, ["fixture", "broken", "absent"]), { unknown: ["absent"], broken: ["broken"] });
  assert.equal(ledger.sources.fixture.patch, "1.2");
  assert.equal(ledger.sources.broken, undefined);
  assert.equal(compareEvidence("fixture", changed, ledger).state, "current");
});

test("spell evidence keeps castable ranks and ignores monster-only values", () => {
  const spell = { DataValues: [{ name: "Damage", values: [0, 1, 2, 3, 4, 5, 6] }, { name: "MonsterCap", values: [1, 1, 1, 1, 1, 1, 1] }] };
  assert.deepEqual(spellValues(spell, {}, [8, 8]), { Damage: "1 / 2 / 3 / 4 / 5", Cooldown: "8" });
});

test("every hand-written champion module reads its numbers from patch data", () => {
  assert.deepEqual([...reviewedModules].filter(([, binding]) => binding !== "bound"), []);
});

test("formula labels combine repeated stats and show percentages", () => {
  const formula: FormulaNode = { type: "sum", nodes: [
    { type: "product", nodes: [{ type: "stat", key: "totalAttackDamage" }, { type: "ranked", values: [1.4, 1.5] }] },
    { type: "stat", key: "totalAttackDamage", coefficient: -1 },
  ] };
  assert.equal(describeFormula(formula), "40 / 50% total AD");
  assert.equal(describeFormula({ type: "product", nodes: [{ type: "ranked", values: [0.04, 0.055] }, { type: "target-stat", key: "maxHealth" }] }), "4 / 5.5% target max health");
});

test("the patch report lists pending reviews first and reports a missing baseline", () => {
  const report = buildPatchReport(null, { patch: "1.2", champions: [], items: [], runes: [] }, [
    { id: "fixture", name: "Fixture Q", status: { state: "needs-review", reviewedPatch: "1.1", changes: ["The ability description changed."] } },
  ]);
  assert.match(report, /## Needs review \(1\)[\s\S]*Fixture Q[\s\S]*last reviewed for 1\.1/);
  assert.match(report, /No earlier snapshot/);
  assert.doesNotMatch(report, /not modeled yet/);
});

test("the patch report names champions that nobody has described yet", () => {
  const report = buildPatchReport(null, { patch: "1.2", champions: [], items: [], runes: [] }, [], [{ id: 999, name: "Newcomer" }]);
  assert.match(report, /## Champions not modeled yet \(1\)\n\n- Newcomer \(`999`\)/);
});

test("a champion counts as new until one of their abilities or their passive is described", () => {
  assert.ok(!isModeled(99999));
  // 1 is Annie. An id that only starts the same is somebody else.
  assert.ok(isModeled(1));
  assert.ok(!isModeled(1000));
});
