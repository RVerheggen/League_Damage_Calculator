import {
  afterCast, aside, at, between, bonus, burn, byRank, critMultiplier, critShare, custom, enter, entered, everyHits, finisher, gain, guard, inWords, literal, multiplier, pets, product, replaceAttack, stat, state, sum,
  type PassiveContext, type PassiveFragment,
} from "./passive-effects.ts";
import { trophies } from "./wiki-values.ts";
import type { EffectCondition } from "../src/domain/model.ts";
import type { FormulaNode } from "../src/domain/formula.ts";

const attackDamage = stat("totalAttackDamage");
const floor = (node: FormulaNode): FormulaNode => ({ type: "floor", node });
const per = (context: PassiveContext, name: string) => literal(1 / context.number(name));
const chosen = (key: string, fallback: number): FormulaNode => ({ type: "input", key, fallback });
const bonusMoveSpeed = enter("Bonus move speed", "Move speed above the champion's base value.", { id: "BonusMoveSpeed", max: 1000, step: 5 });
/** Doubled critical strike chance with weaker critical strikes, where chance above 100% becomes attack damage. */
const intent = (attackDamageName: string): PassiveFragment[] => [
  gain("attackDamage", (context) => product({ type: "max", nodes: [literal(0), sum(product(stat("totalCritChance"), sum(literal(1), context.value("CritChanceMultiplier"))), literal(-1))] }, literal(context.number(attackDamageName))), { fromBase: true }),
  gain("critChance", (context) => literal(context.number("CritChanceMultiplier")), { mode: "percent" }),
  gain("critDamage", (context) => literal(context.number("CritDamageMod") - 1), { mode: "percent" }),
];
/** A value that has another name in older patches. */
const renamed = (context: PassiveContext, name: string, earlier: string) => {
  try { return context.value(name); } catch { return context.value(earlier); }
};
const targetMaxHealth: FormulaNode = { type: "target-stat", key: "maxHealth" };
/** The slug that `gain` and friends use is not needed here: these states belong to one passive only. */
const reaches = (key: string, value: number) => ({ type: "state-value" as const, key, operator: "gte" as const, value });
const active = (key: string) => ({ type: "state-active" as const, key });
const inactive = (key: string) => ({ type: "state-inactive" as const, key });

/**
 * Every passive whose effect can change the damage of a combo. The names on the right come from the
 * patch files, so new numbers need no edit here. A passive is listed below in \`passivesWithoutDamage\`
 * when nothing in its text can change a result.
 */
export const passiveCatalog: Record<string, PassiveFragment[]> = {
  2: [gain("attackSpeed", (context) => product(context.value("MaxAttackSpeed"), { type: "min", nodes: [literal(1), stat("missingHealthShare", 1 / (1 - context.number("MaxStatsThreshold")))] }))],
  3: [replaceAttack((context) => [{ damageType: "magic", formula: sum(context.value("TotalDamage"), product(attackDamage, sum(critMultiplier, literal(-1)))) }], { cooldown: "PassiveCooldown", refund: { on: ["ability"], by: "ChargeRatePerHit" } })],
  5: [everyHits("TotalDamage", { need: /Every (third) Attack/i, on: ["attack", "W"] })],
  6: [bonus("ADDamage + PercentHPRatio%max", { type: "physical", on: ["attack", "W"], cooldown: "PerLegCD", again: "Another leg is ready" })],
  8: [
    gain("maxHealth", (context) => product(stat("totalAbilityPower"), context.value("APRatioBonusHP")), { fromBase: true }),
    gain("abilityPower", (context) => product(stat("bonusMaxHealth"), per(context, "HPforAP")), { fromBase: true }),
  ],
  10: [
    bonus("PassiveWaveDamage", { label: "Fire Wave", early: true, when: (context) => [{ type: "state-value", key: "gain-attackspeed", operator: "gte", value: context.number("EnrageMaxStacks") }, { type: "level", operator: "gte", value: context.number("LevelForPassiveRank2") }, { type: "level", operator: "lt", value: context.number("LevelForPassiveRank3") }] }),
    bonus("PassiveWaveDamage", { label: "Transcendent Fire Wave", critical: true, when: (context) => [{ type: "level", operator: "gte", value: context.number("LevelForPassiveRank3") }] }),
    gain("attackSpeed", "EnrageTotalASPerStack", { on: ["attack"], stacks: "EnrageMaxStacks", within: "EnrageDuration" }),
  ],
  11: [everyHits("TotalDamage", { label: "Second Strike", need: "AttackCount", within: "StackDuration", critical: true, onHitAgain: true })],
  13: [gain("mana", (context) => product(context.value("PassiveManaCalcTooltip")), { mode: "percent" })],
  17: [gain("attackSpeed", "BonusAttackSpeed", { within: "AttackSpeedDuration", setting: { label: "Leaves stealth", description: "Starts the combo out of Guerrilla Warfare." } })],
  19: [bonus("OnHitDamage", { on: ["onHit"] })],
  20: [
    custom((context) => ({
      summary: `${context.name} Attack Speed: bonus attack speed after dealing damage`, template: "timed-stat-modifier",
      triggers: at(context, "boil", ["attack", "ability"], 12, [
        { type: "stat-modifier", key: "boil", stat: "attackSpeed", mode: "percent", formula: context.value("ASIncrease"), duration: context.time("BloodBoilBaseDuration"), label: `${context.name} Attack Speed` },
        { type: "set-state", key: "boil-cooldown", value: literal(1), duration: context.time(/once every (\d+) seconds/), label: `${context.name} Cooldown` },
      ], [{ type: "state-inactive", key: "boil-cooldown" }]),
    })),
    aside("The extra damage only hits other enemies nearby."),
  ],
  21: [bonus("TotalDamage", { cooldown: "once", again: "Attacked another target first" })],
  22: [replaceAttack((context) => [{ damageType: "physical", formula: product(attackDamage, context.value("DamageBonus")) }])],
  23: [enter("Fury", "Fury at the start of the combo.", { max: 100, step: 5 }), gain("critChance", (context) => product(context.value("PassiveCritConversionTooltip"), context.collected))],
  24: [gain("attackSpeed", "AttackSpeedPerStack", { on: ["attack"], stacks: "MaxStacks", within: "BuffDuration" })],
  29: [burn("DamagePerSecond", { on: ["onHit"], over: "Duration", every: 1, perSecond: true, stacks: "MaxStacks" })],
  32: [multiplier("DamageAmp", { label: "Curse", on: ["attack", "R"], within: "DebuffDuration", damage: "magic", as: "true" })],
  33: [gain("attackDamage", "TotalDamage")],
  35: [bonus("BasicAttackDamage", { option: "From behind", critical: true }), bonus("ShivDamage", { label: "Two-Shiv Poison", option: "From behind", on: ["E"], when: (context) => [{ type: "target-health", operator: "gte", value: context.number(/below (\d+)% Health/) / 100 }] }), bonus("ShivDamageExecute", { label: "Two-Shiv Poison Low Health", option: "From behind", on: ["E"], below: /below (\d+)% Health/ })],
  37: [
    byRank("Q", 5, custom((context) => {
      const need = { type: "state-value" as const, key: "power-chord", operator: "gte" as const, value: context.number("PowerChordPassiveCountMax") };
      const [chord, hymn] = [context.value("PowerChordDamage"), context.value("spell.SonaQ:TotalStaccatoDamage")];
      const used = { type: "consume-state" as const, key: "power-chord", label: "Power Chord Used" };
      return {
        summary: "Power Chord: more damage on the attack after three basic abilities, and more again when Hymn of Valor was last", template: "stacking-proc",
        triggers: [
          ...at(context, "chord-build", ["cast:Q", "cast:W", "cast:E"], 10, [{ type: "increment-state", key: "power-chord", amount: literal(1), maximum: literal(need.value), label: "Power Chord Stacks" }]),
          ...at(context, "chord-hymn", ["cast:Q"], 11, [{ type: "set-state", key: "hymn", value: literal(1), label: "Hymn of Valor Active" }]),
          ...at(context, "chord-other", ["cast:W", "cast:E"], 11, [{ type: "consume-state", key: "hymn", label: "Another Song" }], [{ type: "state-active", key: "hymn" }]),
          ...at(context, "chord-staccato", ["attack"], 20, [context.hit("Power Chord - Staccato", "magic", hymn), used], [need, { type: "state-active", key: "hymn" }]),
          ...at(context, "chord-plain", ["attack"], 21, [context.hit("Power Chord", "magic", chord), used], [need]),
        ],
      };
    })),
  ],
  38: [multiplier("DamageReductionPercent", { applies: "taken", reduces: true, damage: "magic" })],
  39: [
    gain("attackSpeed", "SingleStackAS", { on: ["ability"], stacks: "MaxStacks", within: "BuffDuration" }),
    bonus("OnHitBonus", { on: ["onHit"], when: (context) => [{ type: "state-value", key: "gain-attackspeed", operator: "gte", value: context.number("MaxStacks") }] }),
    custom((context) => ({ summary: `${context.name} Refresh: attacks keep the stacks active`, template: "timed-stat-modifier", triggers: at(context, "refresh", ["attack"], 13, [{ type: "increment-state", key: "gain-attackspeed", amount: literal(0), duration: context.time("BuffDuration"), label: `${context.name} Stacks` }], [{ type: "state-active", key: "gain-attackspeed" }]) })),
  ],
  40: [bonusMoveSpeed, bonus("BonusDamage", { on: ["onHit", "W"] })],
  41: [burn("TotalDamage", { over: "DoTDuration", cooldown: "Cooldown", again: "Powder keg destroyed since" })],
  42: [bonus("BasicAttackTOOLTIP", { critical: true })],
  44: [afterCast("TotalDamage", { gives: /next (\d) Attacks/, within: "Duration", attackSpeed: /gain (\d+)% Attack Speed/ }), aside("The shorter ability cooldowns only change how soon a cast is possible.")],
  45: [enter("Phenomenal Evil", "Stacks collected during the game."), gain("abilityPower", (context) => product(context.value("APPerStack"), context.collected))],
  50: [enter("Soul Fragments", "Fragments collected during the game."), gain("maxHealth", (context) => product(context.value("HealthIncrement"), context.collected))],
  51: [
    everyHits("HeadShotBonusDamage", { label: "Headshot", need: "AttacksPerHeadshot", when: [{ type: "parameter", key: "passiveNettedTarget", operator: "neq", value: true }, { type: "parameter", key: "passiveTrappedTarget", operator: "neq", value: true }] }),
    bonus("HeadShotBonusDamage", { label: "Net Headshot", option: "Netted target" }),
    byRank("W", 5, bonus("HeadShotBonusDamage + spell.CaitlynW:HeadshotBonusDamage", { label: "Trap Headshot", option: "Trapped target" })),
  ],
  53: [guard("ShieldAmount", { belowOwnHealth: "HealthThreshold", lasts: "ShieldDuration", cooldown: "Cooldown" })],
  54: [guard("TotalShield", { setting: { label: "Granite Shield ready", description: "Has not taken damage recently.", startsOn: true } })],
  55: [bonus("TotalDamage", { label: "Dagger", option: "Picks up a dagger", on: ["attack", "E"], onHitAgain: true })],
  56: [replaceAttack((context) => [{ damageType: "physical", formula: between(context.value("TotalDamageNoCrit"), product(context.value("TotalDamageCrit"), stat("totalCritDamage")), critShare, "critical strike") }], { cooldown: "Cooldown", refund: { on: ["attack"], by: "AAChampMonsterCDR" } })],
  59: [bonus("TooltipCurrentHealthDamage%current", { cooldown: "TooltipCooldown", again: "Attacked another target first" })],
  60: [byRank("R", 4, bonus("spell.EliseR:PassiveTotalDamage", { option: "Spider form" }))],
  61: [custom((context) => {
    const formula = sum(context.value("TotalDamage"), product(context.value("StackDamage"), state("windup")));
    return { summary: `${context.name}: bonus magic damage that grows with each attack on the same target`, template: "on-hit", triggers: at(context, "windup", ["attack"], 20, [
      context.hit(context.name, "magic", formula),
      { type: "increment-state", key: "windup", amount: literal(1), maximum: literal(context.number("StackCount")), duration: context.time("StackDuration"), label: `${context.name} Stacks` },
    ]) };
  })],
  62: [enter("Stone Skin stacks", "Stacks from hitting champions.", { max: 5 }), gain("armor", (context) => product(context.value("BonusArmor"), sum(literal(1), product(context.value("StackMultiplier"), context.collected))))],
  63: [
    burn("PercentHealthDamage%max", { on: ["ability"], label: "Ablaze", over: /over (\d) seconds/, stacks: /up to (\d) times/ }),
    everyHits("ExplosionDamage%max", { on: ["ability"], label: "Explosion", need: /reaches (\d) stacks/, within: /over (\d) seconds/, after: /after (\d) seconds/ }),
  ],
  64: [afterCast(null, { gives: /for (two) Attacks/i, attackSpeed: "PassiveAS" })],
  68: [bonus("TotalBaseDamage + OverheatPercBonusDamage%max", { option: "Overheated" }), gain("attackSpeed", "OverheatAS", { on: ["attack"], option: "Overheated", within: "OverheatDuration" })],
  72: [burn("PercentHealthDamage%max", { on: ["attack", "Q", "R"], over: "Duration", every: "TickFrequency", from: "StacksToTriggerPassive" })],
  77: [afterCast(null, { gives: /next (two) Attacks/i, within: "AttackSpeedDuration", attackSpeed: "AttackSpeed" })],
  78: [bonus("TotalDamage", { label: "Buckler", cooldown: "ActualCooldown" }), guard("ShieldValue", { lasts: "ShieldDuration", setting: { label: "Picked up the buckler", description: "Starts with the shield from Iron Ambassador." } })],
  80: [
    enter("Mortal Will", "Stacks at the start of the combo.", { max: 5, id: "MortalWill" }),
    custom((context) => {
      const full = context.number("ActionsToEmpower");
      const basic = ["cast:Q", "cast:W", "cast:E"] as const;
      const stack = { type: "increment-state" as const, key: "mortal-will", amount: literal(1), maximum: literal(full), label: "Mortal Will Stacks" };
      const strikes = context.number("spell.PantheonW:EmpoweredNumHits");
      return { summary: "Mortal Will: every five attacks or abilities empower the next basic ability. Comet Spear deals more damage, and Shield Vault makes the next attack strike three times", template: "stacking-proc", triggers: [
        { id: `${context.key}:mortal-start`, event: "scenario-start", priority: 10, conditions: [], operations: [{ type: "set-state", key: "mortal-will", value: entered(context, "MortalWill"), label: "Mortal Will Stacks" }] },
        ...at(context, "mortal-arm-w", ["cast:W"], 5, [{ type: "set-state", key: "three-strikes", value: literal(1), duration: context.time("spell.PantheonW:BuffDuration"), label: "Empowered Attack Active" }], [reaches("mortal-will", full)]),
        ...at(context, "mortal-empower", [...basic], 6, [{ type: "consume-state", key: "mortal-will", label: "Mortal Will Used" }, { type: "set-state", key: "empowered", value: literal(1), label: "Empowered Ability Active" }], [reaches("mortal-will", full)]),
        ...at(context, "mortal-cast", ["cast"], 9, [stack], [inactive("empowered")]),
        ...at(context, "mortal-attack", ["onHit"], 9, [stack], [{ type: "action-kind", value: "attack" }]),
        ...at(context, "mortal-spear", ["Q"], 20, [context.hit("Empowered Comet Spear", "physical", context.value("spell.PantheonQ:EmpoweredDamageCalc"))], [active("empowered")]),
        ...at(context, "mortal-strikes", ["attack"], 20, [
          { type: "replace-attack", label: "Empowered Shield Vault", formulaLabel: `${strikes} strikes`, parts: [{ damageType: "physical", formula: context.value("spell.PantheonW:EmpoweredDamageMultCalcModified"), critical: "attack" }] },
          ...Array.from({ length: strikes - 1 }, () => ({ type: "repeat-on-hit" as const, label: "Empowered Shield Vault On-Hit" })),
          { type: "consume-state", key: "three-strikes", label: "Empowered Attack Used" },
        ], [active("three-strikes")]),
        { id: `${context.key}:mortal-end`, event: "action-complete", priority: 10, conditions: [active("empowered")], operations: [{ type: "consume-state", key: "empowered", label: "Empowered Ability Used" }] },
      ] };
    }),
    aside("The empowered Aegis Assault only gives Pantheon armor, magic resist and move speed."),
  ],
  81: [gain("attackSpeed", "AttackSpeedPerStack", { on: ["ability"], stacks: "MaxStacks", within: "StackDuration" })],
  82: [bonus("BonusAPAuto"), burn("AuraDamagePerStack + PercentHealthForAura%max", { label: "Darkness Rise", on: ["attack", "Q", "E"], over: "CombatTrackingDuration", perSecond: true, from: "MaximumStacks", type: "magic" })],
  83: [pets("YorickPassiveGhoulDamage", { label: "Mist Walkers", description: "Mist Walkers next to the target.", max: "YorickPassiveGhoulMax", type: "physical", speed: (context) => product(context.value("pet.yorickghoulmelee:AttackSpeed"), sum(literal(1), context.value("BonusAttackSpeed"))) })],
  84: [bonus("Damage", { option: "Crossed the ring" })],
  90: [multiplier("DRPercent", { applies: "taken", reduces: true, fades: "LingerDuration", setting: { label: "Void Shift ready", description: "Has not taken damage recently.", startsOn: true, defensive: true } })],
  91: [everyHits("BleedDamage", { on: ["ability"], releaseOn: ["attack"], need: /max (\d) stacks/, within: "StackDuration", over: "BleedDuration" })],
  92: [afterCast("TotalDamage", { max: "Charges", within: /charge for (\d) seconds/, critical: true })],
  99: [custom((context) => {
    const damage = context.hit(context.name, "magic", context.value("TotalDamage"));
    const marked = { type: "state-active" as const, key: "mark" };
    return { summary: `${context.name}: ${"formulaLabel" in damage ? damage.formulaLabel : ""}`, template: "mark-and-consume", triggers: [
      ...at(context, "ultimate", ["R"], 8, [damage], [marked]),
      ...at(context, "mark", ["ability"], 10, [{ type: "set-state", key: "mark", value: literal(1), duration: context.time("DebuffDuration"), label: `${context.name} Active` }]),
      ...at(context, "attack", ["attack"], 20, [damage, { type: "consume-state", key: "mark", label: `${context.name} Used` }], [marked]),
    ] };
  })],
  102: [enter("Scalemail", "Stacks collected during the game."), gain("armor", (context) => product(context.value("BonusArmor"), context.collected)), gain("magicResist", (context) => product(context.value("BonusMagicResist"), context.collected))],
  104: [inWords("bullets that hit, where each extra bullet deals a third, and critical strikes fire more bullets", replaceAttack((context) => {
    const bullets = chosen("passiveBulletsThatHit", context.number(/fires (\d) bullets/));
    const extra = context.number(/strikes fire (\d) bullets/) / context.number(/fires (\d) bullets/);
    const total = (count: FormulaNode) => sum(context.value("SingleBulletDamage"), product(context.value("MultiBulletDamage"), sum(count, literal(-1))));
    return [{ damageType: "physical", formula: between(total(bullets), product(total(product(bullets, literal(extra))), context.value("^CritDamageMult")), critShare, "critical strike") }];
  }, { parameters: (context) => [{ id: "passiveBulletsThatHit", type: "number", label: "Bullets that hit", min: 1, max: context.number(/fires (\d) bullets/), step: 1, defaultValue: context.number(/fires (\d) bullets/) }] }))],
  105: [custom((context) => ({
    summary: `${context.name}: every hit taken is reduced by a fixed amount, up to half of that hit`, template: "conditional-amplifier",
    triggers: [{ id: `${context.key}:reduction`, event: "scenario-start", priority: 10, conditions: [], operations: [{ type: "flat-reduction", label: context.name, formula: context.value("DamageReductionCalc"), maximumShare: context.number("DamageReductionMax") }] }],
  }))],
  106: [
    bonus("ChainLightningDamage", { on: ["onHit"], early: true, when: (context) => [{ type: "state-value", key: "gain-attackspeed", operator: "gte", value: context.number(/up to (\d) times/) }] }),
    gain("attackSpeed", "AttackSpeedCalc", { on: ["attack", "ability"], stacks: /up to (\d) times/, within: "BuffDuration" }),
  ],
  107: [
    enter("Trophies", "Different champions taken down, plus one for the head of Kha'Zix.", { max: trophies.maximum }),
    gain("attackDamage", (context) => product(stat("bonusAttackDamage"), literal(trophies.shareForOne), context.collected, context.collected), { fromBase: true }), aside("Empowered abilities at full Ferocity are chosen on the ability itself."),
  ],
  110: ([["Champion takedown", "ChampionAS", "ChampionAD", "ChampionAP"], ["Minion kill", "MinionAS", "MinionAD", "MinionAP"]] as const).flatMap(([label, speed, damage, power]) => {
    const setting = { label, description: `Starts the combo after a ${label.toLowerCase()}.` };
    return [gain("attackDamage", damage, { setting, within: "ASDuration" }), gain("abilityPower", power, { setting, within: "ASDuration" }), gain("attackSpeed", speed, { setting, within: "ASDuration" })];
  }),
  111: [bonus("BonusDamage", { type: "physical", cooldown: "PerTargetCD" })],
  113: [
    ...([["armor", "TotalArmorTooltip"], ["magicResist", "TotalMRTooltip"]] as const).map(([key, value]) => gain(key, value, { fades: "FrostArmorDuration", setting: { label: "Frost Armor ready", description: "Has not taken damage recently.", startsOn: true } })),
    bonus("PercentHPDamage%max", { label: "Icebreaker", option: "Stunned target" }),
  ],
  114: [bonus("PassiveDamageTotal%max", { label: "Vital", option: "Hits a vital", on: ["attack", "ability"] })],
  115: [bonus("TotalDamage", { cooldown: "Cooldown", refund: { on: ["cast"], by: "SpellCDR" } })],
  117: [bonus("CombinedDamage")],
  120: [bonusMoveSpeed, gain("attackDamage", "BonusAD")],
  121: [bonus("TotalDamage", { option: "Unseen by the target" })],
  122: [
    burn("BleedDamagePerStack", { label: "Hemorrhage", on: ["attack", "ability"], over: "BleedDuration", every: "SecondsPerTick", stacks: "MaxStacks", when: [{ type: "parameter", key: "handle", operator: "neq", value: true }] }),
    custom((context) => {
      const full = context.number("MaxStacks");
      const duration = context.time("BleedDuration");
      return { summary: "Noxian Might: bonus attack damage at full stacks, and every hit then applies all stacks", template: "timed-stat-modifier", triggers: [
        ...at(context, "might-stacks", ["attack", "ability"], 16.4, [{ type: "set-state", key: "burn-hemorrhage", value: literal(full), duration, label: "Hemorrhage Stacks" }], [{ type: "state-active", key: "might" }]),
        ...at(context, "might", ["attack", "ability"], 16.6, [
          { type: "set-state", key: "might", value: literal(1), duration, label: "Noxian Might Active" },
          { type: "stat-modifier", key: "might", stat: "attackDamage", mode: "flat", formula: context.value("NoxianMightBonusAD"), duration, label: "Noxian Might" },
        ], [{ type: "state-value", key: "burn-hemorrhage", operator: "gte", value: full }]),
      ] };
    }),
  ],
  133: [bonus("BonusDamage", { option: "Marked by Valor", on: ["onHit"] })],
  134: [gain("abilityPower", "CapstoneAPPerc", { mode: "percent", setting: { label: "All Splinters collected", description: "Has every Splinter of Wrath." } }), aside("Upgraded abilities are described on the ability itself.")],
  136: [enter("Stardust", "Stardust collected during the game."), bonus((context) => product(context.value("QPassiveScaling%max"), chosen("hits", 1)), { type: "magic", on: ["Q"], label: "Stardust" }), finisher((context) => product(context.value("spell.AurelionSolE:CurrentExecutionThreshold"), literal(0.01), targetMaxHealth), { label: "Singularity", on: ["E"], option: "Reaches the center" })],
  141: [multiplier("KaynAssBonusDamage", { label: "Shadow Assassin", within: "PAmpDurationAss", as: "magic", oncePerCombo: true, setting: { label: "Shadow Assassin", description: "Has taken the assassin form." } })],
  142: [afterCast("PassiveDamage")],
  143: [pets("PlantDamage", { label: "Plants", description: "Plants in range of the target.", max: 8, type: "magic", speed: (context) => context.value("pet.zyrathornplant:AttackSpeed") })],
  145: [custom((context) => {
    const full = context.number("PMaxStacks");
    const bonusDamage = sum(context.value("PBaseDamage"), product(context.value("PCurrentPerStackDamage"), state("plasma")));
    const stack = () => ({ type: "increment-state" as const, key: "plasma", amount: literal(1), maximum: literal(full), duration: context.time("PDuration"), label: "Plasma Stacks" });
    // Void Seeker applies its stacks one after the other, so each one deals damage and can burst.
    const apply = (id: string, on: "onHit" | "W", from: number, extra: EffectCondition[] = []) => [
      ...at(context, `${id}-plasma`, [on], from, [context.hit("Plasma", "magic", bonusDamage)], extra),
      ...at(context, `${id}-rupture`, [on], from + 0.1, [context.hit("Plasma Rupture", "magic", context.value("PExecutePercentage%missing")), { type: "consume-state", key: "plasma", label: "Plasma Used" }, { type: "set-state", key: "ruptured", value: literal(1), label: "Plasma Ruptured" }], [reaches("plasma", full), ...extra]),
      ...at(context, `${id}-stack`, [on], from + 0.2, [stack()], [inactive("ruptured"), ...extra]),
      ...at(context, `${id}-reset`, [on], from + 0.3, [{ type: "consume-state", key: "ruptured", label: "Plasma Reset" }], [active("ruptured"), ...extra]),
    ];
    const [normal, evolved] = [context.number("spell.KaisaW:Effect4Amount"), context.number("spell.KaisaW:Effect5Amount")];
    return { summary: "Plasma: bonus magic damage that grows with stacks, and missing health damage when a full stack is used", template: "stacking-proc", triggers: [
      ...apply("attack", "onHit", 20),
      ...Array.from({ length: evolved }, (_, index) => apply(`seeker-${index + 1}`, "W", 20 + index, index < normal ? [] : [{ type: "parameter", key: "passiveEvolved", operator: "eq", value: true }])).flat(),
    ], parameters: [{ on: ["W"], definition: { id: "passiveEvolved", type: "boolean", label: "Evolved", defaultValue: false } }] };
  })],
  147: [
    afterCast("AutoDamage", { label: "Notes", max: "MaxNotes", within: "NoteDuration", allAtOnce: true }),
    bonus((context) => product(context.value("AutoDamage"), context.value("AllyNoteDamagePercent")), { label: "Ally Notes", type: "magic", times: { label: "Notes from allies", max: 16 } }),
    enter("Echo", "Echo stacks at the start of the combo. Two of them repeat the next basic ability.", { max: 2, id: "Echo" }),
    custom((context) => {
      const need = context.number(/Every (third) basic/i) - 1;
      return { summary: "Echo: every third basic ability is cast twice", template: "stacking-proc", triggers: [
        { id: `${context.key}:echo-start`, event: "scenario-start", priority: 10, conditions: [], operations: [{ type: "set-state", key: "echo", value: entered(context, "Echo"), label: "Echo Stacks" }] },
        ...at(context, "echo", ["cast:Q", "cast:W", "cast:E"], 8, [{ type: "repeat-cast", label: "Echo" }, { type: "consume-state", key: "echo", label: "Echo Used" }, { type: "set-state", key: "echoing", value: literal(1), label: "Echo Active" }], [reaches("echo", need)]),
        ...at(context, "echo-stack", ["cast:Q", "cast:W", "cast:E"], 9, [{ type: "increment-state", key: "echo", amount: literal(1), maximum: literal(need), label: "Echo Stacks" }], [inactive("echoing")]),
        { id: `${context.key}:echo-end`, event: "action-complete", priority: 10, conditions: [active("echoing")], operations: [{ type: "consume-state", key: "echoing", label: "Echo Finished" }] },
      ] };
    }),
  ],
  150: ((): PassiveFragment[] => {
    const setting = { label: "Mega Gnar", description: "Starts the combo transformed." };
    return [
      gain("maxHealth", "TotalMegaGnarHealth", { setting }), gain("armor", "TotalMegaGnarArmor", { setting }), gain("magicResist", "TotalMegaGnarMR", { setting }), gain("attackDamage", "TotalMegaGnarAD", { setting }),
      custom((context) => ({ summary: `${context.name} Mini Attack Speed: bonus attack speed in small form`, template: "timed-stat-modifier", triggers: [{ id: `${context.key}:mini`, event: "scenario-start", priority: 10, conditions: [{ type: "parameter", key: `${context.key}:MegaGnar`, operator: "neq", value: true }], operations: [{ type: "stat-modifier", key: "mini", stat: "attackSpeed", mode: "percent", formula: context.value("TotalAS"), label: `${context.name} Attack Speed` }] }] })),
    ];
  })(),
  157: [...intent("YasuoCritToAD"), guard("ShieldValue", { setting: { label: "Full Flow", description: "Flow is full, so the first damage meets a shield.", startsOn: true } })],
  161: [everyHits("TotalDamage", { on: ["ability"], need: "MaxStacks", within: "Duration", refreshOn: ["attack"] })],
  200: [
    enter("Lavender", "Stacks collected during the game."), gain("attackSpeed", "TotalAttackSpeedFromStacks"),
    afterCast(null, { gives: "SheenNumberOfAttacks", within: "SheenDuration", attackSpeed: "SheenSpeedPerStack" }),
  ],
  201: [
    bonus("OnHitDamage", { label: "Stunned Target", early: true, when: [{ type: "state-active", key: "stacks-main-cooldown", scope: "participant" }] }),
    everyHits("TotalDamage", { on: ["attack", "Q"], need: "StackCap", within: "StackDuration", cooldown: "StunCD" }),
  ],
  202: [
    gain("attackDamage", "TotalADPercent", { mode: "percent" }),
    gain("critDamage", (context) => literal(-context.number("CritReductionPercent")), { mode: "percent" }),
    replaceAttack((context) => [{ damageType: "physical", formula: sum(product(attackDamage, stat("totalCritDamage")), context.value("FourthShotExecutePercent%missing")) }], { label: "Final Shot", every: "MaxAmmo" }),
  ],
  203: [enter("Marks", "Marks of the Kindred."), bonus((context) => product(context.value("WMarkBonus%current"), chosen("hits", 1)), { type: "magic", on: ["W"], label: "Wolf's Frenzy" })],
  221: [
    byRank("Q", 5, replaceAttack((context) => [{ damageType: "magic", formula: context.value("spell.ZeriQ:MinDamage") }], { label: "Uncharged", when: [{ type: "parameter", key: "passiveFullyCharged", operator: "neq", value: true }] })),
    byRank("Q", 5, replaceAttack((context) => [{ damageType: "magic", formula: context.value("spell.ZeriQ:PassiveMaxDamage + spell.ZeriQ:PassiveMaxChargePercentHealth%max") }], { label: "Fully Charged", option: "Fully charged" })),
    finisher((context) => context.value("spell.ZeriQ:PassiveExecuteThreshold"), { label: "Uncharged Kill", when: [{ type: "parameter", key: "passiveFullyCharged", operator: "neq", value: true }] }),
  ],
  222: [enter("Recent takedowns", "Takedowns that still speed up attacks.", { max: 5 }), gain("attackSpeed", (context) => product(context.value("ASBuff"), context.collected), { within: "BuffDuration" })],
  223: [bonus("TotalDamage", { on: ["onHit"] })],
  233: [burn("BleedDamageOverDurationTooltip", { on: ["attack", "ability"], over: "BleedDuration", every: "BleedTickRate", stacks: "MaxBleedStacks", share: "BleedPercentAdd" })],
  235: [
    enter("Mist", "Mist collected during the game."),
    gain("attackDamage", (context) => product(context.value("ADPerStack"), context.collected)),
    gain("critChance", (context) => product(floor(product(context.collected, per(context, "StacksForBonus"))), context.value("BonusCritChance"))),
    gain("critDamage", (context) => literal(context.number("CritDamageMod") - 1), { mode: "percent" }),
    bonus("BonusOnHitDamage", { label: "Relic Cannon", on: ["onHit"] }),
    everyHits("BonusCurentHealthDamage%current", { label: "Mist", on: ["attack", "ability"], need: /Abilities (twice)/i, within: "MarkDuration", cooldown: "DebuffDuration" }),
  ],
  236: [
    afterCast((context) => between(context.value("TotalDamage"), context.value("CritDamage"), critShare, "critical strike"), { label: "Second Shot", type: "physical", within: "PassiveDuration", onHitAgain: true }),
    bonus("PassiveTotalDamage", { label: "Vigilance", option: "Overcharged" }),
  ],
  238: [bonus("{6a1a62e9}%max", { type: "magic", on: ["onHit"], below: "CurrentHealthThreshold", cooldown: "PerUnitCD" })],
  240: ((): PassiveFragment[] => {
    const setting = { label: "Dismounted", description: "Fights on foot, without Skaarl." };
    const resist = (context: PassiveContext): FormulaNode => ({ type: "min", nodes: [product(context.value("DismountedResistBonus"), context.value("^ResistBonusPerEnemy")), context.value("DismountedResistBonusMax")] });
    return [gain("armor", resist, { setting }), gain("magicResist", resist, { setting }), replaceAttack((context) => [{ damageType: "physical", formula: product(attackDamage, context.value("~DismountedAttackPenalty")), critical: true }], { label: "On Foot", setting }), custom((context) => ({
      summary: "Skaarl: his health has to run out first, and damage beyond it is lost. Kled then fights on foot with more armor and magic resist", template: "shield-with-lockout",
      triggers: [
        { id: `${context.key}:mounted`, event: "scenario-start", priority: 10, conditions: [{ type: "parameter", key: `${context.key}:Dismounted`, operator: "neq", value: true }], operations: [{ type: "second-health", label: "Skaarl", formula: sum(context.value("SkaarlHealth"), stat("bonusMaxHealth")) }] },
        { id: `${context.key}:on-foot`, event: "health-bar-lost", priority: 10, conditions: [], operations: (["armor", "magicResist"] as const).map((key) => ({ type: "stat-modifier" as const, key: `on-foot-${key}`, stat: key, mode: "flat" as const, formula: resist(context), label: `On Foot ${key === "armor" ? "Armor" : "Magic Resist"}` })) },
      ],
    }))];
  })(),
  245: [everyHits("ThreeHitDamage", { on: ["attack", "ability"], need: /Every (third) Attack/i, cooldown: "LockoutTime" })],
  246: [bonus("FinalDamage", { on: ["attack", "ability"], cooldown: /has a (\d+) second/, again: "Took a new element since" })],
  266: [bonus("PDamage%max", { cooldown: "PCooldown", refund: { on: ["attack", "ability"], by: "PChargeRate" } })],
  360: [bonus("BonusMeleeDamage", { to: "EmpoweredMeleeDamageTooltip", option: "In melee range", on: ["attack", "ability"] })],
  412: [enter("Souls", "Souls collected during the game."), ...(["abilityPower", "armor"] as const).map((key) => gain(key, (context) => product(context.value("StatValuePerSoul"), context.collected)))],
  420: [byRank("Q", 5, inWords("damage of Tentacle Smash per slam, where slams after the first deal less", bonus((context) => {
    const slams = chosen("passiveTentacleSlams", 0);
    const share = (pattern: RegExp) => context.number(pattern) / 100;
    const [second, more] = [share(/take (\d+)% damage for the second/), share(/and (\d+)% damage for all additional/)];
    const upTo = (from: number, to: number): FormulaNode => ({ type: "clamp", node: sum(slams, literal(-from)), min: 0, max: to });
    return product(context.value("spell.IllaoiQ:TentacleDamageTotal"), sum(upTo(0, 1), product(upTo(1, 1), literal(second)), product(upTo(2, 100), literal(more))));
  }, { label: "Tentacles", type: "physical", on: ["attack", "R"] }))), custom(() => ({ summary: "", template: "on-hit", triggers: [], parameters: [{ on: ["AA", "R"], definition: { id: "passiveTentacleSlams", type: "number", label: "Tentacle slams", min: 0, max: 10, step: 1, defaultValue: 0 } }] }))],
  432: [enter("Chimes", "Chimes collected during the game."), bonus((context) => sum(context.value("MeepDamageNoChime"), product(context.value("DamagePerCheckpoint"), floor(product(context.collected, per(context, "TooltipChimeDamageCheckpoint"))))), { label: "Meep", type: "magic", option: "Uses a Meep" })],
  497: [guard("TotalShield", { setting: { label: "Fey Feathers ready", description: "Starts with the shield.", startsOn: true } })],
  516: [
    enter("Upgraded items", "Legendary items upgraded by Ornn, his own included.", { max: 5 }),
    ...([["maxHealth", "bonusMaxHealth"], ["armor", "bonusArmor"], ["magicResist", "bonusMagicResist"]] as const).map(([key, from]) => gain(key, (context) => product(stat(from), sum(context.value("BaseStatAmp"), product(context.value("AdditionalMythicStatAmp"), context.collected))), { fromBase: true })),
  ],
  517: [afterCast("PassiveDamage", { replaces: true, max: "PassiveCharges", within: "PassiveDuration", attackSpeed: "PassiveAttackSpeed" })],
  523: [
    enter("Attack damage ranks", "Points spent on attack damage.", { max: 6, id: "RanksAD" }), enter("Attack speed ranks", "Points spent on attack speed.", { max: 6, id: "RanksAS" }), enter("Lethality ranks", "Points spent on lethality.", { max: 6, id: "RanksLethality" }),
    gain("attackDamage", (context) => product(context.value("ADPerRank"), entered(context, "RanksAD"))), gain("attackSpeed", (context) => product(context.value("ASPerRank"), entered(context, "RanksAS"))), gain("lethality", (context) => product(context.value("APPerRank"), entered(context, "RanksLethality"))),
    bonus((context) => product(attackDamage, sum(literal(context.number("spell.ApheliosInfernumQ:InfernumDamageMultiplier")), literal(-1))), { label: "Infernum", type: "physical", option: "Infernum", critical: true }),
    bonus("spell.ApheliosCalibrumQ:BonusDamagePerMark", { label: "Calibrum Mark", type: "physical", option: "Calibrum mark" }),
    inWords("extra damage per returning chakram, where each further one deals less", bonus((context) => {
      const [first, last, step] = ["MiniDamageRatioMax", "MiniDamageRatioMin", "MiniDamageRatioDecPer"].map((name) => context.number(`spell.ApheliosCrescendumQ:${name}`));
      const count = chosen("passiveChakrams", 0);
      const falling = Math.ceil((first - last) / step);
      const each = Array.from({ length: falling }, (_, index) => product({ type: "clamp", node: sum(count, literal(-index)), min: 0, max: 1 }, literal(first - step * index)));
      return product(attackDamage, sum(...each, product({ type: "max", nodes: [literal(0), sum(count, literal(-falling))] }, literal(last))));
    }, { label: "Crescendum", type: "physical" })),
    custom(() => ({ summary: "", template: "on-hit", triggers: [], parameters: [{ on: ["AA"], definition: { id: "passiveChakrams", type: "number", label: "Crescendum chakrams", min: 0, max: 20, step: 1, defaultValue: 0 } }] })),
    aside("Severum heals and Gravitum slows, and their attacks deal normal damage."),
  ],
  526: [
    bonus("OnHitDamage"),
    custom((context) => {
      const steal = (key: "armor" | "magicResist") => ({
        type: "resistance-modifier" as const, key: `steal-${key}`, stat: key, mode: "flat-reduction" as const, duration: context.time("ShredDuration"), label: `${context.name} Stolen ${key === "armor" ? "Armor" : "Magic Resist"}`,
        formula: product(state("steal"), { type: "max", nodes: [product(context.value("StealPercent"), { type: "target-stat", key }), context.value("StealFloor")] }),
      });
      return { summary: `${context.name} Steal: takes armor and magic resist with every hit`, template: "resistance-modifier", triggers: at(context, "steal", ["attack", "ability"], 12, [
        { type: "increment-state", key: "steal", amount: literal(1), maximum: literal(context.number("MaxStacks")), duration: context.time("ShredDuration"), label: `${context.name} Stacks` }, steal("armor"), steal("magicResist"),
      ]) };
    }),
    custom((context) => ({
      summary: `${context.name} Gained Resistances: Rell keeps what the steal takes`, template: "timed-stat-modifier",
      triggers: at(context, "keep", ["attack", "ability"], 13, (["armor", "magicResist"] as const).flatMap((key) => [
        { type: "set-state" as const, key: `kept-${key}`, value: product(state("steal"), { type: "max", nodes: [product(context.value("StealPercent"), { type: "target-stat", key }), context.value("StealFloor")] }), duration: context.time("ShredDuration"), label: `Stolen ${key === "armor" ? "Armor" : "Magic Resist"}` },
        { type: "stat-modifier" as const, key: `kept-${key}`, stat: key, mode: "flat" as const, formula: state(`kept-${key}`), activeWhileState: `kept-${key}`, label: `${context.name} Gained ${key === "armor" ? "Armor" : "Magic Resist"}` },
      ])),
    })),
  ],
  555: [
    gain("attackDamage", (context) => product(stat("bonusMaxHealth"), per(context, "HPPerBAD")), { fromBase: true }),
    gain("maxHealth", () => stat("bonusMaxHealth", -1), { fromBase: true }),
  ],
  711: [bonus("GloomProcCalc", { option: "Target has Gloom" })],
  777: [
    replaceAttack((context) => {
      const half = (left: boolean) => product(attackDamage, context.value(left ? "~MagicDamageSplit" : "MagicDamageSplit"));
      return [{ damageType: "physical", formula: half(true), critical: true }, { damageType: "magic", formula: half(false), critical: true }];
    }, { label: "Second Blade", every: /every (second) Attack/i }),
    ...intent("YoneCritToAD"),
  ],
  799: [afterCast("Calc_OnHit_Damage_Flat", { max: "Attack_Buff_Max_Stacks", within: "Attack_Buff_Duration", critical: true, attackSpeed: "Calc_Attack_Speed" })],
  800: [afterCast("PassiveBonusMissileDamage", { label: "Extra Projectiles", gives: "PassiveBonusMissiles", max: "MaxPassiveBonusMissiles", within: "BonusAttackDuration", allAtOnce: true }), custom((context) => {
    const stacks = { type: "increment-state" as const, key: "overwhelm", duration: context.time("OverwhelmDuration"), label: "Overwhelm Stacks" };
    return { summary: "Overwhelm: kills the target once the stored damage exceeds its health and shields", template: "stacking-proc", triggers: [
      ...at(context, "overwhelm-attack", ["attack"], 12, [{ ...stacks, amount: sum(literal(1), state("charges-extraprojectiles")) }]),
      ...at(context, "overwhelm-snare", ["E"], 12, [{ ...stacks, amount: sum(literal(1), chosen("hits", 0)) }]),
      ...at(context, "overwhelm-eclipse", ["R"], 12, [{ ...stacks, amount: literal(1) }]),
      ...at(context, "overwhelm-kill-unlearned", ["attack", "ability"], 30, [
        { type: "execute", key: "overwhelm", label: "Overwhelm", damageType: "magic", countShields: true, formula: sum(context.value("spell.MelR@0:PassiveFlatDamage"), product(context.value("spell.MelR@0:PassiveStackDamage"), state("overwhelm"))) },
      ]),
    ] };
  }), byRank("Q", 5, custom((context) => ({ summary: "Overwhelm Explosions: every explosion of Radiant Volley adds a stack", template: "stacking-proc", triggers: at(context, "overwhelm-explosions", ["Q"], 12, [
    { type: "increment-state", key: "overwhelm", duration: context.time("OverwhelmDuration"), label: "Overwhelm Stacks", amount: { type: "min", nodes: [chosen("hits", 99), renamed(context, "spell.MelQ:Count", "spell.MelQ:ExplosionCount")] } },
  ]) }))), byRank("R", 5, custom((context) => ({ summary: "Overwhelm Rank: Golden Eclipse raises the stored damage", template: "stacking-proc", triggers: at(context, "overwhelm-kill", ["attack", "ability"], 31, [
    { type: "execute", key: "overwhelm", label: "Overwhelm", damageType: "magic", countShields: true, formula: sum(context.value("spell.MelR:PassiveFlatDamage"), product(context.value("spell.MelR:PassiveStackDamage"), state("overwhelm"))) },
  ], [{ type: "rank-at-least", sourceId: "R", value: 1 }]) })))],
  804: [bonus((context) => product(attackDamage, stat("totalCritDamage"), context.value("Calc_Damage_Amp"), critShare), { type: "magic" })],
  805: [bonus("MinOnHitDamage", { to: "MaxOnHitDamage", on: ["onHit"] })],
  875: [everyHits("RightPunchBonus", { label: "Right Punch", need: "NumHits", within: /within (\d) seconds/ })],
  876: [burn("=DotPercentTooltip%max", { on: ["ability"], label: "Dream Dust", over: "Duration", ticks: "DotTicks" })],
  887: [bonus("=PercentHealth1000Cuts%max", { on: ["onHit"] })],
  888: [
    bonus("PercentAmpCalcSelf%max", { cooldown: "PassiveDuration" }),
    custom((context) => ({ summary: `${context.name} Mark: attacks keep the mark active`, template: "mark-and-consume", triggers: at(context, "mark", ["attack"], 25, [{ type: "increment-state", key: "bonus-main-cooldown", amount: literal(0), duration: context.time("PassiveDuration"), label: `${context.name} Mark` }], [{ type: "state-active", key: "bonus-main-cooldown" }]) })),
    aside("Allies also use up the mark, which needs a second attacker."),
  ],
  893: [everyHits("ProcDamage%max", { on: ["attack", "ability"], need: /enemy (\d) times/, within: "DebuffDuration" })],
  897: [
    everyHits("FlatDamage + PercentHealthDamage%max", { on: ["ability"], releaseOn: ["attack"], need: 1, within: "MarkDuration" }),
    bonus("MaxHealthDamagePercent%max", { label: "All Out", type: "physical", option: "All Out", on: ["attack", "ability"] }),
  ],
  901: [
    enter("Dragon Practice", "Stacks collected during the game."),
    bonus("Passive_QDamageIncrease", { type: "magic", on: ["Q"], label: "Super Scorcher Breath" }),
    bonus("Passive_WDamageIncrease", { type: "magic", on: ["W"], label: "Achooo!", when: [{ type: "parameter", key: "explosion", operator: "neq", value: false }] }),
    bonus((context) => product(context.value("EBonusDamage"), chosen("hits", 1)), { type: "magic", on: ["E"], label: "Flap, Flap, Flap" }),
    burn("spell.SmolderQ:Tier3_Burn%max", { label: "Scorched", type: "true", on: ["Q"], over: "spell.SmolderQ:Tier3_DotLength", when: (context) => [{ type: "parameter", key: `${context.key}:collected`, operator: "gte", value: context.number("spell.SmolderQ:StackTier3") }] }),
    finisher((context) => product(context.value("spell.SmolderQ:Tier3_ExecuteThreshold"), targetMaxHealth), { label: "Scorched Kill", on: ["Q"], lasts: "spell.SmolderQ:Tier3_DotLength", when: (context) => [{ type: "parameter", key: `${context.key}:collected`, operator: "gte", value: context.number("spell.SmolderQ:StackTier3") }] }),
  ],
  904: [gain("attackDamage", (context) => product(context.value("PercentBonusADCalc"), sum(literal(1), product(floor(product(state("gain-attackdamage"), per(context, "MaxStacks"))), literal(context.number("MaxStacksMultiplier") - 1)))), { mode: "percent", on: ["attack", "ability"], stacks: "MaxStacks", within: "FallOffDuration" })],
  910: [everyHits("TotalDamage", { on: ["ability"], need: /with a (second) damaging/i, within: "Duration" })],
  950: [pets("PackmateTotalDamage", {
    label: "Packmates", description: "Packmates at the start of the combo, up to the maximum for the level.", max: 5, start: 5, type: "physical", speed: () => stat("attackSpeed"),
    count: (context, picked) => ({ type: "min", nodes: [picked, floor(context.value("PackmateCap"))] }), boost: { on: ["cast"], lasts: "PackmateFrenzyDuration", by: "PackmateFrenzyDamageMult" },
  })],
};

/** Abilities that set up later damage and need the same blocks. */
export const abilityStateCatalog: Record<string, PassiveFragment[]> = {
  "203:E": [custom((context) => {
    const full = context.number("StacksToProc");
    const stack = { type: "increment-state" as const, key: "dread", amount: literal(1), maximum: literal(full), duration: context.time("TotalDuration"), label: "Mounting Dread Stacks" };
    return { summary: "Mounting Dread: the third attack on the target deals flat and missing health damage, raised by Marks", template: "mark-and-consume", triggers: [
      ...at(context, "dread", ["cast:E"], 10, [{ ...stack, type: "set-state", value: literal(1) }]),
      ...at(context, "dread-attack", ["attack"], 19, [stack], [active("dread")]),
      ...at(context, "dread-pounce", ["attack"], 20, [context.hit("Wolf's Pounce", "physical", context.value("BaseBiteDamage + PercentBiteDamage%missing")), { type: "consume-state", key: "dread", label: "Mounting Dread Used" }], [reaches("dread", full)]),
    ] };
  })],
};
/** Pets with a character record of their own. */
export const petRecords: Record<number, string[]> = { 83: ["yorickghoulmelee"], 143: ["zyrathornplant"] };

const control = "It only stuns, slows or moves.";
const heals = "It only restores health or mana.";
const speed = "It only changes move speed or range.";
const economy = "It only gives gold, experience or vision.";
const afterDeath = "It only works when someone dies.";
const ownShield = "The shield protects the champion who is attacking, and the target does not hit back.";
const allies = "The bonus damage needs an ally to attack.";
const onAbility = "The stronger abilities are chosen on the ability itself.";
/** Reviewed passives that cannot change a result, with the reason a player sees. */
export const passivesWithoutDamage: Record<string, string> = {
  1: control, 4: economy, 7: "It only turns the champion invisible.", 9: economy, 12: heals, 14: afterDeath, 15: speed, 16: speed, 18: speed, 25: heals, 26: economy, 27: speed, 28: heals, 30: afterDeath, 31: heals,
  34: afterDeath, 36: heals, 43: "It only shortens a cooldown.", 48: heals, 57: heals, 58: onAbility, 67: speed, 69: speed, 74: speed, 75: heals, 76: speed, 79: heals, 85: control, 86: heals, 89: allies, 96: afterDeath,
  98: ownShield, 101: heals, 103: heals, 112: onAbility, 119: economy, 126: speed, 127: afterDeath, 154: heals, 163: speed, 164: ownShield, 234: afterDeath, 254: ownShield, 267: speed, 268: "It only replaces a turret.",
  350: heals, 421: heals, 427: economy, 429: speed, 498: "The extra damage only hits other enemies in the path.", 518: "It only changes how the champion looks.", 895: "It only shares experience, healing and shields.", 902: allies,
};
