import { describeFormula } from "../src/domain/describe-formula.ts";
import type { FormulaNode } from "../src/domain/formula";
import type { DamageType, EffectOperation, EffectProgramDefinition, EffectTemplateId, EffectTriggerDefinition, ItemDefinition, RuneDefinition } from "../src/domain/model";
import { stackThenProc } from "./effect-templates.ts";
import { wikiDurations } from "./wiki-values.ts";

/** Reads one item or rune from the patch data. Both functions throw when the value is gone. */
export type PatchSource = {
  value: (name: string) => number;
  formula: (name: string) => FormulaNode;
};

type ItemModule = (item: ItemDefinition, source: PatchSource) => void;
type RuneModule = (rune: RuneDefinition, source: PatchSource) => void;

const literal = (value: number): FormulaNode => ({ type: "literal", value });
const state = (key: string): FormulaNode => ({ type: "state", key });
const byLevel = (start: number, end: number): FormulaNode => ({ type: "level-interpolation", start, end });
const percent = (value: number) => `${Number((value * 100).toFixed(2))}%`;

function damage(label: string, damageType: DamageType | "adaptive", formula: FormulaNode, options: Partial<Extract<EffectOperation, { type: "damage" }>> = {}): EffectOperation {
  return { type: "damage", label, damageType, formula, formulaLabel: describeFormula(formula), ...options };
}

function program(owner: "item" | "rune", entry: { id: number; name: string }, label: string, template: EffectTemplateId, triggers: EffectTriggerDefinition[]): EffectProgramDefinition {
  const sourceId = `${owner}:${entry.id}`;
  return { id: `${sourceId}:effect`, label: `${entry.name}${label ? ` - ${label}` : ""}`, owner, sourceId, template, triggers };
}

function itemOnHit(item: ItemDefinition, label: string, damageType: DamageType, formula: FormulaNode, formulaLabel = describeFormula(formula)) {
  item.effectPrograms = [program("item", item, label, "on-hit", [{
    id: `item:${item.id}:on-hit`, event: "on-hit", priority: 30, conditions: [{ type: "hit", value: true }],
    operations: [damage(`${item.name} - ${label}`, damageType, formula, { formulaLabel })],
  }])];
}

/** Sheen and its upgrades share one charge and one cooldown, so owning two never doubles the hit. */
const spellblade = (damageType: DamageType, extra = ""): ItemModule => (item, source) => {
  item.effectPrograms = [program("item", item, "Spellblade", "stacking-proc", stackThenProc({
    id: `item:${item.id}:spellblade`,
    key: "spellblade",
    label: "Spellblade",
    required: 1,
    duration: wikiDurations.spellblade.seconds,
    scope: "participant",
    buildOn: [{ event: "cast" }],
    releaseOn: [{ event: "on-hit", order: 15 }],
    operations: [damage(`${item.name} - Spellblade`, damageType, source.formula("SpellbladeDamage"))],
    cooldown: { key: "spellblade-cooldown", seconds: source.value("SpellbladeCooldown") },
  }))];
  item.coverageNote = `Casting an ability empowers the next on-hit attack, with its cooldown.${extra}`;
};

export const itemModules: ReadonlyMap<number, ItemModule> = new Map<number, ItemModule>([
  [3057, spellblade("physical")],
  [3078, spellblade("physical", " Quicken only grants movement speed.")],
  [3100, spellblade("magic", " The attack speed while empowered does not change a manually timed combo.")],
  [6662, spellblade("physical", " The frost field only slows.")],
  [3115, (item, source) => {
    itemOnHit(item, "Icathian Bite", "magic", source.formula("TotalOnHitDamage"));
    item.coverageNote = "Every on-hit attack deals its bonus magic damage.";
  }],
  [3089, (item, source) => {
    const value = source.value("APAmp");
    item.staticModifiers = [{ stat: "abilityPower", mode: "total-percent", value }];
    item.coverageNote = `Total ability power is increased by ${percent(value)}, including ability power gained during the fight.`;
  }],
  [3153, (item, source) => {
    const melee = source.value("MeleeValue");
    const ranged = source.value("RangedValue");
    itemOnHit(item, "Mist's Edge", "physical", {
      type: "product",
      nodes: [{ type: "target-stat", key: "currentHealth" }, { type: "conditional", condition: "ranged", whenTrue: literal(ranged), whenFalse: literal(melee) }],
    }, `${percent(melee)} (melee) or ${percent(ranged)} (ranged) target current health`);
    item.coverageNote = "Every on-hit attack deals bonus damage from the target's health before that attack. Clawing Shadows only slows, and life steal is outside the damage result.";
  }],
  [8020, (item, source) => {
    const amplifier = source.value("DamageAmp");
    const inRange = "item:8020:within-700";
    item.inputs = [{ id: inRange, type: "boolean", label: "Unmake Aura", description: "Opponent Within 700 Range", defaultValue: false }];
    item.effectPrograms = [program("item", item, "Unmake", "conditional-amplifier", [{
      id: "item:8020:unmake:start", event: "scenario-start", priority: 30,
      conditions: [{ type: "parameter", key: inRange, operator: "eq", value: true }],
      operations: [{ type: "damage-amplifier", key: "unmake", damageType: "magic", formula: literal(amplifier), label: "Unmake" }],
    }])];
    item.coverageNote = `Unmake applies ${percent(amplifier)} increased incoming magic damage when the Within 700 Range condition is enabled.`;
  }],
]);

export const runeModules: ReadonlyMap<number, RuneModule> = new Map<number, RuneModule>([
  [5011, (rune, source) => { rune.staticModifiers = [{ stat: "health", mode: "flat", values: [source.value("StatGain")] }]; }],
  [5001, (rune, source) => { rune.staticModifiers = [{ stat: "health", mode: "level-linear", values: [source.value("StatGainMin"), source.value("StatGainMax")] }]; }],
  [5008, (rune, source) => { rune.staticModifiers = [{ stat: "attackDamage", mode: "adaptive", values: [source.value("StatGain1"), source.value("StatGain2")] }]; }],
  [8005, (rune, source) => {
    const active = "press-the-attack-active";
    const combat = literal(source.value("OutOfCombatTimer"));
    const amplifier = source.value("AmpPotencyMaxSelf");
    const keepActive: EffectOperation = { type: "set-state", key: active, scope: "participant", value: literal(1), duration: combat, label: "Press the Attack Active" };
    rune.effectPrograms = [program("rune", rune, "", "stacking-proc", [
      ...stackThenProc({
        id: "rune:8005", key: "press-the-attack", label: "Press the Attack",
        required: source.value("HitsRequired"), duration: source.value("TimeBetweenHits"),
        buildOn: [{ event: "on-hit", order: 30 }],
        operations: [damage("Press the Attack - Third Hit", "adaptive", byLevel(source.value("MinDamage"), source.value("MaxDamage"))), keepActive],
        cooldown: { key: "press-the-attack-cooldown", seconds: source.value("Cooldown") },
      }),
      // Applied after damage, because the attack that triggers the rune is not amplified itself.
      {
        id: "rune:8005:amplify", event: "after-damage", priority: 20,
        conditions: [{ type: "hit", value: true }, { type: "state-active", key: active, scope: "participant" }],
        operations: [{ type: "damage-amplifier", key: "press-the-attack", formula: literal(amplifier), duration: combat, label: "Press the Attack Amplifier" }, keepActive],
      },
    ])];
    rune.coverageNote = `Three on-hit attacks deal adaptive damage, then later damage is amplified by ${percent(amplifier)} until combat ends.`;
  }],
  [8010, (rune, source) => {
    rune.effectPrograms = [program("rune", rune, "", "timed-stat-modifier", [
      {
        id: "rune:8010:stats", event: "scenario-start", priority: 20, conditions: [],
        operations: [{
          type: "stat-modifier", key: "conqueror-adaptive", stat: "adaptiveForce", mode: "flat",
          formula: { type: "product", nodes: [state("conqueror"), byLevel(source.value("MinAdaptivePerStack"), source.value("MaxAdaptivePerStack"))] },
          activeWhileState: "conqueror", label: "Conqueror Adaptive Force",
        }],
      },
      {
        id: "rune:8010:stacks", event: "action-complete", priority: 20, conditions: [{ type: "hit", value: true }],
        operations: [{
          type: "increment-state", key: "conqueror", scope: "participant", amount: { type: "event", key: "conquerorStacks", fallback: 2 },
          maximum: literal(source.value("MaxStacks")), duration: literal(source.value("BuffDuration")), label: "Conqueror Stacks",
        }],
      },
    ])];
    rune.coverageNote = "Melee and ranged stacks, their expiry and cap, and adaptive AD or AP are modeled. Full-stack healing is outside the current healing scope.";
  }],
  [8014, (rune, source) => {
    const active = "coup-de-grace-active";
    const amplifier = source.value("BonusPercentDamage");
    const threshold = source.value("EnemyHealthPercentageThreshold");
    // Checked around every action, so only damage dealt after the target drops below the threshold is amplified.
    rune.effectPrograms = [program("rune", rune, "", "conditional-amplifier", (["scenario-start", "before-damage", "after-damage"] as const).map((event) => ({
      id: `rune:8014:${event}`, event, priority: 30,
      conditions: [{ type: "target-health", operator: "lt", value: threshold }, { type: "state-inactive", key: active, scope: "participant" }],
      operations: [
        { type: "damage-amplifier", key: "coup-de-grace", formula: literal(amplifier), label: "Coup de Grace" },
        { type: "set-state", key: active, scope: "participant", value: literal(1), label: "Coup de Grace Active" },
      ],
    })))];
    rune.coverageNote = `Damage dealt after the target drops below ${percent(threshold)} health is amplified by ${percent(amplifier)}.`;
  }],
  [8112, (rune, source) => {
    rune.effectPrograms = [program("rune", rune, "", "stacking-proc", stackThenProc({
      id: "rune:8112", key: "electrocute", label: "Electrocute",
      // The game data has no named value for the three hits, so the description is the reviewed source.
      required: 3, duration: source.value("WindowDuration"), timer: "fixed",
      buildOn: [{ event: "basic-attack-hit", order: 30 }, { event: "ability-hit", order: 30 }, { event: "crowd-control-hit", order: 30 }],
      operations: [damage("Electrocute", "adaptive", source.formula("TotalDamage"), {
        adaptive: { attackDamage: source.value("BonusADRatio"), abilityPower: source.value("APRatio"), tie: "magic" },
      })],
      cooldown: { key: "electrocute-cooldown", seconds: source.value("Cooldown") },
    }))];
    rune.coverageNote = "Three separate attacks or abilities that damage the target or put crowd control on it deal adaptive damage within the window, with its cooldown.";
  }],
  [8237, (rune, source) => {
    const formula = byLevel(source.value("Damage"), source.value("DamageMax"));
    const delay = source.value("DotDuration");
    rune.effectPrograms = [program("rune", rune, "", "scheduled-damage", [{
      id: "rune:8237:trigger", event: "ability-hit", priority: 40,
      conditions: [{ type: "hit", value: true }, { type: "state-inactive", key: "scorch-lockout", scope: "participant" }],
      operations: [
        { type: "schedule-damage", label: "Scorch", damageType: "magic", formula, delay: literal(delay), formulaLabel: `${describeFormula(formula)} after ${delay} second${delay === 1 ? "" : "s"}` },
        { type: "set-state", key: "scorch-lockout", scope: "participant", value: literal(1), duration: literal(source.value("BurnlockoutDuration")), label: "Scorch Cooldown" },
      ],
    }])];
    rune.coverageNote = "The first ability hit schedules its delayed magic damage, with its cooldown.";
  }],
]);
