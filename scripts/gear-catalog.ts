import { describeFormula } from "../src/domain/describe-formula.ts";
import type { FormulaNode } from "../src/domain/formula.ts";
import type { EffectTriggerDefinition } from "../src/domain/model.ts";
import {
  afterCast, aside, bonus, burn, custom, enter, entered, everyHits, finisher, gain, guard, inWords, literal, lowHealthShields, missingHealth, multiplier, product, pulse, ramp, shared, spellShield, stat, state, sum, wear,
  at, between, critShare, dealing, notPicked, opening, picked, taking, optionId, type PassiveContext, type PassiveFragment,
} from "./passive-effects.ts";
import {
  abilities, afterAbility, afterCombat, alternate, burst, byRange, distance, ENERGIZED, firstHits, fixed, growingAbilities, IMMOBILIZES, immobilizingHaste, lifeline, lowest, manaflow, mark, percent, phantomHit, quicken, reached, RESETS, softerCrits, stepNumber,
  spellblade, strike, sureCrit, targetBelow, activate, withParameter, wounds, type GearPart,
} from "./gear-effects.ts";
import { wikiGear } from "./wiki-values.ts";

const healing = aside("Healing is left out of the result.");
const movement = aside("Move speed does not change the damage of a combo.");
const insight = fixed("summoner spells recharge faster", (source) => ({ stat: "summonerHaste", mode: "flat", value: source.value("SummonerHaste") }));
const vision = aside("Wards only give vision.");
const minions = aside("Bonus damage to minions does not count against a champion.");
const allies = aside("This only helps allies.");
const reflects = aside("Its damage goes back to the attacker. Only damage to the target is counted.");
const slows = aside("Slows do not change the damage of a combo.");
const gold = aside("Gold does not change the damage of a combo.");

const inRange = (label: string) => ({ label, description: "The opponent stays within range.", offensive: true });
const active = (description: string) => ({ label: "Use {name}", description, defensive: true });
/** Two values under separate names, one for melee and one for ranged champions. */
const either = (melee: string, ranged: string) => (context: PassiveContext) => byRange(context.value(melee), context.value(ranged));

const plating = (share: string | RegExp): GearPart[] => (["physical", "magic"] as const).map((damage) => shared("Plating", multiplier((context) => literal(share instanceof RegExp ? context.number(share) / 100 : context.number(share)), { applies: "taken", reduces: true, from: ["basic"], damage, label: "Plating" })));
const annul: GearPart[] = [shared("Annul", spellShield({ label: "Spell Shield Ready", description: "Blocks the first ability that hits.", startsOn: true }))];
const immolate = shared("Immolate", pulse("DamagePerTick", { every: "TicksPerSecond", type: "magic", setting: inRange("Immolate Reaches Target") }));
const cleave = aside("The sweep of each attack only hits enemies around the target.");
const energized = (text: string | ((context: PassiveContext) => FormulaNode), type: "physical" | "magic", options: Parameters<typeof bonus>[1] = {}) => bonus(text, { on: ["onHit"], option: ENERGIZED, type, ...options });
const glory = shared("Glory", gain("abilityPower", (context) => product(context.value("APPerGlory"), entered(context, "GloryStack")), { label: "Glory" }));
const gloryStacks = enter("Glory Stacks", "Stacks collected from takedowns.", { id: "GloryStack", max: "MaxGloryStacks" });
const stasis = (label: string) => inWords("no damage while the Stasis lasts", multiplier(() => literal(1), { applies: "taken", reduces: true, within: "Duration", label, setting: active("The target starts the fight in Stasis and takes no damage until it ends.") }));
const armedByUltimate = [{ type: "state-inactive" as const, key: "barrage-cooldown" }];
/** The waiting time of an effect that starts with an ultimate. It runs after the effect itself. */
const castCooldown = (key: string, label: string): PassiveFragment => custom((context) => ({
  summary: `${label} Cooldown: ${context.number("Cooldown")} seconds`, template: "limited-attack-state",
  triggers: at(context, key, ["cast:R"], 30, [{ type: "set-state", key, value: literal(1), duration: context.cooldown("Cooldown"), label: `${label} Cooldown` }], [{ type: "state-inactive", key }]),
}));
/** Minutes played, shared by every effect that grows with the game. */
const MINUTES = "game:minutes";
const minutesPlayed: FormulaNode = { type: "input", key: MINUTES, fallback: 0 };
const minutes: PassiveFragment = custom(() => ({ summary: "", template: "timed-stat-modifier", triggers: [], inputs: [{ id: MINUTES, type: "number", label: "Minutes Played", description: "Some runes grow stronger during the game.", min: 0, max: 60, step: 1, defaultValue: 0 }] }));
const eachForDark = (context: PassiveContext) => Math.round(context.number("PenMax") / context.number("PenPerHit"));
/** The formula gives whole percent. */
const harmony: PassiveFragment = gain("healShieldPower", (context) => percent(context.value("BonusHSPCalc")), { label: "Harmony" });

/** Items that change more than their listed stats, or that need a reason why they do not. */
export const itemParts: ReadonlyMap<number, GearPart[]> = new Map<number, GearPart[]>([
  // Attacks and on-hit damage
  [3057, [spellblade("physical")]],
  [3078, [spellblade("physical"), movement]],
  [3100, [spellblade("magic"), gain("attackSpeed", "SheenASBuff", { whileState: "spellblade" })]],
  [6662, [spellblade("physical"), slows]],
  [3508, [spellblade("physical"), aside("Mana is left out of the result.")]],
  [2510, [spellblade("magic", { also: () => [{ type: "repeat-on-hit", label: "Dusk and Dawn Repeat" }] }), healing]],
  [3877, [
    spellblade("physical", { also: (context) => [{ type: "set-state", key: "bloodsong", value: literal(1), duration: context.time("DebuffDuration"), label: "Bloodsong" }] }),
    mark(either("MeleeDamageAmp", "RangedDamageAmp"), { after: "attack", within: "DebuffDuration", whileState: "bloodsong" }), vision,
  ]],
  [1043, [bonus("OnHitDamage", { on: ["onHit"], type: "physical" })]],
  [3091, [bonus("OnHitDamage", { on: ["onHit"], type: "magic" })]],
  [3302, [
    bonus("OnHitDamage", { on: ["onHit"], type: "magic" }),
    alternate([["armor", "ARMRPerHitScaling"], ["magicResist", "ARMRPerHitScaling"]], [["percentArmorPen", "PenPerHit"], ["percentMagicPen", "PenPerHit"]], { stacks: eachForDark, within: "BuffDuration" }),
  ]],
  [3124, [
    bonus("OnHitDamage", { on: ["onHit"], type: "magic" }), gain("attackSpeed", "AttackSpeedPerStack", { on: ["attack"], stacks: "MaxStacks", within: "BuffDuration" }),
    phantomHit("gain-attackspeed", "MaxStacks", /every (\w+) Attack/i, "BuffDuration"),
  ]],
  [6672, [everyHits((context) => between(context.value("DamageAmount"), context.value("MaximumDamage"), missingHealth, "target missing health"), { on: ["onHit"], need: "AttackCount", within: "BuffDuration", type: "physical" })]],
  [3181, [everyHits("MaxStackDamage", { need: /Every (\w+) Attack/i, within: "SkipperStackDuration", type: "physical" }), minions]],
  [6610, [inWords("the next attack strikes critically for part of a normal critical strike", bonus(sureCrit("CritModifier"), { cooldown: "Cooldown", type: "physical" })), healing]],
  [2512, [
    gain("ultimateHaste", "UltimateHaste"),
    inWords("the next attacks are faster and strike critically for part of a normal critical strike", afterCast(sureCrit("CritModifier"), { on: ["cast:R"], gives: "NumberOfAttacks", within: "Duration", type: "physical", attackSpeed: "BonusAS", castWhen: armedByUltimate, label: "Opening Barrage" })),
    inWords("true damage when the attack was already a critical strike", afterCast((context) => product(critShare, stat("totalAttackDamage"), stat("totalCritDamage"), context.value("BonusTrueDamage")), { on: ["cast:R"], gives: "NumberOfAttacks", within: "Duration", type: "true", castWhen: armedByUltimate, label: "Critical Barrage" })),
    castCooldown("barrage-cooldown", "Opening Barrage"),
  ]],
  [3087, [energized("ChainDamage", "magic"), aside("The lightning applies on-hit effects to other enemies only.")]],
  [3094, [energized("BonusDamage", "magic"), aside("Attack range does not change the damage of a combo.")]],
  [3095, [energized("TotalProcDamage", "magic"), movement]],
  [6699, [energized((context) => product(percent(either("PercentCurrentHPMelee", "PercentCurrentHPRanged")(context)), { type: "target-stat", key: "currentHealth" }), "physical", {
    on: ["onHit", "ability"],
    also: (context) => [{ type: "stat-modifier", key: "firmament", stat: "lethality", mode: "flat", formula: either("LethalityBonusModMelee", "LethalityBonusModRanged")(context), duration: context.time("LethalityBonusDuration"), label: "Firmament Lethality" }],
  })]],
  [3085, [aside("The extra bolts only hit other enemies, never the target of the attack.")]],
  [3084, [
    enter("Colossal Consumption Health", "Max health collected from earlier hits.", { id: "ColossalConsumption", step: 10 }), inWords("the health you enter", gain("maxHealth", (context) => entered(context, "ColossalConsumption"), { label: "Collected" })),
    bonus("DamageCalc", { option: "Colossal Consumption", cooldown: "PerTargetCooldown", type: "physical", also: (context) => [{ type: "stat-modifier", key: "consumed", stat: "maxHealth", mode: "flat", fromBase: true, formula: context.value("ProcHealthGain"), label: "Colossal Consumption Health" }] }),
  ]],
  [3742, [inWords("physical damage by the momentum you enter", bonus((context) => product(context.value("MaxDamageCalc"), literal(1 / context.number("MaxStacks"))), { type: "physical", times: { label: "Momentum", max: "MaxStacks" } })), movement]],
  [3179, [bonus("ProcDamage", { type: "true", option: "Nightstalker Ready", cooldown: "Cooldown" }), vision]],
  [3032, [
    enter("Practice Stacks", "Critical strike chance collected from earlier attacks, in percent.", { id: "PracticePercent", max: "CritMax" }), inWords("the percentage you enter", gain("critChance", (context) => percent(entered(context, "PracticePercent")), { label: "Practice" })),
    custom((context) => ({
      summary: `Flurry: ${context.number("ASMod") * 100}% attack speed for ${context.number("ASDuration")} seconds`, template: "timed-stat-modifier",
      triggers: [
        ...at(context, "flurry-refund", ["attack"], 15, [{ type: "extend-state", key: "flurry-cooldown", label: "Flurry Cooldown", duration: product(literal(-1), between(context.value("AACDR"), context.value("CritCDR"), critShare, "critical strike")) }], [{ type: "state-active", key: "flurry-cooldown" }]),
        ...at(context, "flurry", ["attack"], 20, [
          { type: "stat-modifier", key: "flurry", stat: "attackSpeed", mode: "percent", formula: context.value("ASMod"), duration: context.time("ASDuration"), label: "Flurry Attack Speed" },
          { type: "set-state", key: "flurry-cooldown", value: literal(1), duration: context.cooldown("Cooldown"), label: "Flurry Cooldown" },
        ], [{ type: "state-inactive", key: "flurry-cooldown" }]),
      ],
    })),
  ]],
  [2523, [withParameter(custom((context) => {
    const far = distance(context, "MaxRange", ["AA"]);
    return {
      summary: `Magnification: up to ${context.number("MaxDamageAmp") * 100}% more attack damage by distance`, template: "conditional-amplifier",
      triggers: at(context, "magnification", ["attack"], 5, [{ type: "damage-amplifier", key: "magnification", from: ["attack"], formula: product(context.value("MaxDamageAmp"), far.share), label: "Magnification" }]),
    };
  }), (context) => distance(context, "MaxRange", ["AA"]).parameter), aside("Attack range after a takedown does not change the damage of a combo.")]],
  [6675, [quicken("CDRAmount")]],
  [3748, [
    bonus("CalcValue", { on: ["onHit"], type: "physical", label: "Cleave" }),
    bonus((context) => sum(context.value("CalcValueC"), product(context.value("CalcValue"), literal(-1))), { option: "Use {name}", type: "physical", cooldown: "Cooldown", label: "Titanic Crescent" }),
  ]],
  [3077, [shared("Crescent", strike("PrimaryDamage", { type: "physical", cooldown: "Cooldown" })), cleave]],
  [3074, [shared("Crescent", strike("PrimaryDamage", { type: "physical", cooldown: "Cooldown" })), cleave]],
  [6698, [shared("Crescent", strike("SlashDamageMax", { type: "physical", cooldown: "Cooldown" })), cleave]],
  [6631, [shared("Crescent", strike("SlashDamage", { type: "physical", cooldown: "Cooldown" })), cleave]],
  [1101, [burn("=AvatarMaxHPBurnTotal%max", { on: ["attack", "ability"], option: "Scorchclaw Burn", over: "AvatarBurnDuration", every: "AvatarTickRatePerXSeconds", type: "true" })]],

  // Abilities
  [2508, [burn("BurnFlatDamagePerSecond", { on: ["ability"], over: "BurnDuration", every: "TickFrequency", perSecond: true, type: "magic", label: "Inflame" })]],
  [2503, [
    burn("BurnDamagePerSecondCalc", { on: ["ability"], over: "BurnDuration", every: "TickFrequency", perSecond: true, type: "magic", label: "Baleful Blaze" }),
    gain("abilityPower", "APPerStack", { mode: "percent", whileState: "burn-balefulblaze" }),
  ]],
  [6653, [burn("=BurnPercentHealthDamage%max", { on: ["ability"], over: "BurnDuration", every: "TickFrequency", perSecond: true, type: "magic", label: "Torment" }), ramp("DamageIncreasePerSecond", "DamageIncreaseMax", { keeps: "BuffCounterDuration" })]],
  [3147, [ramp("DamageIncreasePerSecond", "DamageIncreaseMax", { keeps: "BuffCounterDuration" })]],
  [4633, [ramp("EternityDamageIncreasePerSecond", "EternityDamageIncreaseMax", { keeps: "BuffCounterDuration" }), gain("abilityPower", "{1247259a}"), healing]],
  [6655, [bonus("SingleTargetMax", { on: ["ability"], cooldown: "Cooldown", type: "magic" })]],
  [3118, [
    gain("ultimateHaste", "UltimateHaste"), burn("GroundBurnDamagePerTickTooltipOnly", { on: ["R"], over: "GroundDuration", perSecond: true, type: "magic", label: "Hatefog", cooldown: "GroundDuration" }),
    afterAbility("R", (context) => [{ type: "resistance-modifier", key: "hatefog", stat: "magicResist", mode: "flat-reduction", formula: context.value("MagicResistanceShred"), duration: context.time("GroundDuration"), label: "Hatefog Magic Resist Reduction" }], (context) => context.value("MagicResistanceShred")),
  ]],
  [3145, [bonus("DamageAmount", { on: ["attack", "ability"], cooldown: "Cooldown", type: "magic" })]],
  [3144, [bonus("DamageAmount", { on: ["attack", "ability"], cooldown: "Cooldown", type: "magic", refund: { on: ["attack"], by: /by (\d+) second/ } })]],
  [2520, [bonus("AbilityDamageCalc", { on: ["ability"], cooldown: "Cooldown", type: "true" }), aside("Sabotage only works on turrets and epic monsters.")]],
  [3871, [bonus("TooltipDamage + =PercentHPDamage%max", { on: ["ability"], cooldown: "Cooldown", type: "magic" }), vision]],
  [4646, [burst("SquallDamage", { share: "DamageThreshold", within: "WindowDuration", after: "DelayDuration", type: "magic" })]],
  [667109, [bonus("TotalDamage", { on: ["ability", "disable"], option: IMMOBILIZES, cooldown: "PerSpellLockout", after: "DelayTime", type: "magic" })]],
  [3050, [gain("ultimateHaste", "UltimateHaste"), burn("DamagePerSecond", { on: ["cast:R"], option: "Storm Reaches Target", over: "Duration", perSecond: true, type: "magic", label: "Frostfire Tempest", cooldown: "Cooldown" }), slows]],
  [6692, [everyHits("MaxHealthDamageCalc%max", { on: ["attack", "ability"], need: /with (\d+) separate/i, within: "WindowDuration", cooldown: "Cooldown", type: "physical" }), aside("The shield protects the attacker, who takes no damage here.")]],
  [3161, [gain("basicHaste", "AHBase"), growingAbilities((context) => byRange(context.value("SpellDamageIncrease"), context.value("SpellDamageIncrease*RangedMod")), "StackCount", "StackDuration")]],
  [4628, [multiplier("DamageAmp", { on: ["ability"], option: "From Long Range", within: "BuffDuration" })]],
  [4005, [mark("DamageAmp", { after: "ability", within: "DamageAmpDuration", option: IMMOBILIZES }), immobilizingHaste("ImmobilizingAbilityAH")]],
  [2522, [
    activate("Duration", "Cooldown"),
    custom((context) => ({
      summary: "Mana Made Real: more ability damage, based on bonus mana, and basic abilities recharge faster while active", template: "conditional-amplifier",
      triggers: [
        opening(context, "mana-made-real", [{ type: "damage-amplifier", key: "mana-made-real", from: ["Q", "W", "E", "R"], live: true, formula: product(context.value("ManaCalc"), state("used")), label: "Mana Made Real" }], []),
        { id: `${context.key}:recharge`, event: "time-advanced", priority: 10, conditions: [{ type: "state-active", key: "used" }], operations: [{ type: "cooldown-modifier", sourceId: "basic-abilities", mode: "remaining-flat", formula: product({ type: "event", key: "elapsed" }, context.value("CooldownTick")), label: "Mana Made Real" }] },
      ],
    })),
  ]],
  [3146, [strike("ActiveDamage", { type: "magic", cooldown: "Cooldown" }), healing]],
  [3152, [strike("FireboltDamage", { type: "magic", cooldown: "Cooldown" })]],
  [3107, [strike("=DamageToChampions%max", { type: "true", cooldown: "Cooldown", after: /after ([\d.]+) seconds/ }), healing]],

  // Damage by health, penetration and kill thresholds
  [3036, [inWords("more damage by the target's bonus health", multiplier((context) => product(context.value("MaxBonusDamagePercent"), lowest(literal(1), { type: "target-stat", key: "bonusHealth", coefficient: 1 / context.number("MaxBonusHealth") })), { live: true }))]],
  [4645, (["magic", "true"] as const).map((damage) => inWords(`more ${damage} damage once the target's health is low`, multiplier((context) => product(context.value("SpellItemDamageAmp"), targetBelow(context.number("HealthThreshold"))), { live: true, critical: true, damage, label: "Cinderbloom" })))],
  [6676, [finisher((context) => product(context.value("ExecuteThreshold"), { type: "target-stat", key: "maxHealth" }), { on: ["step"], stays: true, label: "Death" }), gold]],
  [3071, [wear("armor", "ShredPerStack", { by: "physical", stacks: "MaxStacks", within: "DebuffDuration" }), movement]],
  [8010, [wear("magicResist", "ShredPerStack", { by: "championMagic", stacks: "MaxStacks", within: "DebuffDuration", again: "InternalCD" })]],
  [667112, [
    ...(["armor", "magicResist"] as const).map((key) => wear(key, "Shred", { by: "dealt", mode: "flat-reduction", stacks: "MaxStacks", within: "ShredStackTime", again: "ShredInternalCD", perAbility: true })),
    aside("The stolen stats need a takedown."),
  ]],
  [6695, [custom((context) => {
    const share = percent(byRange(context.value("ShieldShred"), context.value("ShieldShredRange")));
    return {
      summary: `Shield Reaver: shields are ${context.number("ShieldShred")}% weaker, or ${context.number("ShieldShredRange")}% for ranged champions`, template: "limited-attack-state",
      triggers: at(context, "shield-reaver", ["attack", "ability"], 5, [
        { type: "shield-reduction", label: "Shield Reaver", formula: share, duration: context.time("DebuffDuration") },
        { type: "set-state", key: "shield-reaver", value: literal(1), duration: context.time("DebuffDuration"), label: "Shield Reaver Active" },
      ], [{ type: "state-inactive", key: "shield-reaver" }]),
    };
  })]],
  [3168, [multiplier("DamageMod", { when: [{ type: "own-health", operator: "gte", value: 0.5 }] }), lowHealthShields((context) => context.number("HealingMod"), () => 0.5), healing]],

  // Stats that grow or follow other stats
  [3070, [...manaflow, minions]],
  [3003, [...manaflow, gain("abilityPower", (context) => product(context.value("APFromMana"), stat("bonusMana")), { label: "Awe" })]],
  [3040, [gain("abilityPower", "BonusAPCalc", { label: "Awe" }), shared("Lifeline", lifeline("ShieldValue", { below: "HealthThreshold", lasts: "ShieldDuration" }))]],
  [3004, [...manaflow, gain("attackDamage", "BonusADFromMana", { label: "Awe" })]],
  [3042, [gain("attackDamage", "BonusADFromMana", { label: "Awe" }), bonus("OnHitDamage", { on: ["onHit"], type: "physical", label: "Shock" }), bonus(either("MeleeItemCalcValue", "RangedItemCalcValue"), { on: ["ability"], type: "physical", label: "Ability Shock" })]],
  [3119, [...manaflow, gain("maxHealth", "BonusHPFromMana", { label: "Awe" })]],
  [3121, [gain("maxHealth", "BonusHPFromMana", { label: "Awe" }), aside("The shield needs the owner to slow or stop the opponent, and the target does not act here.")]],
  [2526, [...manaflow, harmony]],
  [2530, [harmony, healing]],
  [6657, [
    enter("Timeless Stacks", "Minutes the item was held.", { id: "TimelessStack", max: "MaxStacks" }),
    ...([["maxHealth", "HealthPerStack"], ["mana", "ManaPerStack"], ["abilityPower", "APPerStack"]] as const).map(([key, name]) => gain(key, (context) => product(context.value(name), entered(context, "TimelessStack")), { label: "Timeless" })), healing,
  ]],
  [1082, [gloryStacks, glory]],
  [3041, [gloryStacks, glory, movement]],
  [6697, [
    enter("Champions Killed", "Champions killed while holding this item.", { id: "ChampionKilled" }),
    gain("attackDamage", (context) => sum(context.value("BaseADBonus"), product(context.value("{619bce2f}"), entered(context, "ChampionKilled"))), { setting: { label: "Eminence Active", description: "A champion died recently, so the bonus attack damage is active.", offensive: true } }),
  ]],
  [2501, [gain("attackDamage", (context) => product(context.value("HPToADPercentage"), stat("bonusMaxHealth")), { label: "Tyranny" }), inWords("more attack damage by own missing health", gain("attackDamage", (context) => product(context.value("MissingHealthAD"), lowest(literal(1), product(stat("missingHealthShare"), literal(1 / context.number("MissingHealthThreshold"))))), { mode: "percent", label: "Retribution" }))]],
  [663039, [inWords("grows with bonus health, up to a cap", gain("critChance", (context) => lowest(context.value("BonusCritCap"), percent(context.value("{a6bd9178}")))))]],
  [3083, [gain("maxHealth", (context) => product(context.value("HPAmp"), stat("itemHealth"))), healing]],
  [6621, [gain("abilityPower", (context) => product(context.value("APPerManaRegen"), percent(stat("manaRegenPercent")))), gain("healShieldPower", (context) => product(context.value("HSPowerPerManaRegen"), percent(stat("manaRegenPercent"))))]],
  [664011, [inWords("as much as the heal and shield power", gain("attackSpeed", (context) => product(context.value("ASPerHS"), stat("healShieldPower")))), healing]],
  [2517, [gain("abilityHaste", either("HasteFromADMelee", "HasteFromADRanged")), healing]],
  [3073, [gain("ultimateHaste", "UltimateHaste"), gain("attackSpeed", (context) => percent(either("BonusASMelee", "BonusASRanged")(context)), { on: ["cast:R"], within: "HasteDuration", label: "Overdrive", when: [{ type: "state-inactive", key: "overdrive-cooldown" }] }), castCooldown("overdrive-cooldown", "Overdrive"), movement]],
  [2524, [gain("attackSpeed", "AuraAttackSpeed", { on: ["ability", "disable"], option: IMMOBILIZES, within: "BuffDuration", label: "Fanfare" }), movement]],
  [3170, [enter("Move Speed", "Total move speed, which this item turns into Adaptive Force.", { id: "MoveSpeed", step: 5 }), gain("adaptiveForce", (context) => product(context.value("MSAdaptiveRatio"), entered(context, "MoveSpeed")), { label: "Noxian Fervor" })]],
  [663056, [
    enter("Takedowns", "Takedowns since this item was bought.", { id: "Takedown" }), enter("Deaths", "Deaths since this item was bought.", { id: "Death" }),
    ...(["maxHealth", "armor", "magicResist", "attackDamage", "abilityPower", "attackSpeed"] as const).map((key) => gain(key, (context) => crown(context), { mode: "percent", label: "Supremacy" })),
    gain("abilityHaste", (context) => product(stat("abilityHaste"), crown(context)), { fromBase: true, label: "Supremacy" }),
  ]],
  [663060, [
    { build: () => ({ summary: "", template: "timed-stat-modifier", triggers: [], inputs: [{ id: "excoriate:roll", type: "number", label: "Excoriate Roll", description: "The random part of the extra critical strike damage, in percent. It changes every quarter of a second and is 50 on average.", min: 0, max: 100, step: 5, defaultValue: 50 }] }) },
    inWords("a random part of half the critical strike chance", gain("critDamage", (context) => product({ type: "input", key: "excoriate:roll", coefficient: 0.01, fallback: 50 }, literal(context.number("CritChanceToDamage")), stat("uncappedCritChance")))),
  ]],
  [2138, [shared("Elixir", gain("maxHealth", (context) => literal(context.number(/Grants (\d+) Health/)))), movement]],
  [2139, [
    shared("Elixir", gain("abilityPower", (context) => literal(context.number(/Grants (\d+) Ability Power/)))),
    shared("Elixir", bonus((context) => literal(context.number(/deals (\d+) bonus true damage/)), { on: ["attack", "ability"], type: "true", cooldown: /\(\s*(\d+)s against champions/ })),
  ]],
  [2140, [shared("Elixir", gain("attackDamage", (context) => literal(context.number(/Grants (\d+) Attack Damage/)))), healing]],

  // The side that takes the damage
  [3047, plating(/by (\d+)%/)],
  [3174, [...plating("DamageReduction"), guard("ShieldAmountCalc", { after: { physical: true }, against: "physical", lasts: "ShieldDuration", cooldown: "Cooldown" })]],
  [3173, [guard("ShieldAmountCalc", { after: { magic: true }, against: "magic", lasts: "ShieldDuration", cooldown: "Cooldown" })]],
  [3082, [custom((context) => ({ summary: `Rock Solid: attacks deal ${context.number("BlockBase")} less damage, at most ${context.number("WardenDamageMax") * 100}% of the hit`, template: "conditional-amplifier", triggers: [opening(context, "rock-solid", [{ type: "block", key: "rock-solid", label: "Rock Solid", from: ["basic"], firstHit: true, formula: context.value("BlockBase"), maximumShare: context.number("WardenDamageMax") }], [])] }))]],
  [3143, [softerCrits("PercentCritDamageReduction"), slows]],
  [3157, [stasis("Time Stop")]],
  [2420, [stasis("Time Stop")]],
  [3102, annul], [3814, annul], [4632, annul],
  [3053, [gain("attackDamage", "BonusAD"), shared("Lifeline", lifeline("ShieldSize", { below: "LowHealthThreshold", lasts: "ShieldDuration", fadesAfter: "TimeBeforeDecay" }))]],
  [6673, [shared("Lifeline", lifeline("ShieldAmount", { below: "HealthThreshold", lasts: "ShieldDuration" }))]],
  [3156, [shared("Lifeline", lifeline(either("MeleeItemCalcValue", "RangedItemCalcValue"), { below: "LowHealthThreshold", lasts: "ShieldDuration", against: "magic" })), healing]],
  [3155, [shared("Lifeline", lifeline(either("MeleeItemCalcValue", "RangedItemCalcValue"), { below: "LowHealthThreshold", lasts: "ShieldLifetime", against: "magic" }))]],
  [2525, [shared("Lifeline", custom((context) => ({
    summary: `Lifeline: ${describeFormula(context.value("MaxHealthGain"))} health and ${describeFormula(context.value("TotalHealthRegen"))} healing over ${context.number("Duration")} seconds below ${context.number("LowHealthThreshold") * 100}% health`, template: "shield-with-lockout",
    triggers: [{ id: `${context.key}:lifeline`, event: "incoming-damage", priority: 10, conditions: [{ type: "event-value", key: "healthAfter", operator: "lt", value: context.number("LowHealthThreshold") }, { type: "state-inactive", key: "lifeline-cooldown" }], operations: [
      { type: "gain-health", label: "Lifeline", formula: context.value("MaxHealthGain"), heals: context.value("TotalHealthRegen"), duration: context.time("Duration") },
      { type: "set-state", key: "lifeline-cooldown", value: literal(1), duration: context.cooldown("Cooldown"), label: "Lifeline Cooldown" },
    ] }],
  }))), movement]],
  [2504, [guard("ShieldCalc", { against: "magic", setting: { label: "Magebane Shield", description: "The shield is ready because no magic damage was taken recently.", startsOn: true } })]],
  [3072, [guard("OvershieldCalc", { setting: { label: "Full Ichorshield", description: "Earlier healing filled the shield." } }), healing]],
  [3190, [guard("ShieldAmount", { lasts: "ShieldDuration", fadesAfter: 0, setting: active("The target uses it at the start of the fight.") })]],
  [663193, [guard("TotalShield", { lasts: "ShieldDuration", fadesAfter: 0, setting: active("The target uses it at the start of the fight.") })]],
  [1103, [guard("MaxShield", { setting: { label: "Mosstomper Shield", description: "The full-grown companion gave its shield." } })]],
  [3869, [firstHits(either("MeleeShieldDRPercentage", "RangedShieldDRPercentage"), "ShieldLingerAfterInitiallyPopped"), vision]],
  [664644, [firstHits("ShieldDRPercentage", "ShieldLingerAfterInitiallyPopped")]],
  [6333, [custom((context) => {
    const share = either("MeleeItemCalcValue", "RangedItemCalcValue")(context);
    return { summary: `Ignore Pain: part of physical and magic damage comes as true damage over ${context.number("BleedDurationWorst")} seconds`, template: "scheduled-damage", triggers: [opening(context, "ignore-pain", [{ type: "defer-damage", label: "Ignore Pain", share, seconds: context.time("BleedDurationWorst") }], [])] };
  }), healing]],
  [6665, [afterCombat(["armor", "magicResist"], "BonusResistPercentage", /After (\d+) seconds/)]],
  [4401, [custom((context) => ({
    summary: `Steadfast: ${context.number("BonusMagicResist")} magic resist after taking magic damage ${context.number("MaxStacks")} times`, template: "timed-stat-modifier",
    triggers: [
      opening(context, "steadfast", [{ type: "stat-modifier", key: "steadfast", stat: "magicResist", mode: "flat", formula: product(context.value("BonusMagicResist"), reached(state("steadfast"), context.number("MaxStacks"))), activeWhileState: "steadfast", label: "Steadfast Magic Resist" }], []),
      // The files allow one stack per second.
      { id: `${context.key}:steadfast-stack`, event: "after-damage", priority: 12, conditions: [taking, { type: "event-value", key: "magic", operator: "eq", value: true }, { type: "state-inactive", key: "steadfast-wait" }], operations: [
        { type: "increment-state", key: "steadfast", amount: literal(1), maximum: literal(context.number("MaxStacks")), duration: context.time("BuffDuration"), label: "Steadfast Stacks" },
        { type: "set-state", key: "steadfast-wait", value: literal(1), duration: context.time("StackRefreshTimer"), label: "Steadfast Cooldown" },
      ] },
    ],
  })), movement]],
  [663059, [gain("magicResist", "MRMod", { mode: "percent" }), multiplier((context) => lowest(context.value("DRMax"), context.value("{d6e744d1}")), { applies: "taken", reduces: true, from: [...abilities, "item", "rune"] })]],
  [663058, [gain("armor", "ARMod", { mode: "percent" }), custom((context) => {
    const chance = lowest(context.value("MaxBlock"), context.value("{7d38e7d6}"));
    const block = (id: string, event: "before-damage" | "after-damage", formula: FormulaNode): EffectTriggerDefinition => ({ id: `${context.key}:${id}`, event, priority: 5, conditions: [taking, { type: "action-kind", value: "attack" }, { type: "event-value", key: "averaged", operator: "eq", value: true }], operations: [{ type: "damage-amplifier", key: "block-chance", applies: "taken", formula, label: "Block Chance" }] });
    return { summary: `Block Chance: ${describeFormula(chance, true)} of attacks deal no damage on average`, template: "conditional-amplifier", triggers: [block("block", "before-damage", product(chance, literal(-1))), block("block-over", "after-damage", literal(0))] };
  }), aside("With single results, set an attack to miss to have it blocked.")]],
  [2051, [custom((context) => ({ summary: `Undaunted: every hit deals ${context.number(/Blocks (\d+) damage/)} less damage, and damage over time ${context.number(/(\d+)% effectiveness/)}% of that`, template: "conditional-amplifier", triggers: [opening(context, "undaunted", [{ type: "flat-reduction", label: "Undaunted", formula: literal(context.number(/Blocks (\d+) damage/)), maximumShare: 1, overTimeShare: context.number(/(\d+)% effectiveness/) / 100 }], [])] })), healing]],
  [667101, [enter("Double Down Stacks", "Takedowns since the last death. Each one raises the damage taken.", { id: "DoubleDownStack", max: "MaxStacks", defensive: true }), multiplier((context) => product(literal(context.number(/take (\d+)% increased damage/i) / 100), entered(context, "DoubleDownStack")), { applies: "taken" }), gold]],
  [6660, [immolate]],
  [3068, [immolate]],
  [6664, [immolate, aside("Desolate only starts after a kill.")]],
  [2502, [pulse("DrainCalc", { every: "Cooldown", type: "magic", setting: inRange("Anguish Reaches Target") }), healing]],
  [3065, [fixed("shields on the owner are stronger", (source) => ({ stat: "shieldsReceived", mode: "total-percent", value: source.value("ShieldIncrease") }))]],

  // Items whose effect cannot change this result
  [3076, [reflects]], [3075, [reflects]],
  [3026, [aside("The target comes back after the kill. The result ends at the kill itself.")]],
  [6609, [wounds("physical")]], [3123, [wounds("physical")]], [3165, [wounds("magic")]], [3033, [wounds("physical")]], [3916, [wounds("magic")]],
  [3504, [allies]], [6616, [allies]], [6620, [allies]], [6617, [allies]], [3222, [allies]], [3870, [allies, vision]], [3109, [allies]],
  [4629, [movement]], [663172, [movement]], [3171, [insight, movement]], [3158, [insight]], [1102, [movement]],
  [1083, [healing, gold]], [1120, [minions]], [1056, [minions]], [1054, [healing, minions]],
]);

function crown(context: PassiveContext) {
  return sum(context.value("AmpBase"), product(context.value("AmpGain"), entered(context, "Takedown")), product(context.value("AmpPenality"), entered(context, "Death")));
}

const legend = (perStack: string, start: string) => (context: PassiveContext) => sum(context.value(start), product(context.value(perStack), entered(context, "LegendStack")));
const legendStacks = enter("Legend Stacks", "Stacks collected during the game.", { id: "LegendStack", max: "MaxLegendStacks" });

/** Runes that change more than one listed stat. */
export const runeParts: ReadonlyMap<number, GearPart[]> = new Map<number, GearPart[]>([
  // Damage
  [8128, [
    enter("Souls", "Souls collected during the game.", { id: "Soul" }),
    bonus((context) => sum(context.value("TotalDamage"), product(context.value("DamagePerSoulEssence"), entered(context, "Soul"))), { on: ["attack", "ability"], below: "HarvestThreshold", cooldown: "Cooldown", type: "adaptive", weighs: { attackDamage: "ADRatio", abilityPower: "APRatio" } }),
  ]],
  [8369, [multiplier("DamageAmp", { within: "Duration", oncePerCombo: true, everything: true, setting: { label: "First Strike Ready", description: "The attacker hits first.", startsOn: true, offensive: true } }), gold]],
  [8017, [inWords("more damage while the target is above the health limit", multiplier((context) => product(context.value("BonusPercentDamage"), sum(literal(1), product(targetBelow(context.number("EnemyHealthPercentageThreshold")), literal(-1)))), { live: true }))]],
  [8299, [inWords("more damage the lower the own health is", multiplier((context) => {
    const [start, end] = [context.number("HealthThresholdStart"), context.number("HealthThresholdEnd")];
    const missingShare = stat("missingHealthShare");
    return product(reached(missingShare, 1 - start), between(context.value("MinBonusDamagePercent"), context.value("MaxBonusDamagePercent"), product(sum(missingShare, literal(start - 1)), literal(1 / (start - end))), "own missing health"));
  }))]],
  [8229, [withParameter(inWords("adaptive damage, more over a longer distance", bonus((context) => product(context.value("DamageCalc"), sum(literal(1), product(context.value("MaxDamageAmp"), distance(context, "MaxRange", []).share))), {
    on: ["ability"], cooldown: "CooldownCalc", after: wikiGear.cometFlight.seconds, type: "adaptive", weighs: { attackDamage: "ADRatio", abilityPower: "APRatio" },
  })), (context) => distance(context, "MaxRange", ["Q", "W", "E", "R"]).parameter)]],
  [8214, [
    enter("Aery Return Time", "Seconds Aery needs to fly back after staying with the target. Less when you walk toward her.", { id: "AeryReturn", step: 0.5 }),
    bonus("DamageCalc", { on: ["attack", "ability", "summonerBurn"], onTicks: true, cooldown: wikiGear.aeryAway.seconds, extraWait: (context) => entered(context, "AeryReturn"), after: wikiGear.aeryFlight.seconds, type: "adaptive", weighs: { attackDamage: "DamageADRatio", abilityPower: "DamageAPRatio" } })]],
  [8992, [withParameter(custom((context) => {
    const chosen: FormulaNode = { type: "input", key: optionId("Deathfire Seconds") + context.number("Duration"), fallback: context.number("Duration") };
    const rate = context.number("TicksPerSecond");
    const each = context.value("DamageCalc");
    return {
      summary: "Deathfire Touch: burns after every ability, longer for abilities that hit one target", template: "scheduled-damage",
      triggers: at(context, "deathfire", ["ability"], 16, [
        { type: "increment-state", key: "deathfire", amount: literal(1), maximum: literal(1), duration: chosen, label: "Deathfire Active" },
        { type: "schedule-damage", label: "Deathfire Touch", damageType: "magic", formula: product(each, chosen), formulaLabel: "magic damage every half second", delay: literal(1 / rate), tickCount: product(chosen, literal(rate)), tickInterval: literal(1 / rate), replaceKey: "deathfire", keepTicks: true, grows: { state: "deathfire", after: context.number("TimeToAmp"), share: context.number("DamageMultiplier") } },
      ]),
    };
  }), (context) => ({ on: ["Q", "W", "E", "R"], definition: { ...stepNumber("Deathfire Seconds", context.number("Duration"), 1), min: context.number("DotDuration"), defaultValue: context.number("Duration") } }))]],
  [8126, [bonus("DamageCalc", { on: ["attack", "ability"], option: "Target Is Impaired", cooldown: "Cooldown", type: "true" })]],
  [8143, [bonus("BaseDamage", { on: ["attack", "ability"], option: "After Dash or Stealth", cooldown: "Cooldown", type: "true" })]],
  [8437, [
    enter("Grasp Health", "Max health collected from earlier hits.", { id: "GraspHealth", step: 5 }), inWords("the health you enter", gain("maxHealth", (context) => entered(context, "GraspHealth"), { label: "Collected" })),
    custom((context) => ({
      summary: `Grasp of the Undying: ${Number((context.number("PercentHealthDamage") * 100).toFixed(2))}% of max health as magic damage every ${context.number("TriggerTime")} seconds of combat, less for ranged champions`, template: "limited-attack-state",
      triggers: [
        ...at(context, "grasp", ["attack"], 20, [
          context.hit("Grasp of the Undying", "magic", context.value("DamageCalc")), { type: "consume-state", key: "combat", label: "Grasp Used" },
          { type: "stat-modifier", key: "grasp-health", stat: "maxHealth", mode: "flat", formula: product(state("grasps"), byRange(context.value("MaxHealthPerProc"), context.value("RangedHealthPerProc"))), activeWhileState: "grasps", label: "Grasp Health" },
          { type: "increment-state", key: "grasps", amount: literal(1), label: "Grasp Hits" },
        ], [{ type: "state-value", key: "since:combat", operator: "gte", value: context.number("TriggerTime") }]),
        { id: `${context.key}:combat`, event: "after-damage", priority: 10, conditions: [dealing, { type: "event-value", key: "dealt", operator: "eq", value: true }], operations: [{ type: "set-state", key: "combat", value: literal(1), duration: context.time("Window"), label: "Grasp Combat" }] },
      ],
    })), healing,
  ]],
  [8401, [withParameter(bonus((context) => sum({ type: "level-interpolation", start: context.number("ProcBaseMin"), end: context.number("ProcBaseMax") }, product(percent(context.value("BonusHealthRatio")), stat("bonusMaxHealth")),
    product(percent(context.value("ShieldRatio")), { type: "input", key: "passiveNewShieldAmount", fallback: 0 })), { when: [{ type: "parameter", key: "passiveNewShieldAmount", operator: "gte", value: 1 }], type: "adaptive" }),
  () => ({ on: ["AA"], definition: { id: "passiveNewShieldAmount", type: "number", label: "New Shield Amount", min: 0, max: 3000, step: 10, defaultValue: 0 } }))]],
  [8224, [
    multiplier("AOEAmp", { on: ["R"], from: ["R"], when: [notPicked(optionId("Ultimate Hits One Target"))] }), multiplier("DamageAmp", { on: ["R"], from: ["R"], option: "Ultimate Hits One Target" }),
    aside("The shorter cooldown needs a takedown."),
  ]],
  [8008, [
    gain("attackSpeed", "ASPerStack", { on: ["attack"], stacks: "MaxStacks", within: "Duration" }),
    bonus("NoteDamage", { type: "adaptive", when: (context) => [{ type: "state-value", key: "gain-attackspeed", operator: "gte", value: context.number("MaxStacks") }] }),
  ]],
  [9923, [custom((context) => ({
    summary: `Hail of Blades: attack speed and bonus true damage for ${context.number("NumHits")} attacks`, template: "arm-next-hit",
    triggers: [
      opening(context, "hail-speed", [{ type: "stat-modifier", key: "hail-speed", stat: "attackSpeed", mode: "percent", formula: byRange(context.value("ASBoost"), context.value("ASBoostRanged")), activeWhileState: "hail", label: "Hail of Blades Attack Speed" }], []),
      ...at(context, "hail-start", ["attack"], 10, [
        { type: "set-state", key: "hail", value: literal(context.number("NumHits")), duration: context.time("Duration"), label: "Hail of Blades Attacks" },
        { type: "set-state", key: "hail-cooldown", value: literal(1), duration: context.cooldown("Cooldown"), label: "Hail of Blades Cooldown" },
      ], [{ type: "state-inactive", key: "hail-cooldown" }]),
      ...at(context, "hail-hit", ["attack"], 20, [context.hit("Hail of Blades", "true", context.value("BonusDamage")), { type: "decrement-state", key: "hail", amount: literal(1), refreshDuration: context.time("Duration"), label: "Hail of Blades Attack Used" }], [{ type: "state-active", key: "hail" }]),
      ...at(context, "hail-reset", ["cast"], 15, [{ type: "increment-state", key: "hail", amount: literal(context.number(/limit by (\d+)/)), keepDuration: true, label: "Hail of Blades Extra Attack" }], [{ type: "state-active", key: "hail" }, picked(optionId(RESETS))]),
    ],
    // Every reset while the effect runs gives one more attack.
    parameters: [{ on: ["Q", "W", "E", "R"], definition: { id: optionId(RESETS), type: "boolean", label: RESETS, defaultValue: false } }],
  }))]],
  [8439, [bonus("DamageCalc", {
    on: ["ability", "disable"], option: IMMOBILIZES, cooldown: "Cooldown", after: "DelayBeforeBurst", type: "magic",
    also: (context) => ([["armor", "ArmorBuff"], ["magicResist", "MagicResistBuff"]] as const).map(([key, name]) => ({ type: "stat-modifier" as const, key: `aftershock-${key}`, stat: key, mode: "flat" as const, fromBase: true, formula: lowest(context.value(name), context.value("MaxResistCalc")), duration: context.time("DelayBeforeBurst"), label: "Aftershock Resistances" })),
  })]],

  // Stats
  [8233, [gain("adaptiveForce", "AdaptiveForceCalc", { when: (context) => [{ type: "own-health", operator: "gte", value: context.number("HealthPercent") }] })]],
  [8236, [minutes, inWords("grows every 10 minutes", gain("adaptiveForce", (context) => {
    const steps: FormulaNode = { type: "floor", node: product(minutesPlayed, literal(1 / context.number("UpdateAfterMinutes"))) };
    return product(context.value("AdaptiveAP"), literal(0.5), steps, sum(steps, literal(1)));
  }))]],
  [8232, [gain("adaptiveForce", "AdaptiveForceCalc", { setting: { label: "In the River", description: "The champion stands in the river." } }), movement]],
  [8316, [
    gain("abilityHaste", (context) => product(context.value("HastePerStack"), stat("itemStatKinds"))),
    inWords("two steps by the number of different stats", gain("adaptiveForce", (context) => {
      const [low, high] = [context.value("{1b48f5ea}"), context.value("{55d14eea}")];
      return sum(product(low, reached(stat("itemStatKinds"), context.number(/at (\d+) and/))), product(sum(high, product(low, literal(-1))), reached(stat("itemStatKinds"), context.number(/and (\d+) stacks/))));
    })),
  ]],
  [9104, [legendStacks, gain("attackSpeed", legend("AttackSpeedPerStack", "AttackSpeedBase"))]],
  [9105, [legendStacks, gain("basicHaste", legend("HastePerStack", "HasteBase"))]],
  [9103, [legendStacks, inWords("extra max health at full stacks", gain("maxHealth", (context) => product(context.value("BonusHealth"), reached(entered(context, "LegendStack"), context.number("MaxLegendStacks"))))), healing]],
  [8226, [enter("Manaflow Band Mana", "Extra max mana this rune has collected.", { id: "ManaflowBand", max: "MaxManaIncrease", step: 25 }), inWords("the mana you enter", gain("mana", (context) => entered(context, "ManaflowBand")))]],
  [8451, [
    enter("Life Essence", "Minions and monsters that died nearby.", { id: "LifeEssence" }),
    inWords("grows with the life essence you enter", gain("maxHealth", (context) => product(context.value("FlatHealthPerTier"), { type: "floor", node: product(entered(context, "LifeEssence"), literal(1 / context.number("UnitsPerTier"))) }))),
    inWords("a share of max health once fully grown", gain("maxHealth", (context) => product(context.value("ThresholdMaxHealthRatio"), reached(entered(context, "LifeEssence"), context.number("ThresholdUnits"))), { mode: "percent", label: "Full Growth" })),
  ]],
  [8345, [
    custom((context) => ({ summary: "", template: "timed-stat-modifier", triggers: [], inputs: [{ id: `${context.key}:Biscuit`, type: "number", label: "Biscuits Used", description: "Biscuits eaten or sold.", min: 0, max: context.number("SwapOverMinute") / context.number("BiscuitMinuteInterval"), step: 1, defaultValue: 0 }] })),
    gain("maxHealth", (context) => product(context.value("PermanentHP"), entered(context, "Biscuit"))), healing,
  ]],
  [8429, [minutes, ...(["armor", "magicResist"] as const).map((key) => inWords("a flat amount and a small share of the total, late in the game", gain(key, (context) => product(context.value(key === "armor" ? "ArmorCalcTooltip" : "MagicResistCalcTooltip"), reached(minutesPlayed, context.number("MinutesRequired"))), { fromBase: true })))]],
  [8210, [gain("abilityHaste", (context) => ({ type: "level-breakpoints", base: 0, initialPerLevel: 0, breakpoints: ([["LevelToTurnOn", "HasteBonus1"], ["LevelToTurnOn2", "HasteBonus2"]] as const).map(([level, bonusName]) => ({ level: context.number(level), perLevel: 0, bonus: Math.round(context.number(bonusName) * 100) })) })), aside("The shorter cooldowns at level 11 need a takedown.")]],
  [8106, [enter("Bounty Hunter Stacks", "Enemy champions taken down at least once.", { id: "BountyHunterStack", max: 5 }), gain("ultimateHaste", (context) => sum(context.value("StartingUltAH"), product(context.value("AdditionalUltAH"), entered(context, "BountyHunterStack"))))]],
  [8313, [gain("adaptiveForce", () => literal(wikiGear.elixirOfForce.adaptiveForce), { setting: { label: "Elixir of Force", description: "The elixir from level 6 is active." }, when: (context) => [{ type: "level", operator: "gte", value: context.number("SecondElixirLevel") }] }), aside("The skill point of the last elixir is part of the ability ranks you enter.")]],
  [8347, [fixed("item effects recharge faster", (source) => ({ stat: "itemHaste", mode: "flat", values: [source.value("ItemHaste")] })), fixed("summoner spells recharge faster", (source) => ({ stat: "summonerHaste", mode: "flat", values: [source.value("SummonerHaste")] }))]],

  // The side that takes the damage
  [8473, [custom((context) => {
    const ready = { id: `${context.key}:Ready`, type: "boolean" as const, label: "Bone Plating Ready", description: "The rune is not on cooldown at the start of the fight.", defaultValue: true, side: "defender" as const };
    return {
      summary: `Bone Plating: after the first hit, the next ${context.number("BlockCount")} hits deal less damage`, template: "limited-attack-state", inputs: [ready],
      triggers: [{ id: `${context.key}:block`, event: "after-damage", priority: 10, conditions: [taking, { type: "event-value", key: "dealt", operator: "eq", value: true }, notPicked(ready.id, false), { type: "state-inactive", key: "plating-cooldown" }], operations: [
        { type: "block", key: "bone-plating", label: "Bone Plating", formula: context.value("BlockCalc"), charges: context.value("BlockCount"), duration: context.time("BlockDuration") },
        { type: "set-state", key: "plating-cooldown", value: literal(1), duration: context.time("Cooldown"), label: "Bone Plating Cooldown" },
      ] }],
    };
  })]],
  [8242, (["armor", "magicResist"] as const).map((key) => gain(key, "ResistMin", { setting: { label: "Crowd Controlled", description: "The champion is under crowd control during the combo." } }))],
  [8453, [fixed("heal and shield power", (source) => ({ stat: "healShieldPower", mode: "flat", values: [source.value("HealShieldPower")] })), lowHealthShields((context) => context.number(/(\d+)% stronger/) / 100, (context) => context.number(/below (\d+)% health/) / 100), healing]],
]);
