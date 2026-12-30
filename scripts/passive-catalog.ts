import {
  afterCast, afterwards, aside, at, avoid, belowOwnHealth, between, bonus, burn, byRank, cooldown, cooldownOf, cooldownShare, critMultiplier, critShare, custom, during, enter, entered, event, everyHits, finisher, gain, guard, handled, inWords, lateHit, remember, literal, markRefresh, summon, opening, missingHealth, multiplier, notPicked, onTicks, pets, picked, product, recharge, repeatDealt, replaceAttack, settingId, shred, sleep, soften, stat, state, sum, sureCritical, untouchable,
  slotIs, wounding, type PassiveContext, type PassiveFragment,
} from "./passive-effects.ts";
import { laterPlants, laterStackShare, melRefund, secondHalfAfter, trophies, wikiDurations } from "./wiki-values.ts";
import type { EffectCondition, EffectOperation } from "../src/domain/model.ts";
import { describeFormula } from "../src/domain/describe-formula.ts";
import type { FormulaNode } from "../src/domain/formula.ts";

const attackDamage = stat("totalAttackDamage");
const floor = (node: FormulaNode): FormulaNode => ({ type: "floor", node });
const per = (context: PassiveContext, name: string) => literal(1 / context.number(name));
const chosen = (key: string, fallback: number): FormulaNode => ({ type: "input", key, fallback });
/** The direction of a dash. `src/domain/simulate.ts` keeps a cooldown for each of them. */
const direction = (free: string, summary: string): PassiveFragment => custom((context) => ({
  summary, template: "cooldown-modifier", triggers: [],
  parameters: [{ on: [context.key.split(":").at(-1)!], definition: { id: "direction", type: "select", label: "Direction", defaultValue: "any", options: [["any", free], ["up", "Up"], ["right", "Right"], ["down", "Down"], ["left", "Left"]].map(([value, label]) => ({ value, label })) } }],
}));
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
        ...at(context, "mortal-landing", ["cast:R"], 10, [{ type: "set-state", key: "mortal-will", value: literal(full), label: "Mortal Will Ready" }]),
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
    handled("Turn on \"Aegis Assault With Mortal Will\" for the armor and magic resist of the empowered version."),
  ],
  81: [gain("attackSpeed", "AttackSpeedPerStack", { on: ["ability"], stacks: "MaxStacks", within: "StackDuration" })],
  82: [bonus("BonusAPAuto"), burn("AuraDamagePerStack + PercentHealthForAura%max", { label: "Darkness Rise", on: ["attack", "Q", "E"], over: "CombatTrackingDuration", perSecond: true, from: "MaximumStacks", type: "magic" })],
  83: [pets("YorickPassiveGhoulDamage", { label: "Mist Walkers", description: "Mist Walkers next to the target.", max: "YorickPassiveGhoulMax", type: "physical", speed: (context) => product(context.value("pet.yorickghoulmelee:AttackSpeed"), sum(literal(1), context.value("BonusAttackSpeed"))),
    startOn: ["cast:R"], count: (context, picked) => ({ type: "min", nodes: [sum(picked, state("maiden-walkers")), literal(context.number("YorickPassiveGhoulMax"))] }) })],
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
  136: [enter("Stardust", "Stardust collected during the game."), custom((context) => {
    // Comes with every burst of the breath, so once per full second.
    const formula = product(context.value("QPassiveScaling%max"), chosen("hits", 1));
    const every = literal(context.number("spell.AurelionSolQ:BurstAfter"));
    return { summary: `${context.name} Stardust: extra magic damage with every burst`, template: "scheduled-damage", triggers: at(context, "stardust", ["Q"], 20, [
      { type: "schedule-damage", label: "Stardust", damageType: "magic", formula, formulaLabel: "Stardust damage per full second", delay: every, tickCount: chosen("hits", 1), tickInterval: every },
    ]) };
  }), finisher((context) => product(context.value("spell.AurelionSolE:CurrentExecutionThreshold"), literal(0.01), targetMaxHealth), { label: "Singularity", on: ["E"], lasts: "spell.AurelionSolE:Duration", option: "Reaches the center" })],
  141: [
    custom((context) => ({ summary: `${context.name} Renewed: Umbral Trespass starts the bonus damage of the Shadow Assassin again`, template: "conditional-amplifier",
      triggers: at(context, "renew", ["R"], 30, [{ type: "consume-state", key: "multiplier-held", scope: "participant", label: `${context.name} Ready Again` }], [picked(settingId(context, "Shadow Assassin"))]) })),
    multiplier("KaynAssBonusDamage", { label: "Shadow Assassin", within: "PAmpDurationAss", as: "magic", oncePerCombo: true, setting: { label: "Shadow Assassin", description: "Has taken the assassin form." } }),
  ],
  142: [afterCast("PassiveDamage", { within: wikiDurations["champion:142:P"].seconds, usedBy: ["attack", "W"] })],
  143: [pets("PlantDamage", { label: "Plants", description: "Plants in range of the target.", max: 8, type: "magic", speed: (context) => context.value("pet.zyrathornplant:AttackSpeed"),
    count: (_, picked) => sum({ type: "clamp", node: picked, min: 0, max: 1 }, product(literal(laterPlants.share), { type: "max", nodes: [literal(0), sum(picked, literal(-1))] })),
    boost: { on: ["R"], lasts: "PlantDuration", by: (context) => product(context.value("!spell.ZyraR:EnragePlantsBonusDamage"), literal(0.01)) } })],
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
    custom((context) => {
      const [perMark, lasts] = [context.value("spell.ApheliosCalibrumQ:BonusDamagePerMark"), context.time("spell.ApheliosCalibrumQ:MarkDuration")];
      const marked = (id: string, key: "Q" | "R", amount: FormulaNode, when: EffectCondition[]) => at(context, `mark-${id}`, [key], 12, [{ type: "increment-state", key: "calibrum-marks", amount, duration: lasts, label: "Calibrum Marks" }], when);
      const severumAttacks: FormulaNode = { type: "min", nodes: [chosen("severumAttacks", Number.MAX_SAFE_INTEGER), context.value("spell.ApheliosSeverumQ:NumAttacks")] };
      return {
        summary: `Calibrum Mark: ${describeFormula(perMark)} physical damage per mark on the next attack. Every ability hit with Calibrum leaves one`, template: "mark-and-consume",
        triggers: [
          // Calibrum is the weapon an ability starts with, so nothing may be chosen yet.
          ...(["Q", "R"] as const).flatMap((key) => marked(`main-${key.toLowerCase()}`, key, literal(1), ["severum", "gravitum", "infernum", "crescendum"].map((weapon) => notPicked("weapon", weapon)))),
          ...marked("severum", "Q", floor(product(sum(floor(severumAttacks), literal(1)), literal(0.5))), [picked("weapon", "severum"), picked("severumOffHand", "calibrum")]),
          ...marked("infernum", "Q", literal(1), [picked("weapon", "infernum"), picked("infernumOffHand", "calibrum"), notPicked("offHandAttack", false)]),
          ...marked("sentry", "Q", chosen("sentryAttacks", 1), [picked("weapon", "crescendum"), picked("sentryOffHand", "calibrum")]),
          ...at(context, "marks-used", ["attack"], 20, [
            context.hit("Calibrum Mark", "physical", product(perMark, state("calibrum-marks"))), { type: "consume-state", key: "calibrum-marks", label: "Calibrum Marks Used" },
          ], [{ type: "state-active", key: "calibrum-marks" }]),
        ],
      };
    }),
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

const once = wikiDurations["champion:5:Q"].seconds;
/** What an ability adds to an attack when its text gives the attack and the bonus as one number. */
const beyondAttack = (name: string) => (context: PassiveContext) => sum(context.value(name), product(attackDamage, literal(-1)));
const negative = (name: string) => (context: PassiveContext) => product(context.value(name), literal(-1));
/** An ability the target used just before the combo. */
const used = { label: "{name}", description: "Used just before the combo starts.", defensive: true };
const ownMaxHealth = stat("totalMaxHealth");
const afterKill = aside("The bonus for a kill only counts once the target is dead.");
/** A shield or damage reduction of the target, from an ability it used just before the combo. */
const reduction = (amount: string | ((context: PassiveContext) => FormulaNode), within: string | RegExp, options: { damage?: "physical" | "magic"; label?: string; setting?: Partial<typeof used> } = {}) =>
  multiplier(amount, { applies: "taken", reduces: true, within, ...(options.damage ? { damage: options.damage } : {}), ...(options.label ? { label: options.label } : {}), setting: { ...used, ...options.setting } });
/** Turns a value from 0 to 1 by the owner's missing health, full at this share. */
const ownMissingHealth = (fullAt: number): FormulaNode => ({ type: "min", nodes: [literal(1), stat("missingHealthShare", 1 / fullAt)] });
const thirdHit = (context: PassiveContext): EffectCondition[] => [{ type: "state-value", key: "stacks-main", operator: "gte", value: context.number(/Every (\d)rd Attack/i) }];
const switchedStance = (...keys: Array<"Q" | "W" | "E" | "R">) => keys.map((key) => ({ on: `cast:${key}` as const }));

/** What a critical strike adds to a plain attack, for attacks whose own damage does not crit. */
const criticalPart = product(attackDamage, sum(critMultiplier, literal(-1)));
const trueForm = { label: "True Form", description: "Is in her true form at the start of the combo." };

/** Abilities that change later hits, or how much damage their owner takes. */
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
  "1:E": [guard("ShieldBlockTotal", { setting: used, lasts: "ShieldDuration" })],
  "2:Q": [
    afterwards(shred("armor", "ShredAmount", "DebuffDuration", { on: ["Q"] })),
    // The files give the wait after the pickup. The wiki adds that it counts from the landing of the axe, so any early pickup ends the same.
    custom((context) => ({
      summary: `${context.name} Cooldown: ready after ${context.number("MinimumCooldown")} seconds when Olaf picks up the axe`, template: "cooldown-modifier",
      parameters: [{ on: ["Q"], definition: { id: "passiveAxePickedUp", type: "boolean", label: "Axe picked up", defaultValue: false } }],
      triggers: at(context, "pickup", ["cast:Q"], 15, [{ type: "cooldown-modifier", sourceId: context.key, mode: "at-most", formula: product(context.value("MinimumCooldown"), event("cooldown-share:Q")), label: `${context.name} Cooldown` }], [picked("passiveAxePickedUp")]),
    })),
  ],
  "2:W": [
    gain("attackSpeed", "Attackspeed", { on: ["cast:W"], within: "Duration" }),
    guard((context) => ({ type: "min", nodes: [context.value("MaxShieldCalc"), sum(context.value("BaseShield"), product(context.value("ShieldPercMissingHP"), stat("missingHealthShare"), ownMaxHealth))] }), { setting: used, lasts: "ShieldDuration" }),
  ],
  "2:E": [recharge(["E"], "ChampionRefresh")],
  "4:E": [gain("attackSpeed", "AttackSpeedBonus"), everyHits("BonusDamage", { need: /every (\d)th Attack/i })],
  "5:Q": [
    afterCast("BonusDamage", { gives: /next (\d) Attacks/, within: once, refreshes: true, critical: true }),
    recharge(["W", "E", "R"], /by (\d) second/, { when: [active("charges-main")] }),
  ],
  // Attack speed from before the combo counts, and temporary bonuses do not.
  "5:E": [
    custom((context) => ({ summary: "Own Attack Speed: bonus attack speed from before the combo is remembered", template: "timed-stat-modifier", triggers: [opening(context, "own-speed", [{ type: "set-state", key: "own-speed", value: stat("bonusAttackSpeed"), label: `${context.name} Ready` }], [])] })),
    inWords("grows with rank, ability power, and the attack speed from before the combo", gain("attackSpeed", (context) => sum(
      context.value("ASMod"), product(stat("totalAbilityPower"), literal(context.number("APToASRatio"))), product(state("own-speed"), literal(1 / context.number("PermanentASToASRatio"))),
    ), { on: ["cast:E"], within: "ASDuration" })),
  ],
  "6:E": [guard("ETotalShieldHealth", { setting: used, lasts: "EShieldDuration" })],
  "6:R": [finisher((context) => product(context.value("RHealthThreshold"), targetMaxHealth), { on: ["R"], lasts: "RSlowDuration" })],
  "8:R": [
    // It does not raise true damage, but it does raise its own damage at the end.
    ...(["physical", "magic"] as const).map((damage) => multiplier("DamageAmp", { damage, on: ["cast:R"], within: "Duration", when: [{ type: "hit", value: true }] })),
    lateHit("Damage + Damage*DamageAmp", "Duration"),
  ],
  "10:Q": [...(["armor", "magicResist"] as const).map((key) => afterwards(shred(key, "ShredPercent", "ShredDuration", { on: ["Q"] })))],
  "10:R": [untouchable("InvulnDuration", used)],
  "11:W": [custom((context) => {
    const reduced = (formula: FormulaNode) => ({ type: "damage-amplifier" as const, key: "meditating", applies: "taken" as const, formula: product(formula, literal(-1)), label: `${context.name} Damage Reduction` });
    const label = `${context.name} First Moment Active`;
    return {
      summary: `${context.name} Damage Reduction: less damage taken while channeling, most of all in the first moment`, template: "conditional-amplifier",
      inputs: [{ id: `${context.key}:meditating`, type: "boolean", label: context.name, description: "Channels it from the start of the combo.", defaultValue: false, side: "defender" }],
      triggers: [
        { id: `${context.key}:start`, event: "scenario-start", priority: 10, conditions: [picked(`${context.key}:meditating`)], operations: [reduced(context.value("InitialDR")), { type: "set-state", key: "strong", value: literal(1), duration: context.time("InitialExtraDRDuration"), label }] },
        { id: `${context.key}:settle`, event: "action-start", priority: 5, conditions: [picked(`${context.key}:meditating`), inactive("strong")], operations: [reduced(context.value("DamageReduction"))] },
      ],
    };
  })],
  "11:R": [gain("attackSpeed", "RASBonus", { on: ["cast:R"], within: "RDuration" }), aside("The rest needs a champion takedown.")],
  "12:R": [multiplier("RDamageReduction", { applies: "taken", reduces: true, within: "RDuration", setting: used })],
  "13:Q": [
    byRank("R", 3, custom((context) => {
      const amount = (learned: boolean) => context.value(`spell.RyzeR${learned ? "" : "@0"}:OverloadDamageBonus`);
      const flux = (id: string, learned: boolean) => at(context, id, ["Q"], 8, [{ type: "set-state", key: "flux", value: learned ? amount(true) : product(amount(false), literal(1 / 100)), label: `${context.name} Flux` }], [
        picked("passiveFlux"), { type: "rank-at-least", sourceId: "R", value: 1 }].slice(0, learned ? 2 : 1) as EffectCondition[]);
      return { summary: "Flux: more damage to a target marked by Spell Flux, by the rank of Realm Warp", template: "conditional-amplifier",
        parameters: [{ on: ["Q"], definition: { id: "passiveFlux", type: "boolean", label: "Target has Flux", defaultValue: false } }],
        // The later one replaces the value from before the first rank.
        triggers: [...flux("flux-unlearned", false), ...flux("flux", true)] };
    })),
    custom((context) => ({ summary: "Flux Damage: the extra share of the damage of this ability", template: "conditional-amplifier",
      triggers: at(context, "flux-hit", ["Q"], 20, [context.hit("Flux", "magic", product(context.value("QDamageCalc"), state("flux"))), { type: "consume-state", key: "flux", label: "Flux Used" }], [active("flux")]) })),
    recharge(["Q"], cooldownShare("Q"), { on: ["cast:W", "cast:E"], says: "Q is ready again after W or E" }),
  ],
  "14:E": [afterwards(shred("armor", "ArmorShred", "ArmorShredDuration", { on: ["E"] }))],
  "15:W": [
    gain("attackSpeed", "RicochetAttackSpeed", { on: ["cast:W"], within: "BuffDuration" }),
    during("BuffDuration", bonus("BounceDamage", { label: "Returning Bounce", option: "Bounces back to the target", critical: true })),
  ],
  "15:R": [during("UltDuration", recharge(["Q", "W", "E"], "AttackCooldownRefund"))],
  "17:E": [bonus("ImpactCalculatedDamage", { on: ["onHit"], label: "Impact" }), burn("TotalDotDamage", { on: ["onHit"], over: "PoisonDuration", every: "TickFrequency" })],
  "18:W": [recharge(["W"], cooldownShare("W"), { on: ["E"], when: (context) => [{ type: "parameter", key: "stacks", operator: "gte", value: context.number("spell.TristanaE:ActiveMaxStacks") }], says: "W is ready again when Explosive Charge goes off with all stacks" })],
  "19:W": [
    custom((context) => {
      const speed = (key: string, duration: string) => ({ type: "stat-modifier" as const, key, stat: "attackSpeed" as const, mode: "percent" as const, formula: context.value("PassiveASBonus"), duration: context.time(duration), label: `${context.name} Attack Speed` });
      const below = (threshold: string) => [{ type: "hit" as const, value: true }, { type: "target-health" as const, operator: "lt" as const, value: context.number(threshold) }];
      return { summary: `${context.name} Attack Speed: bonus attack speed against a low health target, or any target that was marked`, template: "timed-stat-modifier", triggers: [
        ...at(context, "hunt", ["cast:W"], 10, [speed("hunt", "Duration"), { type: "set-state", key: "marked", value: literal(1), duration: context.time("Duration"), label: `${context.name} Active` }]),
        { id: `${context.key}:hunt-low`, event: "after-damage", priority: 10, conditions: [...below("FirstHPThreshold"), inactive("marked")], operations: [speed("hunt", "PassiveASDuration")] },
        // The bonus is doubled here. The game text says "increased by 200%", but the wiki shows the doubled values.
        { id: `${context.key}:hunt-lower`, event: "after-damage", priority: 11, conditions: below("SecondHPThreshold"), operations: [speed("hunt-lower", "PassiveASDuration")] },
      ] };
    }),
  ],
  "19:E": [multiplier("DRAmount", { applies: "taken", reduces: true, within: "DRDuration", setting: used })],
  "21:W": [gain("attackSpeed", "ActiveAS", { on: ["cast:W"], within: "ActiveDuration" }), aside("The passive part only changes move speed.")],
  "22:Q": [
    gain("attackSpeed", "BonusAS", { on: ["cast:Q"], within: "BuffDuration" }),
    during("BuffDuration", replaceAttack((context) => [{ damageType: "physical", formula: product(context.value("EmpoweredDamage"), context.value("spell.AshePassive:DamageBonus")) }], { label: "Flurry" })),
  ],
  "23:Q": [
    gain("attackDamage", (context) => product(context.value("MaximumBonusAD"), { type: "min", nodes: [literal(1), stat("missingHealthShare", 1 / (1 - context.number("RemainingHealthThreshold")))] })),
    gain("critChance", (context) => product(context.value("spell.TryndamerePassive:{dc63b617}"), context.collected, literal(-1)), { label: "Fury Used", on: ["cast:Q"] }),
  ],
  "23:W": [gain("attackDamage", negative("ADReduction"), { opponent: true, within: "ReductionDuration", setting: { ...used, description: "Has just lowered the attack damage of the attacker." } }), aside("As the attacker it only lowers the target's attack damage, and the target does not hit back.")],
  "23:E": [recharge(["E"], "ChampCDRefund", { times: () => critShare })],
  "25:E": [guard("TotalShieldStrength", { setting: used, lasts: "ShieldDuration", against: "magic" })],
  "26:W": [recharge(["Q", "E"], "CooldownReduction", { on: ["cast:W"] })],
  "27:R": [gain("abilityPower", "StatAmount", { on: ["cast:R"], within: "Duration" }), ...(["armor", "magicResist"] as const).map((key) => gain(key, "StatAmount", { within: "Duration", setting: used })),
    custom((context) => ({ summary: "Wounds: Poison Trail also lowers healing while the potion lasts", template: "limited-attack-state", triggers: at(context, "potion", ["cast:R"], 10, [{ type: "set-state", key: "potion", scope: "participant", value: literal(1), duration: context.time("Duration"), label: "Insanity Potion Active" }]) })),
    wounding({ after: (context) => [slotIs(context, "Q"), { type: "state-active", key: "potion", scope: "participant" }], says: "after Poison Trail damage" })],
  "55:R": [wounding({ after: (context) => [slotIs(context, "R")], says: "after every dagger" })],
  // The target is assumed to stay on the ground that the arrows cover.
  "110:E": [wounding({ after: (context) => [slotIs(context, "E")], lasts: "GroundDuration", says: "while the target stays on the covered ground" })],
  "28:W": [
    custom((context) => ({ summary: `${context.name}: marks the target`, template: "mark-and-consume", triggers: at(context, "allure", ["cast:W"], 10, [{ type: "set-state", key: "allure", value: literal(1), duration: context.time("BuffDuration"), label: `${context.name} Active` }]) })),
    // The hit that breaks the mark already meets the lower magic resist.
    shred("magicResist", "MRShred", "ShredDuration", { on: ["attack", "ability"], option: "Breaks a full Allure mark", when: [active("allure")] }),
    aside("The damage only counts against monsters."),
  ],
  "29:Q": [custom((context) => ({ summary: `${context.name} Attack Speed: bonus attack speed from the hit that ends the camouflage`, template: "timed-stat-modifier", triggers: [
    ...at(context, "hide", ["cast:Q"], 10, [{ type: "set-state", key: "hidden", value: literal(1), duration: context.time("StealthDuration"), label: `${context.name} Active` }]),
    ...at(context, "reveal", ["attack", "ability"], 12, [
      { type: "stat-modifier", key: "reveal", stat: "attackSpeed", mode: "percent", formula: context.value("AttackSpeedMod"), duration: context.time("AttackSpeedDuration"), label: `${context.name} Attack Speed` },
      { type: "consume-state", key: "hidden", label: `${context.name} Ended` },
    ], [active("hidden")]),
  ] }))],
  "29:R": [gain("attackDamage", "BonusAD", { on: ["cast:R"], within: "Duration" })],
  "30:W": [shred("magicResist", "MagicResistShred", "DebuffDuration")],
  "31:R": [enter("Feast stacks", "Stacks at the start of the combo.", { id: "Feast" }), gain("maxHealth", (context) => product(context.value("RHealthPerStack"), entered(context, "Feast")))],
  "32:E": [soften("DamageReduction", "FlatDamageReductionMax", { damage: "physical" })],
  "33:W": [
    ...([["armor", "BonusArmorTooltip"], ["magicResist", "BonusMRTooltip"]] as const).flatMap(([key, value]) => [gain(key, value, { within: "BuffDuration", setting: used }), gain(key, value, { on: ["cast:W"], within: "BuffDuration" })]),
  ],
  "33:E": [aside("It only taunts. The damage only counts against monsters.")],
  "35:Q": [afterCast("TotalDamage", { within: "StealthDuration", critical: true }), sureCritical("QCritDamageMod", [{ type: "state-active", key: "charges-main" }, picked("passiveFromBehind")], "the attack from behind"),
    custom((context) => ({ summary: `${context.name}: E ends the invisibility, and the stronger attack has to follow within ${context.number("ExtraAATime")} seconds`, template: "arm-next-hit",
      triggers: at(context, "revealed", ["cast:E"], 10, [{ type: "increment-state", key: "charges-main", amount: literal(0), duration: context.time("ExtraAATime"), label: `${context.name} Ending` }], [{ type: "state-active", key: "charges-main" }]) })),
  ],
  "37:Q": [afterCast("TotalOnHitDamage", { label: "Melody", within: "OnHitDuration" })],
  "37:W": [
    guard("TotalShield", { setting: used, lasts: "ShieldDuration" }),
    ...(["physical", "magic"] as const).map((damage) => multiplier("TotalDiminuendoWeakenPercent", { label: `Diminuendo ${damage}`, applies: "taken", reduces: true, damage, within: "DiminuendoDuration", setting: { label: "Diminuendo", description: "Has just weakened the attacker with a Power Chord.", defensive: true } })),
  ],
  "37:E": [aside("It only changes move speed. The Power Chord damage belongs to the passive.")],
  "38:Q": [guard("TotalShield", { setting: used, lasts: /Magic Shield for ([\d.]+) seconds/, against: "magic" })],
  "38:E": [recharge(["E"], "ReductionPerSpellCast", { on: ["cast:Q", "cast:W", "cast:R"] })],
  "39:Q": [markRefresh("Q", [{ on: "E", lasts: "spell.IreliaE:MarkDuration" }, { on: "R", lasts: "spell.IreliaR:MarkDuration" }], "Q")],
  "40:E": [gain("attackDamage", "TotalAD", { on: ["cast:E"], within: "ShieldDuration" }), guard("TotalShield", { setting: used, lasts: "ShieldDuration" })],
  "41:E": [custom((context) => ({
    summary: "Exploding Keg: the attack or Parrrley that sets it off deals extra physical damage and ignores part of the target's armor", template: "limited-attack-state",
    parameters: [{ on: ["AA", "Q"], definition: { id: "passiveKeg", type: "boolean", label: "Hits through a powder keg", defaultValue: false } }],
    triggers: [
      { id: `${context.key}:keg-armor`, event: "scenario-start", priority: 10, conditions: [], operations: [{ type: "stat-modifier", key: "keg", stat: "percentArmorPen", mode: "flat", formula: context.value("BarrelArmorPenetration"), activeWhileState: "keg", label: `${context.name} Armor Penetration` }] },
      ...at(context, "keg", ["attack", "Q"], 20, [context.hit(context.name, "physical", context.value("BonusDamageToChampions")), { type: "set-state", key: "keg", value: literal(1), label: `${context.name} Exploding` }], [picked("passiveKeg")]),
      { id: `${context.key}:keg-over`, event: "action-complete", priority: 10, conditions: [active("keg")], operations: [{ type: "consume-state", key: "keg", label: `${context.name} Exploded` }] },
    ],
  }))],
  "42:E": [...(["armor", "magicResist"] as const).map((key) => onTicks(shred(key, (context) => product(context.value("ShredMax"), literal(1 / context.number("ShredCap")), { type: "min", nodes: [{ type: "event", key: "tick", fallback: 0 }, literal(context.number("ShredCap"))] }), "ShredDuration", { on: ["E"], flat: true })))],
  "43:E": [guard("TotalShield", { setting: used, lasts: "ShieldDuration" })],
  "44:W": [gain("armor", "BonusArmor", { fromBase: true }), guard((context) => product(context.value("ShieldHPRatio"), ownMaxHealth), { setting: used, lasts: "ShieldDuration" })],
  "48:Q": [
    afterwards(gain("attackDamage", "BonusAD", { on: ["attack"], within: "SapDebuffDuration", when: [active("charges-main")] })),
    afterCast(beyondAttack("TotalDamage"), { type: "physical", within: "PrepDuration" }),
    gain("attackDamage", negative("SappedAD"), { opponent: true, within: "SapDebuffDuration", setting: { ...used, description: "Has just bitten the attacker, who loses attack damage." } }),
  ],
  "51:W": [handled("Turn on \"Trapped target\" on the attack that follows.")],
  "54:E": [gain("attackSpeed", negative("ASReduction"), { opponent: true, within: "Duration", setting: { ...used, description: "Has just slowed the attacks of the attacker." } })],
  "55:E": [recharge(["E"], cooldownShare("E", "TooltipDaggerReduction"), { on: ["E"], when: [picked("passivePicksUpADagger")], says: "E is ready much sooner after picking up a dagger" })],
  "56:Q": [afterwards(gain("attackDamage", "BonusTrailAD", { on: ["Q"], within: "TrailDuration" }))],
  "59:Q": [afterwards(shred("armor", "BaseARShred", "Effect3Amount", { on: ["Q"] }))],
  "59:W": [guard("TotalShield + BonusShield", { setting: used, lasts: "Effect4Amount" })],
  "59:E": [gain("attackSpeed", "PermanentAttackSpeed", { label: "Passive" }), gain("attackSpeed", "BaseAuraAS", { label: "Standard", on: ["cast:E"], within: "Effect4Amount" })],
  "60:W": [gain("attackSpeed", "spell.EliseSpiderW:ActiveAttackSpeed", { on: ["cast:W"], within: "spell.EliseSpiderW:BuffDuration", when: [picked("form", "spider")] })],
  "61:E": [guard("TotalShieldTooltip", { setting: used, lasts: "ShieldDuration" }), ...(["armor", "magicResist"] as const).map((key) => gain(key, "DefenseBonus", { setting: { label: "Holds the Ball", description: "The Ball is attached to her.", defensive: true } }))],
  "62:Q": [
    afterwards(shred("armor", "ArmorShredPercent", "ShredDuration", { on: ["attack"], when: [active("charges-main")] })),
    afterCast("BonusDamageTT", { within: "BuffDuration" }),
    recharge(["Q"], "CooldownDecrease", { on: ["attack", "ability", "summon"] }),
    // The clone gets the same empowered attack, and its attack is ready at once.
    afterwards(shred("armor", "ArmorShredPercent", "ShredDuration", { on: ["summon"], when: [active("clone-empowered")] })),
    custom((context) => {
      const damage = product(state("clone-share"), context.value("BonusDamageTT"));
      return { summary: `Clone: ${describeFormula(damage)}`, template: "limited-attack-state", triggers: [
        ...at(context, "clone-ready", ["cast:Q"], 12, [{ type: "set-state", key: "clone-empowered", value: literal(1), duration: context.time("BuffDuration"), label: "Clone Armed" }, { type: "hurry-summon", key: "clone", label: "Clone Attack" }], [{ ...active("clone-share"), scope: "participant" }]),
        ...at(context, "clone-hit", ["summon"], 20, [context.hit(`${context.name} - Clone`, "physical", damage), { type: "consume-state", key: "clone-empowered", label: "Clone Attack Used" }], [active("clone-empowered")]),
      ] };
    }),
  ],
  "62:W": [summon({
    key: "clone", label: "Clone", type: "physical", damage: (context) => product(context.value("CloneDamageMod"), attackDamage), rate: () => stat("attackSpeed"), lasts: "CloneDuration", copies: true, pausedBy: "clone-spins",
    also: (context) => [{ type: "set-state", key: "clone-share", scope: "participant", value: context.value("CloneDamageMod"), duration: context.time("CloneDuration"), label: "Clone Active" }],
  })],
  "62:E": [gain("attackSpeed", "AttackSpeed", { on: ["cast:E"], within: "AttackSpeedDuration" })],
  "64:W": [guard("ShieldAmount", { setting: used, lasts: "ShieldDuration" })],
  "68:W": [guard("TotalShield", { setting: used, lasts: "ShieldDuration" }), guard("EmpoweredShield", { setting: { ...used, label: "{name} in the Danger Zone", description: "The stronger version. Turn on only one of the two." }, lasts: "ShieldDuration" })],
  "72:Q": (["AbilityDamage", "MaxHPPercent%max"] as const).map((damage, index) => afterCast(damage, {
    ...(index ? { label: "Final Attack", onlyLast: true } : { attackSpeed: "AttackSpeed" }), gives: /next (\d) Attacks/, within: "RockHoldDuration", refreshes: true,
    castWhen: [notPicked("cast", "recast")], endedBy: [{ on: "cast:Q", when: [picked("cast", "recast")] }],
  })),
  "72:W": [guard("InitialShield", { setting: used, lasts: "ShieldDuration" })],
  "75:Q": [
    enter("Siphoning Strike stacks", "Stacks collected during the game."),
    // A critical strike also raises the fixed damage, but not the stacks.
    afterCast((context) => sum(beyondAttack("TotalDamage")(context), product(context.value("BonusDamage"), sum(critMultiplier, literal(-1)))), { type: "physical", within: "BuffDuration" }),
  ],
  "76:R": [recharge(["R"], cooldownShare("R"), { on: ["Q", "W"], says: "R is ready again after a hit with Q or W" }), aside("It only changes form.")],
  "77:Q": [
    gain("attackSpeed", "AttackSpeedBase", { on: ["cast:Q"], within: "AttackSpeedDurationBase", when: [notPicked("stance", "awakened")] }),
    gain("attackSpeed", "EmpoweredTotalAS", { on: ["cast:Q"], within: "AttackSpeedDurationEmpowered", when: [picked("stance", "awakened")] }),
    during("AttackSpeedDurationBase", bonus("OnHitDamage", { on: ["onHit"], label: "On-Hit" })),
    afterCast("MaxHPOnHit1%max", { label: "Next Attacks", gives: /next (two) Attacks/, castWhen: [notPicked("stance", "awakened")], endedBy: [{ on: "cast:Q", when: [picked("stance", "awakened")] }, ...switchedStance("W", "E", "R")] }),
    afterCast("Q2TotalOnHitHPDamage%max", { label: "Awakened Attacks", gives: /next (two) Attacks/, within: "AttackSpeedDurationEmpowered", castWhen: [picked("stance", "awakened")], endedBy: switchedStance("W", "E", "R") }),
    afterCast("EmpoweredLightningBonusMax%max", { label: "Lightning", gives: /next (two) Attacks/, within: "AttackSpeedDurationEmpowered", castWhen: [picked("stance", "awakened")] }),
  ],
  "77:W": [guard("TotalShield", { setting: used, lasts: "ShieldDuration" }), guard("RecastShield", { setting: { ...used, label: "{name} Awakened", description: "Awakened it as well. This shield is added to the normal one." }, lasts: "ShieldDuration" })],
  "77:E": [aside("It only stuns, moves and protects against crowd control.")],
  "77:R": [afterCast("PulseDamage", { label: "Pulse", gives: /next (two) Attacks/, endedBy: switchedStance("Q", "W", "E") })],
  "78:W": [
    ...([["armor", "BonusArmor"], ["magicResist", "BonusMR"]] as const).flatMap(([key, value]) => [gain(key, value, { fromBase: true }), belowOwnHealth("PassiveEmpoweredHealthPercent", gain(key, value, { fromBase: true, label: "Low Health" }))]),
  ],
  "79:E": [recharge(["E"], cooldownShare("E", "CooldownRefund"), { on: ["E"], says: "E is ready sooner after a hit" })],
  "81:Q": [recharge(["Q", "W", "E", "R"], "CDRefund", { on: ["Q"] })],
  "81:W": [afterCast("Damage", { within: "DetonationTimeout", usedBy: ["attack", "ability"] })],
  "82:W": [
    enter("Stored damage", "Damage stored before the combo. The shield always gets at least the minimum.", { id: "Stored", step: 10, defensive: true }),
    guard((context) => ({ type: "min", nodes: [context.value("MaxHealthTooltip"), { type: "max", nodes: [context.value("MinHealthTooltip"), entered(context, "Stored")] }] }), { setting: used, lasts: "Duration" }),
  ],
  "82:E": [gain("percentMagicPen", "MagicPen")],
  "83:Q": [afterCast("BonusDamage", { within: "BuffDuration" }), handled("Set the number of Mist Walkers on the champion.")],
  "83:R": [
    summon({
      key: "maiden", label: "Maiden of the Mist", type: "magic", damage: (context) => context.value("YorickBigGhoulDamage"), rate: (context) => context.value("pet.yorickbigghoul:AttackSpeed"), after: (context) => context.value("RSummonDelay"),
    }),
    // They join the Mist Walkers that are already there, up to the maximum.
    custom((context) => ({
      summary: `Mist Walkers: ${describeFormula(context.value("RGhoulNumbers"))} more`, template: "automatic-attack-sequence",
      triggers: at(context, "walkers", ["cast:R"], 12, [{ type: "set-state", key: "maiden-walkers", scope: "participant", value: context.value("RGhoulNumbers"), label: "Mist Walkers" }]),
    })),
    everyHits("RMarkDamagePercent%max", { label: "Touch of the Maiden", need: 1, on: ["summon"], releaseOn: ["attack", "E"] }),
  ],
  "85:W": [everyHits((context) => between(context.value("TotalDamagePassive"), context.value("TotalDamagePassiveCrit"), critShare, "critical strike"), { type: "magic", need: /Every (\d)th Attack/i })],
  "85:E": [gain("attackSpeed", "TotalAS", { on: ["cast:E"], within: "DurationAfterBall", longer: { state: "lightning-rush", on: ["attack"], by: (context) => product(context.value("CritDurationBonus"), critShare) } })],
  "85:R": [...(["armor", "magicResist"] as const).map((key) => gain(key, "KennenRDefenses", { within: "KennenRDuration", setting: used }))],
  "86:W": [
    enter("Courage resists", "Armor and magic resist collected from kills.", { id: "Resists", max: "ResistMax" }),
    ...(["armor", "magicResist"] as const).map((key) => gain(key, (context) => entered(context, "Resists"))),
    multiplier("DRPercent", { applies: "taken", reduces: true, within: "DRDuration", setting: used }),
    guard("TotalShield", { setting: used, lasts: "UpfrontDuration" }),
  ],
  "89:W": [...([["armor", "BonusArmorTooltip"], ["magicResist", "BonusMRTooltip"]] as const).map(([key, value]) => gain(key, value, { within: "ArmorMRDuration", setting: used })), soften("FlatDamageReduction", "FlatDamageReductionMax", { lasts: "ArmorMRDuration", setting: used })],
  "92:E": [guard("TotalShield", { setting: used, lasts: "ShieldDuration" })],
  "96:Q": [gain("attackSpeed", "AttackSpeed"), ...(["armor", "magicResist"] as const).map((key) => afterwards(shred(key, "ShredAmount", "ShredDuration", { on: ["Q"] })))],
  "98:R": [aside("It can only shield an ally.")],
  "99:W": [guard("TotalShieldTT", { setting: used, lasts: "ShieldDuration" }), guard("TotalShieldTT", { setting: { ...used, label: "{name} Returned", description: "The wand has also come back, which gives a second shield." }, lasts: "ShieldDuration" })],
  "102:Q": [
    bonus("Calc_Max_Health_Damage%max", { on: ["onHit"], label: "Passive" }),
    recharge(["Q"], "Cooldown_Reduction", { on: ["onHit"] }),
    afterCast("Calc_Damage", { replaces: true, critical: true, within: "EnhanceDuration", castWhen: [notPicked("cast", "dragon")] }),
    afterCast("Calc_Dragon_Form_Damage", { label: "Bite", replaces: true, within: "EnhanceDuration", castWhen: [picked("cast", "dragon")] }),
  ],
  "102:W": [guard("Calc_Shield", { setting: used, lasts: "Duration" }), guard("Calc_Shield_Per_Nearby_Champion", { setting: { ...used, label: "{name} Near The Attacker", description: "The attacker was close, which adds to the shield." }, lasts: "Duration" })],
  "102:R": [
    gain("maxHealth", "Calc_Bonus_Health", { setting: { label: "Dragon Form", description: "Starts the combo in Dragon Form." } }),
    gain("maxHealth", "Calc_Bonus_Health", { on: ["cast:R"], when: (context) => [notPicked(settingId(context, "Dragon Form"))] }),
  ],
  "104:E": [
    enter("True Grit stacks", "Stacks at the start of the combo.", { id: "TrueGrit", max: "MaxStacks", defensive: true }),
    gain("armor", (context) => product(context.value("ArmorPerStack"), entered(context, "TrueGrit"))), gain("magicResist", (context) => product(context.value("MRGrant"), entered(context, "TrueGrit"))),
    recharge(["E"], "CooldownPerHit", { times: () => chosen("passiveBulletsThatHit", 1) }),
  ],
  "106:R": [
    gain("maxHealth", "HealthAmount", { on: ["cast:R"], within: "TransformDuration", when: (context) => [notPicked(settingId(context, "Stormbringer"))] }),
    gain("maxHealth", "HealthAmount", { within: "TransformDuration", setting: used }),
  ],
  "106:Q": [afterCast(beyondAttack("CalculatedDamage"), { type: "physical", within: "Duration" })],
  "107:Q": [
    afterCast(null, { label: "Next Attacks", gives: /next (\d) Attacks/, within: "BuffDuration", attackSpeed: "ASBonus" }),
    afterCast("QBonusDamage", { type: "physical", within: "BuffDuration", castWhen: [notPicked("ferocity")] }),
    gain("attackSpeed", "EmpoweredQAS", { label: "Max Ferocity", on: ["attack"], within: "ASDuration", when: [active("charges-maxferocity")] }),
    afterCast(beyondAttack("EmpoweredQTotalDamage"), { label: "Max Ferocity", type: "physical", within: "BuffDuration", castWhen: [picked("ferocity")] }),
  ],
  "107:R": [
    afterwards(shred("armor", "ArmorShred", "ArmorShredDuration", { on: ["attack"], flat: true, when: [active("charges-main")] })),
    afterCast("BonusDamage", { type: "physical", within: "StealthDuration" }),
  ],
  "111:W": [
    during("ShieldDuration", custom((context) => {
      const half = product(context.value("DotDamageCalc"), literal(0.5));
      const hit = context.hit(context.name, "magic", half);
      return { summary: `${context.name}: ${"formulaLabel" in hit ? hit.formulaLabel : ""} on each attack, and the same again a moment later`, template: "timed-on-hit", triggers: at(context, "wrath", ["attack"], 20, [
        hit, { type: "schedule-damage", label: `${context.name} Second Half`, damageType: "magic", formula: half, formulaLabel: "formulaLabel" in hit ? hit.formulaLabel : "", delay: literal(secondHalfAfter["champion:111:W"].seconds) },
      ]) };
    })),
    guard("ShieldCalc", { setting: used, lasts: "ShieldDuration" }),
  ],
  "112:Q": [
    afterCast("AttackTotalDMG", { replaces: true, within: /within (\d) seconds/ }),
    guard("ShieldLevelScaling", { setting: used, lasts: "BuffDuration" }),
    guard("TotalAugmentedShieldValue", { setting: { ...used, label: "{name} Upgraded", description: "The stronger version. Turn on only one of the two." }, lasts: "BuffDuration" }),
  ],
  "114:Q": [recharge(["Q"], cooldownShare("Q", "CDRefundPercent"), { on: ["Q"], says: "Q is ready sooner after a hit" })],
  "114:W": [untouchable("ParryDuration", used), gain("attackSpeed", negative("AttackSlowPercent"), { opponent: true, within: "CCDuration", setting: { ...used, label: "{name} Hit", description: "The stab has just slowed the attacks of the attacker." } })],
  "114:E": [
    afterCast(() => attackDamage, { label: "First Attack", replaces: true, type: "physical", within: "BuffDuration" }),
    afterCast((context) => product(attackDamage, context.value("AttackTwoPercentTAD")), { label: "Second Attack", replaces: true, onlyLast: true, type: "physical", gives: /next (two) Attacks/, within: "BuffDuration", attackSpeed: "ASPercent" }),
  ],
  "114:R": [handled("Turn on \"Hits a vital\" for every hit on one of the four Vitals.")],
  "117:E": [guard("TotalShield", { setting: used, lasts: "ShieldDuration" })],
  "119:Q": [afterCast("TotalDamage", { max: /hold (two) Spinning/, within: "AxeDuration", returns: { label: "Catches the axe", startsOn: true } })],
  "119:W": [gain("attackSpeed", "Temp_AS", { on: ["cast:W"], within: "Temp_ASDuration" })],
  "120:W": [...(["armor", "magicResist"] as const).map((key) => gain(key, "ResistAmount", { within: "BuffDuration", setting: used }))],
  "121:R": [aside("It only turns invisible. Turn on \"Unseen by the target\" on the attack that follows.")],
  "122:E": [gain("percentArmorPen", "PassivePercentArmorPen"), aside("The pull itself deals no damage.")],
  "126:W": [afterCast("spell.JayceHyperCharge:ActualDamage", { label: "Hyper Charge", type: "physical", replaces: true, critical: true, gives: "spell.JayceHyperCharge:NumAttacks", within: "spell.JayceHyperCharge:Duration", attackSpeed: "spell.JayceHyperCharge:PercentIncreasedAS", castWhen: [picked("form", "cannon")] })],
  // The dash replaces the attack. A critical strike adds what it would add to a plain attack.
  "120:E": [
    remember("chargePercent", "distance", "Distance"),
    afterCast((context) => sum(
      { type: "between", from: context.value("MinDamage"), to: context.value("MaxDamage"), position: product(state("distance"), literal(0.01)), scale: "distance" },
      criticalPart,
    ), { type: "physical", replaces: true, within: "Duration" }),
  ],
  "126:R": [
    afterwards(custom((context) => {
      const label = `${context.name} Resistance Reduction`;
      return { summary: `${label}: the next attack in Cannon Stance lowers armor and magic resist`, template: "resistance-modifier", triggers: [
        ...at(context, "cannon", ["cast:R"], 10, [{ type: "set-state", key: "cannon", value: literal(1), label: `${context.name} Active` }], [picked("form", "cannon")]),
        ...at(context, "cannon-attack", ["attack"], 12, [
          ...(["armor", "magicResist"] as const).map((stat) => ({ type: "resistance-modifier" as const, key: `shred-${stat}`, stat, mode: "percent-reduction" as const, formula: context.value("RangedFormShred"), duration: context.time("ShredDuration"), label })),
          { type: "consume-state", key: "cannon", label: `${context.name} Used` },
        ], [active("cannon")]),
      ] };
    })),
    afterCast("Damage", { label: "Hammer Stance", type: "magic", castWhen: [notPicked("form", "cannon")], endedBy: [{ on: "cast:R", when: [picked("form", "cannon")] }] }),
    ...(["armor", "magicResist"] as const).map((key) => gain(key, "Resists", { setting: { label: "Hammer Stance", description: "Fights with the hammer.", defensive: true } })),
  ],
  "127:R": [untouchable("SelfCastDuration", { ...used, description: "Cast on herself just before the combo starts." })],
  "131:E": [markRefresh("E", [{ on: "Q", lasts: "spell.DianaQ:MoonlightDuration" }], "E")],
  "136:W": [
    custom((context) => ({ summary: `${context.name} Flight: Breath of Light deals more flat damage while flying`, template: "conditional-amplifier",
      parameters: [{ on: ["Q"], definition: { id: "passiveFlying", type: "boolean", label: "While flying", defaultValue: false } }],
      triggers: at(context, "flight", ["Q"], 10, [{ type: "set-state", key: "flight", value: context.value("TrueDamageBonus"), label: `${context.name} Active` }], [picked("passiveFlying")]) })),
    byRank("Q", 5, custom((context) => {
      const formula = product(context.value("spell.AurelionSolQ:DamagePerSecond"), chosen("hits", 1), state("flight"));
      return { summary: `${context.name} Breath: the extra damage while flying`, template: "conditional-amplifier", triggers: at(context, "flight-breath", ["Q"], 20, [{ ...context.hit(context.name, "magic", formula), formulaLabel: "a share of the damage per second of Breath of Light" } as never, { type: "consume-state", key: "flight", label: `${context.name} Counted` }], [active("flight")]) };
    })),
  ],
  "141:E": [aside("It only changes move speed and restores health.")],
  "142:E": [recharge(["E"], cooldownShare("E", "CooldownRefresh"), { on: ["E"], says: "E is ready sooner after a hit" }), sleep({ after: "DrowsyDuration", lasts: "SleepDuration", most: "BreakDamageTooltip", magicResist: "PercentPen", lingers: "BrittleLinger" })],
  "145:W": [recharge(["W"], cooldownShare("W", "Effect3Amount"), { on: ["W"], when: [picked("passiveEvolved")], says: "W is ready sooner after a hit once it is evolved" })],
  "145:E": [gain("attackSpeed", "Effect5Amount", { on: ["cast:E"], within: "Effect2Amount" }), recharge(["E"], "Effect4Amount")],
  "145:R": [guard("RCalculatedShieldValue", { setting: used, lasts: "RShieldDuration" })],
  "147:W": [guard("ShieldValueSeraphine", { setting: used, lasts: "ShieldDuration" })],
  "150:W": [everyHits("MiniTotalDamage + MiniPercentHPDamage%max", { label: "Hyper", on: ["attack", "Q", "E", "R"], need: /Every (third) Attack/i, within: "MiniMarkDuration", when: (context) => [notPicked(`${context.key.replace(/W$/, "P")}:MegaGnar`)] })],
  "164:E": [gain("attackSpeed", "ASBuff", { on: ["cast:E"], within: "ASDuration" })],
  "164:R": [during("RDuration", bonus("RPercentCurrentHPDamage%current"))],
  "201:W": (["GrantedBraumArmor", "GrantedBraumMR"] as const).map((value, index) => gain(index ? "magicResist" : "armor", value, { within: "Duration", setting: used })),
  "201:E": [
    avoid("first hit", "ShieldHoldDuration", { ...used, description: "Faces the attacker with the shield raised. The first hit deals no damage, and later ones deal less." }),
    multiplier("ShieldFacingDRAmount", { applies: "taken", reduces: true, within: "ShieldHoldDuration", setting: { ...used, description: "Faces the attacker with the shield raised. The first hit deals no damage, and later ones deal less." } }),
  ],
  "203:Q": [
    gain("attackSpeed", "TotalQAttackSpeed", { on: ["cast:Q"], within: "BaseASDuration" }),
    during([{ on: "cast:W", lasts: "spell.KindredW:ZoneDuration" }], recharge(["Q"], (context) => sum(cooldownOf("Q"), negative("CDNewValue")(context)), { on: ["cast:Q"], says: "Q has a shorter cooldown inside Wolf's Frenzy" })),
  ],
  "221:E": [during("BuffDuration", bonus("BonusDamageTotal", { on: ["Q"], label: "Lightning Rounds" })), recharge(["E"], "CDReductionPerHit", { on: ["Q"] })],
  "221:Q": [gain("attackDamage", (context) => {
    // The bonus attack speed that reaches the cap. What her ultimate adds does not count.
    const needed = (context.number("AttackSpeedCap") - context.number("pet.Zeri:AttackSpeed")) / context.number("pet.Zeri:AttackSpeedRatio");
    const excess = sum(stat("bonusAttackSpeed"), product(state("overcharged"), literal(-context.number("spell.ZeriR:BaseASPercent"))), literal(-needed));
    return product(context.value("ExcessAttackSpeedToADMult"), literal(100), { type: "max", nodes: [literal(0), excess] });
  }, { last: true, label: "Excess Attack Speed" })],
  "221:R": [gain("attackSpeed", "BaseASPercent", { on: ["R"], within: "RDuration", longer: { state: "overcharged", on: ["ability"], by: (context) => context.value("DurationIncreasePerHit") } }),
    custom((context) => ({ summary: `${context.name} Duration: abilities and fully charged attacks make it last longer`, template: "timed-stat-modifier", triggers: at(context, "charged-longer", ["attack"], 15, [
      { type: "extend-state", key: "overcharged", scope: "participant", duration: context.value("DurationIncreasePerHit"), atMost: context.time("RDuration"), label: `${context.name} Extended` },
    ], [picked("passiveFullyCharged")]) }))],
  "222:Q": [
    bonus(beyondAttack("RocketDamage"), { type: "physical", critical: true, option: "Rocket launcher" }),
    // The first stack is worth more than each later one.
    gain("attackSpeed", (context) => {
      const later = literal(laterStackShare["champion:222:Q"].share);
      const stacked = (count: FormulaNode) => sum(literal(1), product(sum(count, literal(-1)), later));
      const full = 1 + (context.number("MinigunAttackSpeedStacks") - 1) * laterStackShare["champion:222:Q"].share;
      return product(context.value("MinigunAttackSpeedMax"), stacked(state("minigun")), literal(1 / full));
    }, { label: "Minigun", whileState: "minigun" }),
    custom((context) => ({ summary: "Minigun Stacks: every attack without the rocket launcher adds one", template: "timed-stat-modifier", triggers: at(context, "minigun", ["attack"], 12, [
      { type: "increment-state", key: "minigun", amount: literal(1), maximum: literal(context.number("MinigunAttackSpeedStacks")), duration: context.time("MinigunAttackSpeedDuration"), label: "Minigun Stacks" },
    ], [notPicked("passiveRocketLauncher")]) })),
    aside("The rocket launcher also lowers attack speed. That changes no damage, because every step has its own time."),
  ],
  "223:W": [recharge(["W"], cooldownShare("W", "ChampRefund"), { on: ["W"], says: "W is ready sooner after a hit" })],
  "223:E": [enter("Thick Skin", "Stored grey health that is turned into a shield at the start of the combo.", { id: "GreyHealth", step: 10, defensive: true }), guard((context) => entered(context, "GreyHealth"), { lasts: "ShieldDuration" })],
  "233:Q": [...(["armor", "magicResist"] as const).map((key) => afterwards(shred(key, "ShredPercent", "ShredDuration", { on: ["Q"] })))],
  "233:W": [
    gain("attackSpeed", "BerserkAS", { whileState: "blood-frenzy" }),
    // Her ultimate starts the same frenzy, and that one lasts until she or the target dies.
    custom((context) => {
      const frenzy = (duration?: FormulaNode): EffectOperation => ({ type: "set-state", key: "blood-frenzy", value: literal(1), ...(duration ? { duration } : {}), label: `${context.name} Active` });
      return { summary: `${context.name}: starts with W, and with R for the rest of the fight`, template: "timed-stat-modifier", triggers: [
        ...at(context, "frenzy", ["cast:W"], 12, [frenzy(context.time("BerserkDuration"))], [notPicked("cast", "recast"), { type: "state-inactive", key: "hunting" }]),
        ...at(context, "hunt", ["cast:R"], 12, [frenzy(), { type: "set-state", key: "hunting", value: literal(1), label: `${context.name} Until Death` }], [{ type: "hit", value: true }]),
      ] };
    }),
    afterCast((context) => sum(beyondAttack("TotalAttackBonusDamage")(context), context.value("TotalAttackPercentMissingHealth%missing")), { label: "Snack Attack", type: "physical", within: "BerserkDuration", castWhen: [picked("cast", "recast")] }),
    aside("The damage around the target only hits other enemies."),
  ],
  "233:R": [...(["armor", "magicResist"] as const).map((key) => gain(key, "TotalResists", { setting: used }))],
  "235:Q": [recharge(["Q"], "CDReductionOnHit")],
  "235:R": [guard("TotalShield", { setting: used, lasts: "ShieldDuration" })],
  "236:E": [aside("It only dashes. The empowered attack that follows belongs to the passive.")],
  "238:E": [recharge(["W"], "ShadowHitCDR", { on: ["E"] })],
  "238:R": [repeatDealt("RDamageAmp", "physical")],
  "240:W": [
    gain("attackSpeed", "AttackSpeed", { whileState: "stacks-fourthhit" }),
    everyHits("BaseFlatDamage + PercentDamage%max", { label: "Fourth Hit", need: /for (four) Attacks/, within: "ActiveDuration", fixed: true, cooldown: "WCooldown" }),
    custom((context) => ({ summary: `${context.name} Cooldown: attacks bring it back sooner`, template: "cooldown-modifier", triggers: at(context, "refund", ["attack"], 9, [
      { type: "extend-state", key: "stacks-fourthhit-cooldown", scope: "participant", duration: product(context.value("ChampCooldownRefund"), literal(-1)), label: `${context.name} Cooldown` },
    ], [{ type: "state-active", key: "stacks-fourthhit-cooldown", scope: "participant" }]) })),
  ],
  "245:W": [bonus("MissingHealthPercent%missing", { below: "BelowHealthThreshold" }), guard("TotalShield", { setting: used })],
  "245:E": [afterCast("TotalDamage", { within: "BuffDuration" })],
  "246:W": [custom((context) => {
    const damage = context.hit(context.name, "magic", context.value("OnHitDamage"));
    const enchant = { type: "set-state" as const, key: "enchanted", value: literal(1), label: `${context.name} Active` };
    const setting = `${context.key}:enchanted`;
    return {
      summary: `${context.name}: ${"formulaLabel" in damage ? damage.formulaLabel : ""} magic damage on attacks and basic abilities with an enchanted weapon, and bonus attack speed`, template: "timed-on-hit",
      inputs: [{ id: setting, type: "boolean", label: "Enchanted weapon", description: "Holds an element at the start of the combo.", defaultValue: false, side: "attacker" }],
      triggers: [
        { id: `${context.key}:enchanted-start`, event: "scenario-start", priority: 10, conditions: [picked(setting)], operations: [enchant] },
        { id: `${context.key}:enchanted-speed`, event: "scenario-start", priority: 11, conditions: [], operations: [{ type: "stat-modifier", key: "enchanted", stat: "attackSpeed", mode: "percent", formula: context.value("AttackSpeed"), activeWhileState: "enchanted", label: `${context.name} Attack Speed` }] },
        ...at(context, "enchant", ["cast:W"], 10, [enchant]),
        ...at(context, "enchanted-hit", ["onHit", "Q", "E"], 20, [damage], [active("enchanted")]),
        ...at(context, "enchantment-used", ["Q"], 30, [{ type: "consume-state", key: "enchanted", label: `${context.name} Used` }], [active("enchanted")]),
      ],
    };
  })],
  "254:W": [
    everyHits("TotalDamageTooltip%max", { need: /Every (\d)rd Attack/i, within: "MarkerBuffDuration" }),
    ...[shred("armor", "ShredAmount", "SharedBuffsDuration", { on: ["attack"], when: thirdHit }), gain("attackSpeed", "AttackSpeed", { on: ["attack"], within: "SharedBuffsDuration", when: thirdHit })].map(afterwards),
  ],
  "254:E": [afterCast(beyondAttack("TotalDamageTooltip"), { type: "physical", within: "AttackBuffDuration" })],
  "266:R": [gain("attackDamage", "RTotalADAmp", { mode: "percent", on: ["cast:R"], within: "RDuration" })],
  "267:E": [afterCast("TotalDamage", { gives: "HitCount", within: "BuffDuration", usedBy: ["attack", "ability"] })],
  "268:W": [
    // Every soldier after the first deals a share of the damage.
    replaceAttack((context) => [{ damageType: "magic", formula: product(context.value("TotalDamage"), sum(literal(1), product(sum(chosen("sandSoldiers", 1), literal(-1)), literal(context.number("SubsequentDamageMod") / 100)))) }], {
      option: "Sand Soldier attacks", onHit: "OnHitMultiplier", parameters: () => [{ id: "sandSoldiers", type: "number", label: "Sand Soldiers that hit", min: 1, max: 5, step: 1, defaultValue: 1 }],
    }),
  ],
  "268:E": [guard("TotalShield", { setting: used, lasts: "ShieldDuration" })],
  "350:W": [aside("It only attaches to an ally, who gets the benefits.")],
  "350:E": [gain("attackSpeed", "TotalAttackSpeed", { on: ["cast:E"], within: "MSDuration" }), guard("TotalShielding", { setting: used })],
  "360:E": [gain("attackSpeed", "BonusAttackSpeed", { on: ["cast:E"], within: "AttackSpeedDuration" })],
  "412:Q": [recharge(["Q"], "HitBonusCooldown", { on: ["Q"] })],
  "412:W": [guard("TotalShield", { setting: used, lasts: "ShieldDuration" })],
  "420:W": [
    afterCast((context) => ({ type: "max", nodes: [context.value("WMinDamage"), context.value("HealthPercentTotal%max")] }), { type: "physical", within: "BuffDuration" }),
    handled("Set the number of Tentacle slams on the attack that follows."),
  ],
  "421:Q": [afterCast("TotalDamageTooltip", { gives: /next (\d) Attacks/, within: "BuffDuration", refreshes: true, critical: true, attackSpeed: "AttackSpeed", castWhen: [notPicked("form", "burrowed")] })],
  "420:R": [during("Duration", recharge(["W"], (context) => sum(cooldownOf("W"), negative("spell.IllaoiW:CooldownDuringR")(context)), { on: ["cast:W"], says: "W has a short fixed cooldown after Leap of Faith" }))],
  "421:R": [recharge(["E"], cooldownShare("E"), { on: ["R"], says: "E is ready again" })],
  "427:R": [
    summon({
      key: "daisy", label: "Daisy", type: "physical", damage: (context) => context.value("TotalDaisyAD"), lasts: "DaisyDuration", basic: true, onHit: () => literal(1),
      rate: (context) => product(context.value("pet.ivernminion:AttackSpeed"), sum(literal(1), product(context.value("!DaisyAS"), literal(0.01)))),
    }),
    // Every third attack is a shockwave instead, but not again within its cooldown.
    custom((context) => {
      const damage = context.value("TotalShockwaveDamage");
      return { summary: `Daisy Smash: ${describeFormula(damage)} on every third attack`, template: "stacking-proc", triggers: [
        ...at(context, "slam-count", ["summon"], 10, [{ type: "increment-state", key: "slam", amount: literal(1), maximum: literal(3), label: "Daisy Smash Stacks" }]),
        ...at(context, "slam", ["summon"], 20, [
          { type: "replace-attack", label: "Daisy Smash", formulaLabel: "The shockwave takes the place of the attack", parts: [], withoutOnHit: true }, context.hit("Daisy Smash", "magic", damage),
          { type: "consume-state", key: "slam", label: "Daisy Smash Used" }, { type: "set-state", key: "slam-wait", value: literal(1), duration: context.time("ShockwaveCD"), label: "Daisy Smash Cooldown" },
        ], [{ type: "state-value", key: "slam", operator: "gte", value: 3 }, { type: "state-inactive", key: "slam-wait" }]),
      ] };
    }),
  ],
  "427:W": [bonus("TotalDamage", { option: "In brush" })],
  "427:E": [guard("TotalShield", { setting: used, lasts: "ShieldDuration" })],
  "429:W": [bonus("MaxHealthDamage%max", { option: "Oathsworn attacked it too", cooldown: "PerTargetCooldown" })],
  "497:E": [aside("It can only shield an ally.")],
  "498:W": [
    gain("attackSpeed", "WAttackSpeedAmount", { on: ["cast:W"], within: "WAttackSpeedDuration" }),
    during("WAttackSpeedDuration", bonus((context) => product(attackDamage, context.value("BonusDamagePercent")), { label: "Second Blade", type: "physical", critical: true })),
  ],
  "517:R": [handled("Casts the ultimate of the target, or of the champion chosen on the combo step, with the thief's own stats and rank.")],
  "518:W": [everyHits("PassiveBonusDamageCalc", { need: /Every (\d)rd Attack/i }), aside("The clone deals no damage.")],
  "523:R": [afterCast("CalibrumRMarkBonusDamage", { label: "Stronger Calibrum Mark", type: "physical", within: "spell.ApheliosCalibrumQ:MarkDuration", castWhen: ["severum", "gravitum", "infernum", "crescendum"].map((weapon) => notPicked("weapon", weapon)) })],
  "523:E": [aside("It only shows which weapon comes next.")],
  "526:W": [
    afterCast("FlipDamage", { label: "Mount Up", type: "magic", within: "MountUpSpeedDuration", castWhen: [picked("form", "mount")] }),
    gain("attackSpeed", "DismountedASBoost", { whileState: "dismounted" }),
    custom((context) => ({ summary: "Armored Form: starts with Crash Down and ends with Mount Up", template: "timed-stat-modifier", triggers: [
      ...at(context, "dismount", ["cast:W"], 10, [{ type: "set-state", key: "dismounted", value: literal(1), label: "Armored Form Active" }], [notPicked("form", "mount")]),
      ...at(context, "mount", ["cast:W"], 10, [{ type: "consume-state", key: "dismounted", label: "Armored Form Ended" }], [picked("form", "mount")]),
    ] })),
    guard("Shield", { setting: used }),
    ...(["armor", "magicResist"] as const).map((key) => gain(key, "ResistanceIncrease", { mode: "percent", setting: used })),
  ],
  "555:R": [inWords("an amount by level, bonus attack damage and lethality", finisher((context) => {
    const limit = context.value("RDamage");
    // Checked before the weaker damage lands: the kill needs the target to be below the amount at the cast.
    const below = product(sum(limit, { type: "target-stat", key: "currentHealth", coefficient: -1 }), literal(Number.MAX_SAFE_INTEGER));
    return { type: "min", nodes: [limit, { type: "max", nodes: [literal(0), below] }] };
  }, { on: ["R"] }))],
  "711:W": [guard("ShieldCalc", { setting: used, lasts: "ShieldDuration" })],
  "799:R": [gain("percentArmorPen", "Armor_Penetration")],
  "800:Q": [recharge(["Q"], () => ({ type: "level-interpolation", start: melRefund.first, end: melRefund.last }), { on: ["Q"] })],
  "800:W": [guard("TotalShield", { setting: used, lasts: "BuffDuration" }), handled("When Mel is the target, set the steps whose projectile she stops to a miss.")],
  "804:Q": [
    bonus("Calc_Passive_Damage", { on: ["onHit"], label: "Passive" }),
    ...([["cast:Q", "Buff_Duration"], ["cast:R", "spell.YunaraR:Buff_Duration"]] as const).map(([on, within]) => gain("attackSpeed", "Calc_Attack_Speed", { on: [on], within })),
    during([{ on: "cast:Q", lasts: "Buff_Duration" }, { on: "cast:R", lasts: "spell.YunaraR:Buff_Duration" }], bonus("Calc_Damage", { on: ["onHit"], label: "Unleashed" })),
    aside("The spread only hits other enemies."),
  ],
  "805:W": [gain("attackSpeed", "AttackSpeed", { on: ["cast:W"], within: "BaseDuration" }), aside("The rest only costs and restores his own health.")],
  "805:R": [enter("Sealed champions", "Champions sealed with Purgatory during the game."), finisher((context) => product(context.value("{6c540a3a}"), targetMaxHealth), { on: ["R"], lasts: "Duration" })],
  "876:R": [
    afterCast("TotalDamage", { within: "DrowsyDuration + SleepDuration", readyAfter: "DrowsyDuration", usedBy: ["attack", "ability"] }),
    handled("The target only sleeps after being drowsy, so the hit that wakes it has to come that much later."),
  ],
  "887:W": (["armor", "magicResist"] as const).map((key) => gain(key, "TotalResists", { within: "ZoneDuration", setting: used })),
  "888:E": [guard("ShieldCalc", { setting: used, lasts: "ShieldDuration" })],
  "893:W": [aside("It only turns invisible and changes move speed.")],
  "895:Q": [gain("percentArmorPen", "CritArmorPen"), gain("attackSpeed", "BonusAttackSpeedCalc", { on: ["Q"], within: "BuffDuration" })],
  "895:W": [avoid("attacks", "BaseDuration", used), multiplier("MagicDamageReduction", { applies: "taken", reduces: true, damage: "magic", within: "BaseDuration", setting: used })],
  "897:Q": [recharge(["Q"], cooldownShare("Q", "RCooldownReduction"), { on: ["cast:Q"], when: [picked("passiveAllOut")], says: "Q has a shorter cooldown during All Out" }),
    // Two hits ready the shockwave. All Out takes those stacks away and makes Q ready at once in return.
    custom((context) => {
      const ready: EffectCondition = { type: "state-value", key: "strikes", operator: "gte", value: 2 };
      const clear = (key: string): EffectOperation => ({ type: "consume-state", key, label: `${context.name} Stacks Used` });
      return {
        summary: `${context.name} Cooldown: ready at once when All Out starts with 2 stacks`, template: "cooldown-modifier",
        triggers: [
          ...at(context, "shockwave-over", ["cast:Q"], 9, [clear("shockwave")], [{ type: "state-active", key: "shockwave" }]),
          ...at(context, "shockwave", ["cast:Q"], 10, [clear("strikes"), { type: "set-state", key: "shockwave", value: literal(1), label: `${context.name} Shockwave` }], [ready]),
          ...at(context, "strike", ["Q"], 10, [{ type: "increment-state", key: "strikes", amount: literal(1), maximum: literal(2), duration: context.time("RecastWindow"), label: `${context.name} Stacks` }], [{ type: "state-inactive", key: "shockwave" }]),
          ...at(context, "all-out", ["cast:R"], 10, [{ type: "cooldown-modifier", sourceId: context.key, mode: "at-most", formula: literal(0), label: `${context.name} Ready` }], [ready]),
          ...at(context, "all-out-stacks", ["cast:R"], 11, [clear("strikes")], [{ type: "state-active", key: "strikes" }]),
        ],
      };
    }),
  ],
  "897:E": [guard("TotalShield", { setting: used, lasts: "ShieldDuration" })],
  "902:E": [guard("ShieldCalc", { setting: used, lasts: "MoveSpeedDuration" }), guard("ShieldCalc", { setting: { ...used, label: "{name} Second Charge", description: "Used both charges, which gives a second shield." }, lasts: "MoveSpeedDuration" })],
  "904:Q": [
    afterCast("InitialDamage", { within: "RecastWindow", onHitAgain: true, castWhen: [notPicked("cast", "recast")] }),
    afterCast("SecondHitDamage", { label: "Recast", within: "RecastWindow", castWhen: [picked("cast", "recast")] }),
  ],
  "904:R": [gain("percentArmorPen", "ArmorPen"), multiplier("DamageReduction", { applies: "taken", reduces: true, setting: { label: "{name}", description: "Is casting it while the combo lands.", defensive: true } })],
  "910:W": [
    afterCast("Tooltip_WEOnHitDamage", { label: "Stirring Lights", gives: /next (three) Abilities/i, within: "spell.HweiWE:Duration", usedBy: ["attack", "ability"], castWhen: [notPicked("spell", "WQ"), notPicked("spell", "WW")] }),
    guard("Tooltip_WWShieldAmount", { setting: { label: "Pool of Reflection", description: "Has stood in the pool for its whole duration.", defensive: true }, lasts: "spell.HweiWW:ShieldDuration" }),
  ],
  "950:W": [gain("attackDamage", "BonusAD", { on: ["cast:W"], within: "Duration" }), aside("Set the number of packmates on the champion.")],
  "950:R": [guard("spell.NaafiriW:ShieldTotal", { setting: { ...used, description: "Cast it a second time, just before the combo starts." }, lasts: "spell.NaafiriW:ShieldDuration" })],
  "1:R": [gain("percentMagicPen", "RPercentPenBuff"), aside("Tibbers' health and resistances only protect Tibbers.")],
  "10:E": [bonus("EPassiveTotalDamage", { on: ["onHit"], label: "Passive" }), afterCast("ActiveTotalExecuteDamage%missing", { within: "BuffDuration" })],
  "106:E": [guard("ShieldValue", { setting: { ...used, description: "Has just been hit by the own lightning bolt." }, lasts: "ShieldDuration" })],
  "107:W": [aside("Besides the damage it only restores health and removes crowd control.")],
  "11:Q": [recharge(["Q"], "BaseBasicAttackCDR|BasicAttackCDR")],
  "119:R": [
    enter("League of Draven stacks", "Stacks at the start of the combo."),
    finisher((context) => context.value("RPassiveTrueDamage"), { label: "Execute", on: ["R"] }),
  ],
  "12:E": [afterCast("AttackBonusDamage", { within: wikiDurations["champion:12:E"].seconds, castWhen: [notPicked("fullStacks", false)] })],
  "120:Q": [recharge(["Q"], "RampageCooldownReduction", { on: ["cast:Q"], times: () => chosen("stacks", 0) })],
  "122:R": [afterKill],
  "131:W": [guard("ShieldValue", { setting: used, lasts: "ShieldDuration" }), guard("ShieldValue", { setting: { ...used, label: "{name} Second Shield", description: "All spheres have also exploded, which gives a second shield." }, lasts: "ShieldDuration" })],
  "134:R": [
    ...([undefined, "champion:134:P:AllSplintersCollected"] as const).map((other) => finisher((context) => product(literal(context.number("UpgradeExecuteThreshold")), targetMaxHealth), {
      label: other ? "Execute With All Splinters" : "Execute", on: ["R"], ...(other ? { when: [picked(other)] } : { setting: { label: "{name} Upgrade", description: "Has enough Splinters of Wrath for the upgraded ultimate.", offensive: true } }),
    })),
    custom((context) => ({ summary: `${context.name} Haste: Dark Sphere is ready sooner`, template: "cooldown-modifier", triggers: at(context, "haste", ["cast:Q"], 15, [
      { type: "cooldown-modifier", sourceId: "champion:134:Q", mode: "haste", formula: context.value("TOOLTIPONLYTotalQHaste"), label: `${context.name} Haste` },
    ], [{ type: "rank-at-least", sourceId: "R", value: 1 }]) })),
  ],
  "136:Q": [handled("Enter the Stardust on the champion. The breath adds its share of max health for it.")],
  "14:W": [
    enter("Max health from kills", "Bonus max health collected during the game."),
    gain("maxHealth", (context) => context.collected), guard("TotalShield", { setting: used, lasts: "ShieldDuration" }),
  ],
  "141:R": [handled("As Shadow Assassin it also starts the bonus damage of the passive again. Turn on \"Shadow Assassin\" on the champion.")],
  "150:Q": [
    recharge(["Q"], "MiniCDRefund", { on: ["cast:Q"], share: true, option: "Catches it", when: [notPicked("mega")] }),
    recharge(["Q"], "MegaCDRefund", { on: ["cast:Q"], share: true, option: "Catches it", when: [picked("mega")] }),
  ],
  "150:E": [gain("attackSpeed", "MinibAS", { on: ["cast:E"], within: "MiniASDuration", when: [notPicked("mega")] })],
  "150:R": [aside("The passive part only changes move speed.")],
  "154:Q": [afterCast("TotalDamage", { label: "Second Strike", replaces: true, withoutOnHit: true, within: "TetherDuration" }), aside("The slam needs a second enemy.")],
  "154:W": [recharge(["W"], "RefundOnBlobPickup", { on: ["cast:W"], count: { label: "Goo absorbed", max: 4 } })],
  "157:E": [cooldown("PerTargetCooldown")],
  "163:Q": [recharge(["Q"], "WorkedGroundCDR", { on: ["cast:Q"], share: true, when: [picked("workedGround")] })],
  "164:Q": [
    // Both attacks cannot crit, so the plain attack is part of the replaced damage.
    afterCast((context) => sum(attackDamage, context.value("BonusDamage")), { label: "First Attack", replaces: true, type: "physical", within: "QTotalRecastTime", castWhen: [notPicked("cast", "early"), notPicked("cast", "recast")] }),
    afterCast((context) => sum(attackDamage, context.value("BonusDamage")), { label: "Early Second Attack", replaces: true, type: "physical", within: "Q2Duration", castWhen: [picked("cast", "early")] }),
    afterCast(null, { label: "Charged Attack", within: "Q2Duration", castWhen: [picked("cast", "recast")], parts: (context) => {
      const converted = context.value("DamageConversionPercentage");
      const whole = sum(attackDamage, context.value("EmpoweredBonusDamage"));
      return [{ damageType: "physical", formula: product(whole, sum(literal(1), product(converted, literal(-1)))) }, { damageType: "true", formula: product(whole, converted) }];
    } }),
  ],
  "18:E": [aside("The passive part only hits enemies around a target that dies.")],
  "20:R": [guard("TotalShieldAmount", { setting: { ...used, description: "Has just started the channel." }, lasts: "ChannelDuration" })],
  "200:Q": [direction("Any that is ready", "Every direction has a cooldown of its own")],
  "200:W": [direction("That of the last dash", "A hit makes one direction of Void Surge ready again")],
  "200:E": [reduction("DRPercent", "TotalDuration")],
  "200:R": [
    custom((context) => {
      const mark = { type: "increment-state" as const, key: "banquet", amount: literal(1), duration: context.time("RPassiveStackDuration"), label: `${context.name} Stacks` };
      const single = context.hit(context.name, "true", context.value("FinalOnHitDamage"));
      return { summary: `${context.name}: ${"formulaLabel" in single ? single.formulaLabel : ""} true damage for every earlier hit on the target`, template: "stacking-proc", triggers: [
        ...at(context, "banquet", ["onHit"], 20, [{ ...single, formula: product(context.value("FinalOnHitDamage"), state("banquet")) } as never], [active("banquet")]),
        ...at(context, "banquet-mark", ["onHit"], 21, [mark]),
      ] };
    }),
    gain("maxHealth", "MaxHealthOnDevour", { label: "True Form", setting: trueForm }), gain("attackSpeed", "TotalASMod", { label: "True Form", setting: trueForm }),
    ...([["maxHealth", "MaxHealthOnDevour"], ["attackSpeed", "TotalASMod"]] as const).map(([key, value]) => gain(key, value, { label: "True Form Cast", on: ["cast:R"], within: "SteroidDuration", when: [notPicked("champion:200:R:TrueForm")] })),
  ],
  "202:R": [aside("Besides the damage it only slows.")],
  "203:W": [aside("The passive part only restores health.")],
  "223:R": [cooldown("DataCooldown"), aside("The shield is only for a swallowed ally.")],
  "233:E": [reduction("DRPercent", /Health over (\d+) second/)],
  "234:Q": [
    bonus((context) => between({ type: "max", nodes: [context.value("TotalPercentHealthOnHit%current"), context.value("MinDamageOnHit")] }, { type: "max", nodes: [context.value("=HealthCritDamage%current"), context.value("MinDamageOnHit")] }, critShare, "critical strike"), { on: ["onHit"], label: "Passive", type: "physical" }),
    custom((context) => {
      const strike = context.hit(`${context.name} Second Strike`, "physical", context.value("SecondAttackDamage"), true);
      return { summary: `${context.name} Second Strike: ${"formulaLabel" in strike ? strike.formulaLabel : ""} on the first attack after an ability`, template: "mark-and-consume", triggers: [
        ...at(context, "mark", ["ability"], 10, [{ type: "set-state", key: "marked", value: literal(1), duration: context.time("MarkDuration"), label: `${context.name} Mark` }]),
        ...at(context, "second-strike", ["attack"], 20, [strike, { type: "repeat-on-hit", label: `${context.name} Second Strike On-Hit` }, { type: "consume-state", key: "marked", label: `${context.name} Mark Used` }], [active("marked")]),
      ] };
    }),
  ],
  "24:E": [
    avoid("attacks", "DodgeDuration", { ...used, description: "Is in the stance at the start of the combo, so attacks deal no damage." }),
    reduction("AoEDamageReduction", "DodgeDuration", { setting: { label: "{name} Against Areas", description: "Is in the stance, and the attacker only uses abilities that hit an area. Those deal less damage." } }),
  ],
  "24:R": [
    custom((context) => ({ summary: `${context.name} Active: every second attack counts instead of every third`, template: "limited-attack-state", triggers: at(context, "lantern", ["cast:R"], 10, [{ type: "set-state", key: "lantern", value: literal(1), duration: context.time("Duration"), label: `${context.name} Active` }], [{ type: "hit", value: true }]) })),
    everyHits("OnHitDamage", { need: /Every (third) Attack/i, within: "PassiveFallOffTime", when: [inactive("lantern")] }),
    everyHits("OnHitDamage", { label: "Active", need: /every (second) Attack/i, within: "PassiveFallOffTime", when: [active("lantern")] }),
    gain("armor", "BaseArmor", { within: "Duration", setting: used }), gain("magicResist", "BaseMR", { within: "Duration", setting: used }),
  ],
  "240:R": [guard("MaximumShield", { setting: { ...used, description: "Has just finished the charge with the whole shield." }, lasts: /for (\d) seconds after/ })],
  "25:W": [
    recharge(["W"], "CDRefundPercent", { share: true, on: ["W"], times: (context) => product(chosen("hits", context.number("WDuration")), per(context, "TickRate")) }),
    recharge(["W"], "CDRefundPercent", { share: true, on: ["Q", "R"] }),
  ],
  "28:Q": [custom((context) => {
    const damage = context.hit(context.name, "magic", context.value("TotalBonusDamage"));
    const label = "formulaLabel" in damage ? damage.formulaLabel : "";
    const spikes: FormulaNode = { type: "min", nodes: [state("spiked"), chosen("spikes", 0)] };
    return { summary: `${context.name} Mark: ${label} for each of the next three attacks or abilities`, template: "mark-and-consume", triggers: [
      ...at(context, "spiked", ["Q"], 10, [{ type: "set-state", key: "spiked", value: literal(context.number(/next (\d) Attacks/)), duration: context.time("Effect9Amount"), label: `${context.name} Marks` }]),
      // The recast spikes belong to the same combo step and use marks as well.
      ...at(context, "spiked-recast", ["Q"], 20, [{ ...damage, formula: product(context.value("TotalBonusDamage"), spikes) } as never, { type: "decrement-state", key: "spiked", amount: spikes, label: `${context.name} Marks Used` }], [{ type: "parameter", key: "spikes", operator: "gte", value: 1 }]),
      ...at(context, "spiked-hit", ["attack", "E", "R"], 20, [damage, { type: "decrement-state", key: "spiked", amount: literal(1), label: `${context.name} Mark Used` }], [active("spiked")]),
    ] };
  })],
  "28:E": [handled("Turn on \"Empowered\" for the version from Demon Shade.")],
  "28:R": [custom((context) => ({ summary: `${context.name} Cooldown: Demon Shade returns and readies Whiplash`, template: "cooldown-modifier", triggers: at(context, "shade", ["cast:R"], 15, [
    { type: "cooldown-modifier", sourceId: "champion:28:E", mode: "at-most", formula: context.value("PassiveReset"), label: "Whiplash Ready" },
  ]) }))],
  "3:W": [
    guard("TotalPassiveShield", { against: "magic", setting: { label: "{name} Magic Shield", description: "Has not taken damage recently.", startsOn: true } }),
    reduction("MagicDamageReduction", "MaxChargeDuration", { damage: "magic" }), reduction("PhysicalDamageReduction", "MaxChargeDuration", { damage: "physical" }),
  ],
  "30:E": [aside("The passive part only restores mana.")],
  "35:R": [
    summon({
      key: "clone", label: "Clone", type: "physical", damage: (context) => product(context.value("CloneAADamagePercent"), attackDamage), rate: () => stat("attackSpeed"), lasts: () => chosen("seconds", 0), copies: true, onHit: (context) => context.value("CloneAADamagePercent"),
    }),
    summon({ key: "boxes", label: "Mini Boxes", type: "magic", damage: (context) => context.value("STDamage"), rate: (context) => context.value("pet.shacobox:AttackSpeed"), after: () => chosen("seconds", 0), lasts: "BoxLifetime", count: { label: "Boxes that hit", max: 3 } }),
  ],
  "35:W": [aside("Besides the damage it only scares enemies. The extra damage is for monsters.")],
  "35:E": [aside("The passive part only slows.")],
  "350:Q": [aside("The bonus damage on attacks is for an ally.")],
  "350:R": [aside("The healing and the shield are for allies.")],
  "36:R": [
    // The opponent of a duel always counts as the one champion nearby.
    inWords("a share of missing health, and more at rank 3 because the target is near", gain("maxHealth", (context) => product(
      sum(context.value("MissingHealthHeal"), { type: "ranked", values: [0, 0, 1, 1, 1].map((near) => near * context.number("BonusPerNearbyChampion")) }), stat("totalMaxHealth"), stat("missingHealthShare"),
    ), { on: ["cast:R"], within: "Duration", asBase: true })),
    aside("The rest only restores health and speeds him up."),
  ],
  "36:W": [aside("The stored damage only restores health.")],
  "36:E": [
    gain("attackDamage", "PassiveBonusAD"),
    afterCast((context) => product(context.value("AdditionalDamage"), sum(literal(1), product(context.value("MaxDamageAmpTooltip"), ownMissingHealth(context.number("MaxMissingHealthThreshold"))))), { type: "physical", within: "AttackOverrideDuration" }),
  ],
  "38:W": [bonus("OnHitDamage", { on: ["onHit"], label: "Passive" }), afterCast("ActiveDamage", { within: wikiDurations["champion:38:W"].seconds })],
  "39:W": [reduction("FinalPhysicalDR", "MaxDuration", { damage: "physical" }), reduction("FinalMagicDR", "MaxDuration", { damage: "magic" })],
  // The damage grows with critical strike chance, so the attack itself cannot crit.
  "4:W": ([["blue", "BlueDamage"], ["red", "RedDamage"], ["gold", "GoldDamage"]] as const).map(([card, damage]) => afterCast(damage, {
    label: `${card.replace(/^\w/, (letter) => letter.toUpperCase())} Card`, replaces: true, within: wikiDurations["champion:4:W"].seconds,
    castWhen: card === "gold" ? [notPicked("card", "red"), notPicked("card", "blue")] : [picked("card", card)],
  })),
  "40:W": [handled("Enter the bonus move speed on the champion. The rest of the passive only changes move speed.")],
  "412:E": [custom((context) => {
    const full = context.number("FullChargeDuration");
    const formula = between(context.value("PAttackDamageMin"), context.value("PAttackDamageMax"), product(state("wound-up"), literal(1 / full)), "time since the last attack");
    const clock = (value: number) => ({ type: "set-state" as const, key: "wound-up", value: literal(value), label: `${context.name} Charge` });
    return { summary: `${context.name} Passive: ${"formulaLabel" in context.hit("", "magic", formula) ? "extra magic damage on attacks that grows with the time since the last attack. It starts full" : ""}`, template: "timed-on-hit", triggers: [
      { id: `${context.key}:wound-up`, event: "scenario-start", priority: 10, conditions: [], operations: [clock(full)] },
      { id: `${context.key}:winding`, event: "time-advanced", priority: 10, conditions: [], operations: [{ type: "increment-state", key: "wound-up", amount: event("elapsed"), maximum: literal(full), label: `${context.name} Charge` }] },
      ...at(context, "wound-hit", ["attack"], 20, [context.hit(`${context.name} Passive`, "magic", formula), clock(0)]),
    ] };
  })],
  "429:E": [cooldown("FakedCooldown"), afterKill],
  "43:R": [
    ...([["RQImpactDamage", "Empowered Inner Flame"], ["RQFieldDamage", "Inner Flame Field"]] as const).map(([damage, label], index) => afterCast(damage, {
      label, usedBy: ["Q"], within: /within (\d) seconds/, endedBy: [{ on: "cast:W" }, { on: "cast:E" }], ...(index ? { castWhen: [notPicked("field", false)] } : {}),
    })),
    guard("REBonusShield", { setting: { ...used, label: "{name} on Inspire", description: "Used it on the shield just before the combo starts. This part is added to the normal shield." }, lasts: "spell.KarmaSolKimShield:ShieldDuration" }),
    aside("The empowered Focused Resolve only restores health and holds the target longer."),
  ],
  "48:R": [custom((context) => {
    const resists = ["armor", "magicResist"] as const;
    const label = (key: string) => `${context.name} Stolen ${key === "armor" ? "Armor" : "Magic Resist"}`;
    const share = context.value("ArmorMRShred");
    const upfront = context.number("PercentOfDamageAndShredUpfront");
    const passed = state("since:drained");
    const steal = (amount: FormulaNode, duration: FormulaNode) => resists.map((key) => ({ type: "resistance-modifier" as const, key: `drain-${key}`, stat: key, mode: "percent-reduction" as const, formula: amount, duration, label: label(key) }));
    const setting = `${context.key}:drained`;
    const drained = { key: "drained", label: `${context.name} Active` };
    return {
      summary: `${context.name} Theft: a share of the target's armor and magic resist, half at once and the rest over the drain`, template: "resistance-modifier",
      inputs: [{ id: setting, type: "boolean", label: context.name, description: "Has drained the attacker just before the combo starts, and holds the stolen armor and magic resist.", defaultValue: false, side: "defender" }],
      triggers: [
        ...at(context, "drain", ["cast:R"], 10, [{ type: "set-state", ...drained, value: literal(1), duration: context.time("ShredDuration") }, ...steal(product(share, literal(upfront)), context.time("ShredDuration"))], [{ type: "hit", value: true }]),
        ...(["time-advanced", "after-damage"] as const).map((moment) => ({ id: `${context.key}:draining-${moment}`, event: moment, priority: 10, conditions: [active("drained")], operations:
          steal(product(share, between(literal(upfront), literal(1), product(passed, per(context, "DurationOfDrainForTooltip")), "time")), sum(context.time("ShredDuration"), product(passed, literal(-1)))),
        })),
        { id: `${context.key}:held`, event: "scenario-start", priority: 10, conditions: [picked(setting)], operations: resists.flatMap((key) => [
          { type: "set-state" as const, key: `stolen-${key}`, value: product(share, { type: "target-stat", key }), duration: context.time("ShredDuration"), label: label(key) },
          { type: "stat-modifier" as const, key: `stolen-${key}`, stat: key, mode: "flat" as const, formula: state(`stolen-${key}`), activeWhileState: `stolen-${key}`, label: label(key) },
        ]) },
      ],
    };
  })],
  "5:R": [reduction(() => literal(1), "MissileDefenseBaseDuration", { setting: { label: "{name} From Afar", description: "Used just before the combo starts, and the attacker stays outside the circle, so nothing deals damage." } })],
  "526:Q": [custom((context) => ({ summary: `${context.name}: destroys shields before it deals damage`, template: "direct-damage", triggers: at(context, "break-shields", ["cast:Q"], 5, [{ type: "destroy-shields", label: `${context.name} Breaks Shields` }], [{ type: "hit", value: true }]) }))],
  "157:R": [gain("criticalBonusArmorPen", "RPercentArmorPen", { on: ["cast:R"], within: "RBuffDuration" })],
  "90:E": [custom((context) => ({ summary: `${context.name}: Q and R make it last its full time again`, template: "scheduled-damage", triggers: at(context, "refresh", ["Q", "R"], 25, [
    { type: "refresh-ticks", sourceId: context.key, seconds: context.time("Duration"), every: context.time("SecondsPerTick"), label: `${context.name} Refreshed` },
  ]) }))],
  "526:E": [afterCast("MaxHealthDamageCalc%max", { usedBy: ["attack", "Q"], within: "Duration + EmpowermentBuffer" })],
  "53:R": [custom((context) => {
    const shock = context.value("PassiveDamage");
    const hit = context.hit(context.name, "magic", shock);
    const formulaLabel = "formulaLabel" in hit ? hit.formulaLabel : "";
    return { summary: `${context.name} Passive: ${formulaLabel} a moment after each attack while the ability is ready. The cast destroys shields`, template: "scheduled-damage", triggers: [
      ...at(context, "break-shields", ["cast:R"], 5, [{ type: "destroy-shields", label: `${context.name} Breaks Shields` }, { type: "set-state", key: "spent", value: literal(1), duration: event("cooldown:R"), label: `${context.name} Recharging` }], []),
      ...at(context, "shock", ["attack"], 20, [{ type: "schedule-damage", label: `${context.name} Passive`, damageType: "magic", formula: shock, formulaLabel, delay: context.time("ZapCountdown") }], [inactive("spent")]),
    ] };
  })],
  "57:E": [aside("It also shortens the wait for the healing of the passive.")],
  "58:W": ([["BasicTotalDamage", /strikes (twice)/i], ["EmpTotalDamage", /Attacks (\d) times/i]] as const).map(([damage, strikes], index) => afterCast((context) =>
    // Only the first strike can crit.
    sum(context.value(damage), product(criticalPart, context.value("TotalADPerHit"))), {
    label: index ? "Empowered Strikes" : "Strikes", replaces: true, type: "physical", within: "BuffDuration", strikes, destroysShields: index === 1, castWhen: [index ? picked("fury") : notPicked("fury")],
  })),
  "58:E": [shred("armor", "EnragedArmorShred", "ShredTimer", { after: true, when: [picked("cast", "recast"), picked("fury")] })],
  "6:W": [aside("The passive part only decides which enemy is shot first.")],
  "62:R": [custom((context) => {
    const damage = product(state("clone-share"), context.value("TotalDamageTT + =PercentHPDamageTT%max"));
    const [lasts, every] = [context.number("SpinDuration"), context.number("SecondsPerTick")];
    return { summary: `Clone: ${describeFormula(damage)}`, template: "limited-attack-state", triggers: at(context, "clone-spin", ["R"], 20, [
      { type: "schedule-damage", label: `${context.name} - Clone`, damageType: "physical", formula: damage, formulaLabel: describeFormula(damage), delay: literal(every), tickCount: literal(Math.round(lasts / every)), tickInterval: literal(every) },
      { type: "set-state", key: "clone-spins", scope: "participant", value: literal(1), duration: literal(lasts), label: "Clone Cyclone Active" },
    ], [{ ...active("clone-share"), scope: "participant" }]) };
  }), aside("Besides the damage it only knocks up and changes move speed.")],
  "68:E": [
    custom((context) => ({ summary: `${context.name} Hits: a second hit lowers more magic resist`, template: "resistance-modifier", triggers: [{ id: `${context.key}:harpoon`, event: "after-damage", priority: 11, conditions: [{ type: "hit", value: true }, { type: "source-id", value: context.key }],
      operations: [{ type: "increment-state", key: "harpoons", amount: literal(1), maximum: literal(2), duration: context.time("ShredDuration"), label: `${context.name} Hits` }] }] })),
    ...[false, true].map((danger) => shred("magicResist", (context) => product(
      between(context.value("PercMagicPen"), context.value("EnhancedMagicPen"), sum(state("harpoons"), literal(-1)), "earlier harpoon"), ...(danger ? [literal(1 + context.number(/increased by (\d+)%/) / 100)] : []),
    ), "ShredDuration", { after: true, when: [danger ? picked("dangerZone") : notPicked("dangerZone")] })),
  ],
  "69:E": [aside("The rest only restores health and mana.")],
  "7:Q": [afterKill],
  "711:R": [afterKill],
  "74:R": [aside("Besides the damage it only slows and stuns, and makes the turret harder to stop.")],
  "75:E": [shred("armor", "ArmorShredPercent", "Duration")],
  "75:R": [
    custom((context) => ({ summary: `${context.name} Active: the shorter Siphoning Strike cooldown and the extra health`, template: "limited-attack-state", triggers: at(context, "storm", ["cast:R"], 10, [{ type: "set-state", key: "storm", value: literal(1), duration: context.time("Duration"), label: `${context.name} Active` }]) })),
    recharge(["Q"], "QCDR", { on: ["cast:Q"], share: true, when: [active("storm")] }),
    gain("maxHealth", "BonusHealth", { on: ["cast:R"], within: "Duration" }), gain("maxHealth", "BonusHealth", { within: "Duration", setting: used }),
    ...(["armor", "magicResist"] as const).map((key) => gain(key, "InitialResistGain", { within: "Duration", setting: used })),
  ],
  "76:Q": [
    custom((context) => ({ summary: "Target Hunted: Takedown deals more damage", template: "limited-attack-state", triggers: at(context, "hunted", ["cast:Q"], 5, [{ type: "set-state", key: "hunted", value: literal(1 + context.number("spell.Takedown:Effect5Amount")), label: "Target Hunted" }], [picked("form", "cougar"), picked("hunted")]) })),
    byRank("R", 4, afterCast((context) => {
      const least = context.value("spell.AspectOfTheCougar:TotalTakedownDamage");
      const most = product(least, sum(literal(1), context.value("spell.AspectOfTheCougar:TakedownDamageAmp")));
      return sum(product(between(least, most, missingHealth, "target missing health"), { type: "max", nodes: [literal(1), state("hunted")] }), criticalPart);
    }, { label: "Takedown", replaces: true, type: "magic", within: "spell.Takedown:BuffDuration", castWhen: [picked("form", "cougar")] }), 1),
    custom((context) => ({ summary: "Target Hunted Over: the bonus ends with the attack", template: "limited-attack-state", triggers: at(context, "hunt-over", ["attack"], 25, [{ type: "consume-state", key: "hunted", label: "Hunted Bonus Used" }], [active("hunted"), inactive("charges-takedown")]) })),
  ],
  "777:W": [guard("WShield", { setting: used, lasts: "ShieldDuration" })],
  "79:W": [afterCast("TotalDamage + MaxHPPercentDamage%max", { within: "AttackDuration" }), reduction("DamageReduction", "DefenseDuration")],
  "799:W": [guard("Calc_Shield", { setting: used, lasts: "Shield_Duration" })],
  "80:Q": [recharge(["Q"], "TapCooldownRefund", { on: ["cast:Q"], share: true, when: [picked("hold", false)] })],
  "80:E": [
    reduction(() => literal(1), "ShieldDuration", { setting: { description: "Holds the shield towards the attacker at the start of the combo, so nothing deals damage." } }),
    ...(["armor", "magicResist"] as const).map((key) => gain(key, "ResistsCalc", { within: "ResistsDuration", setting: { ...used, label: "{name} With Mortal Will", description: "Has just ended the empowered version, which gives armor and magic resist." } })),
  ],
  "80:R": [gain("percentArmorPen", "ArmorPenetration"), handled("Landing readies Mortal Will for the next basic ability.")],
  "800:R": [handled("Set the Overwhelm stacks on the combo step. The passive part is included in the Overwhelm of the passive.")],
  "805:Q": [custom((context) => {
    const most = context.number("MaxStacks");
    const nails = (count: number, more?: string) => product(context.value("NailDamage"), literal(count), ...(more ? [sum(literal(1), context.value(more))] : []));
    const damage = (count: number, more?: string) => context.hit("Soul Nails", "magic", nails(count, more));
    const single = damage(1);
    return { summary: `Soul Nails: ${"formulaLabel" in single ? single.formulaLabel : ""} per nail, and more for two or three nails`, template: "mark-and-consume", triggers: [
      ...at(context, "nail", ["Q"], 10, [{ type: "increment-state", key: "nails", amount: literal(1), maximum: literal(most), duration: context.time("NailDuration"), label: "Soul Nails" }]),
      ...[undefined, "TwoMarkBonusPercent", "ThreeMarkBonusPercent"].flatMap((more, index) => at(context, `nails-${index + 1}`, ["attack", "E"], 20, [damage(index + 1, more), { type: "consume-state", key: "nails", label: "Soul Nails Used" }], [{ type: "state-value", key: "nails", operator: "eq", value: index + 1 }])),
    ] };
  })],
  "805:E": [afterCast("DashDamage", { label: "Dash" }), afterKill],
  "83:E": [shred("armor", "ArmorShred", "MarkDuration")],
  "84:R": [aside("Besides the damage it only moves her.")],
  "86:E": [custom((context) => {
    const reduction = onTicks(shred("armor", "ShredAmount", "ShredDuration"), context.number("StacksToShred"));
    if (!("build" in reduction)) throw new Error("The armor reduction has no effect.");
    return reduction.build(context);
  })],
  "875:W": [
    enter("Grit", "Stored damage that is turned into a shield at the start of the combo.", { id: "Grit", step: 50, defensive: true }),
    guard((context) => product({ type: "min", nodes: [entered(context, "Grit"), context.value("MaxGrit")] }, context.value("ShieldConversion")), { setting: used, lasts: "ShieldMaxDuration" }),
  ],
  "876:Q": [aside("The passive part only changes move speed.")],
  "887:Q": [bonus((context) => product(context.value("=spell.GwenP:PercentHealth1000Cuts%max"), sum(chosen("snips", 1), literal(1))), { label: "A Thousand Cuts", type: "magic", on: ["Q"], when: [notPicked("center", false)] })],
  "887:R": ([[null, []], [/Fire (three) needles/, [picked("cast", "second")]], [/Fire (five) needles/, [picked("cast", "third")]]] as const).map(([needles, when]) => bonus((context) =>
    product(context.value("=spell.GwenP:PercentHealth1000Cuts%max"), literal(needles ? context.number(needles) : 1)), {
    label: "A Thousand Cuts", type: "magic", on: ["R"], when: needles ? [...when] : [notPicked("cast", "second"), notPicked("cast", "third")],
  })),
  "895:R": [handled("Healing above full health becomes a shield. Enter it as the starting shield.")],
  "897:W": [reduction("DamageReduction", "MaxDuration"), reduction("RDamageReduction", "MaxDuration", { setting: { label: "{name} During All Out", description: "Used just before the combo starts while All Out. Turn on only one of the two." } })],
  "897:R": [
    gain("attackSpeed", "AttackSpeed", { on: ["cast:R"], within: "AllOutDuration" }), gain("percentBonusArmorPen", "ArmorPenPercent", { on: ["cast:R"], within: "AllOutDuration" }),
    custom((context) => ({ summary: `${context.name} Path Maker: ready again`, template: "cooldown-modifier", triggers: at(context, "path-maker", ["cast:R"], 15, [{ type: "cooldown-modifier", sourceId: "champion:897:W", mode: "at-most", formula: literal(0), label: "Path Maker Ready" }]) })),
    ...([["armor", "bonusArmor"], ["magicResist", "bonusMagicResist"]] as const).map(([key, extra]) => gain(key, (context) => product(context.value("DefensesLost"), stat(extra), literal(-1)), { within: "AllOutDuration", fromBase: true, setting: { ...used, description: "Is All Out at the start of the combo, with less health, armor and magic resist." } })),
    gain("healthLimit", "~HealthLost", { within: "AllOutDuration", setting: { ...used, description: "Is All Out at the start of the combo, with less health, armor and magic resist." } }),
  ],
  "9:Q": [aside("The passive part only frightens.")],
  "9:W": [inWords("the full drain takes a share off the cooldown that is left", recharge(["W"], (context) => product(literal(context.number(/reduced by (\d+)%/) / 100), sum(event("cooldown:W"), literal(-context.number("DrainDuration")))), { on: ["cast:W"], when: [notPicked("finish", false)] }))],
  "90:W": [handled("Set how many times the Voidlings attack on the combo step.")],
  "91:Q": [afterKill],
  "92:R": [gain("attackDamage", "PercentBonusAD", { mode: "percent", on: ["cast:R"], within: "Duration", when: [picked("cast", "first")] })],
  "950:Q": [
    ...[[notPicked("cast", "recast")], [picked("cast", "recast"), picked("bleeding", false)]].map((when) => burn("TotalBleedDamage", { on: ["Q"], over: "BleedDuration", every: "BleedInterval", when })),
    custom((context) => ({ summary: `${context.name} Recast: deals the rest of the bleed at once`, template: "scheduled-damage", triggers: at(context, "release", ["Q"], 20, [{ type: "release-damage", key: "burn-main", label: `${context.name} Rest of the Bleed` }], [picked("cast", "recast"), notPicked("bleeding", false)]) })),
    handled("Set the number of packmates on the champion."),
  ],
};
/** Abilities that only have a passive part, so they cannot be a step in the combo. */
export const abilitiesNeverCast: ReadonlySet<string> = new Set(["4:E", "17:E", "240:W", "254:W", "523:E"]);
/** Pets with a character record of their own. */
export const petRecords: Record<number, string[]> = { 35: ["shacobox"], 83: ["yorickghoulmelee", "yorickbigghoul"], 143: ["zyrathornplant"], 427: ["ivernminion"] };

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
