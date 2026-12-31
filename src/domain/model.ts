import type { FormulaNode } from "./formula";

export type DamageType = "physical" | "magic" | "true";
export type Coverage = "modeled" | "partial" | "out-of-scope" | "unsupported";

export type CombatRole = "attacker" | "defender" | "both" | "neither";
export type ReviewDisposition = "template" | "custom" | "out-of-scope";
export type EffectTemplateId =
  | "direct-damage"
  | "arm-next-hit"
  | "timed-on-hit"
  | "on-hit"
  | "stacking-proc"
  | "mark-and-consume"
  | "timed-stat-modifier"
  | "conditional-amplifier"
  | "resistance-modifier"
  | "cooldown-modifier"
  | "shield-with-lockout"
  | "scheduled-damage"
  | "multi-hit-action"
  | "limited-attack-state"
  | "automatic-attack-sequence"
  | "recurring-attack-state"
  | "attack-cycle";

export type EffectEvent =
  | "scenario-start"
  | "action-start"
  | "cast"
  | "basic-attack-hit"
  | "ability-hit"
  /** Follows every basic attack that lands and every ability that applies on-hit effects. */
  | "on-hit"
  /** An ability that deals no direct damage puts crowd control on the target. */
  | "crowd-control-hit"
  | "before-damage"
  | "after-damage"
  /** The owner is about to lose health, before shields absorb anything. */
  | "incoming-damage"
  | "action-complete"
  | "time-advanced"
  /** A pet or clone of the owner hits with an attack of its own. */
  | "summon-hit"
  /** A summoner spell is used, also when an ability copies it. */
  | "summoner-cast"
  | "expiry"
  /** A second health bar ran out and the champion fights on with the first. */
  | "health-bar-lost"
  | "target-death";

export type StateScope = "participant" | "source" | "target" | "source-target";
export type RuntimeStat = "attackDamage" | "abilityPower" | "armor" | "magicResist" | "attackSpeed" | "adaptiveForce" | "maxHealth" | "mana" | "critChance" | "critDamage" | "lethality" | "percentArmorPen" | "percentMagicPen" | "abilityHaste" | "basicHaste" | "ultimateHaste" | "healShieldPower"
  /** Ignores a share of the armor beyond the base value only. */
  | "percentBonusArmorPen"
  /** The same, but only for damage that critical strikes deal. */
  | "criticalBonusArmorPen"
  /** The share of max health a champion can have at most, while max health itself stays the same. */
  | "healthLimit";

/** What a damage packet comes from: the plain attack, a champion ability or passive, or gear. */
export type DamageSource = "attack" | "Q" | "W" | "E" | "R" | "P" | "item" | "rune" | "summoner";
/** Damage of an ability or passive that the game treats as basic attack damage keeps its own source. */
export type DamageOrigin = DamageSource | `basic ${DamageSource}`;

export type EffectCondition =
  | { type: "action-kind"; value: ComboAction["kind"] }
  | { type: "action-id"; value: string }
  | { type: "source-id"; value: string }
  /** The ability slot being cast, for effects that belong to no single champion. */
  | { type: "ability-key"; value: string }
  | { type: "event-value"; key: string; operator: "eq" | "gte" | "lt"; value: boolean | number }
  /** Which side of the fight owns the effect. Events after damage reach both. */
  | { type: "side"; value: "attacker" | "defender" }
  /** The owner dealt at least this share of the target's max health within the last seconds. */
  | { type: "recent-damage"; seconds: number; share: number }
  | { type: "rank-at-least"; sourceId: string; value: number }
  | { type: "hit"; value: boolean }
  | { type: "state-active"; key: string; scope?: StateScope }
  | { type: "state-inactive"; key: string; scope?: StateScope }
  | { type: "state-value"; key: string; operator: "eq" | "gte" | "lt"; value: number; scope?: StateScope }
  | { type: "parameter"; key: string; operator: "eq" | "neq" | "gte" | "lt"; value: boolean | number | string }
  | { type: "level"; operator: "gte" | "lt"; value: number }
  /** The share of health left on the side that owns the effect. */
  | { type: "own-health"; operator: "gte" | "lt"; value: number }
  | { type: "target-champion"; value: boolean }
  | { type: "target-health"; operator: "gte" | "lt"; value: number }
  | { type: "damage-type"; value: DamageType };

export type EffectOperation =
  | { type: "set-state"; key: string; scope?: StateScope; value: FormulaNode; duration?: FormulaNode; label: string }
  | { type: "increment-state"; key: string; scope?: StateScope; amount: FormulaNode; maximum?: FormulaNode; duration?: FormulaNode; keepDuration?: boolean; label: string }
  | { type: "decrement-state"; key: string; scope?: StateScope; amount: FormulaNode; refreshDuration?: FormulaNode; label: string }
  | { type: "consume-state"; key: string; scope?: StateScope; label: string }
  | { type: "extend-state"; key: string; scope?: StateScope; duration: FormulaNode; /** Never leaves more than this many seconds, unless there already were. */ atMost?: FormulaNode; label: string }
  | {
      type: "damage";
      label: string;
      damageType: DamageType | "adaptive";
      formula: FormulaNode;
      formulaLabel: string;
      critical?: "never" | "attack";
      /** The game treats this as basic attack damage. */
      basic?: boolean;
      /** Weighs AD against AP by these ratios instead of comparing the stats themselves. */
      adaptive?: { attackDamage: number; abilityPower: number; tie: "physical" | "magic" };
    }
  /** Swaps the plain damage of the current attack for other packets. */
  | { type: "replace-attack"; label: string; formulaLabel: string; parts: Array<{ damageType: DamageType; formula: FormulaNode; critical?: "never" | "attack" }>; /** The strike that replaces the attack does not apply on-hit effects. */ withoutOnHit?: boolean; /** It deals this share of the damage of on-hit effects and of items that work with attacks. */ onHitShare?: number }
  /** An extra strike of the same attack that applies on-hit effects once more. */
  | { type: "repeat-on-hit"; label: string }
  /** Takes away every shield of the other side. */
  | { type: "destroy-shields"; label: string }
  /** Deals what is left of damage over time at once. The key is the replaceKey of the scheduled damage. */
  | { type: "release-damage"; key: string; label: string }
  /** The ability that is being cast lands a second time. */
  | { type: "repeat-cast"; label: string }
  /** Kills a target whose health is below the amount after this hit, or after any damage while it lasts. With a damage type the amount is reduced by resistances first. */
  | { type: "execute"; key: string; label: string; formula: FormulaNode; damageType?: DamageType; countShields?: boolean; duration?: FormulaNode; /** Counts for all later damage. */ stays?: boolean }
  /** Takes a fixed amount off every separate hit before resistances, up to a share of that hit. */
  /** This side gains max health together with that much health, and heals over the same time. */
  | { type: "gain-health"; label: string; formula: FormulaNode; heals: FormulaNode; duration: FormulaNode }
  /** This side gets health back at once. Whatever makes shields on it stronger does the same for this. */
  | { type: "heal"; label: string; formula: FormulaNode }
  /** The other side gets this much less from healing. */
  | { type: "wounds"; label: string; formula: FormulaNode; duration: FormulaNode }
  /** Takes away what summoner spells of the other side still do to this side, except wounds. */
  | { type: "cleanse"; label: string }
  /** The bonus damage of effects that count as critical strikes is this much smaller against this side. */
  | { type: "soften-critical"; label: string; formula: FormulaNode }
  /** Stops the first ability that reaches this side, with everything it would have started. */
  | { type: "spell-shield"; label: string }
  /** Shields this side gets while its health is below a share are stronger. */
  | { type: "shield-boost"; label: string; below: number; formula: FormulaNode }
  | { type: "flat-reduction"; label: string; formula: FormulaNode; maximumShare: number; /** Damage over time is only lowered by this share of the amount. */ overTimeShare?: number; /** Only this type is reduced. Every type when left out. */ damageType?: DamageType; duration?: FormulaNode }
  /** Takes a fixed amount off the damage of a step after resistances. Each step uses one charge. */
  | { type: "block"; key: string; label: string; formula: FormulaNode; maximumShare?: number; /** "basic" is all basic attack damage. */ from?: Array<DamageSource | "basic">; /** Counts once per cast, for its first hit. */ firstHit?: boolean; charges?: FormulaNode; duration?: FormulaNode }
  /** A share of the physical and magic damage taken comes later as true damage instead. */
  | { type: "defer-damage"; label: string; share: FormulaNode; seconds: FormulaNode }
  /** Lowers the shields the other side has now and gains while it lasts. Shields against magic damage only are left alone. */
  | { type: "shield-reduction"; label: string; formula: FormulaNode; duration: FormulaNode }
  /** A health bar that has to run out first. Damage beyond it is lost. */
  | { type: "second-health"; label: string; formula: FormulaNode }
  /** Without a duration the shield stays until it is broken. With a damage type it only absorbs that damage. */
  | { type: "shield"; damageType?: DamageType; label: string; formula: FormulaNode; duration?: FormulaNode; /** The shield fades to nothing over its duration, after this many seconds at full strength. */ fadesAfter?: number; lockoutKey?: string; lockoutDuration?: FormulaNode }
  | { type: "stat-modifier"; key: string; stat: RuntimeStat; mode: "flat" | "percent"; formula: FormulaNode; duration?: FormulaNode; activeWhileState?: string; /** Only while a shield from this source holds, such as "champion:54:P". */ activeWhileShield?: string; /** Reads stats from before any other modifier. */ fromBase?: boolean; /** Extra base health, which does not count as bonus health. */ asBase?: boolean; /** Changes the stat of the other side instead of the owner's. */ opponent?: boolean; /** Worked out after all other stat changes, because it follows from them. */ last?: boolean; /** The most attacks per second while this holds, or the usual limit plus what this gives. */ attackSpeedCap?: number | "gain"; label: string }
  /** Changes damage the owner deals, or takes. With `as` the amount is added as a separate damage type. */
  | { type: "damage-amplifier"; key: string; damageType?: DamageType; applies?: "dealt" | "taken"; as?: DamageType; /** Only damage from these sources. "basic" is all basic attack damage. */ from?: Array<DamageSource | "basic">; /** Counts as a critical strike. */ critical?: boolean; /** Worked out again for every hit, for amounts that follow health or time. */ live?: boolean; /** Also adds to damage that other amplifiers leave alone, such as that of summoner spells. */ everything?: boolean; formula: FormulaNode; duration?: FormulaNode; label: string }
  | { type: "resistance-modifier"; key: string; stat: "armor" | "magicResist"; mode: "flat-reduction" | "percent-reduction"; formula: FormulaNode; /** Seconds before it starts. The duration counts from there. */ delay?: FormulaNode; duration?: FormulaNode; label: string }
  /** The attack of this step is a critical strike, for this multiple of its damage unless its own critical strike deals more. */
  | { type: "critical-strike"; label: string; formula: FormulaNode }
  /** "basic-abilities" and "ultimate" stand for the abilities of whoever owns the effect, and "this-ability" for the one of the current step. */
  | { type: "cooldown-modifier"; sourceId: string; mode: "remaining-flat" | "remaining-percent" | "total-percent" | "set-total" | /** Ready after this many seconds at the latest. */ "at-most" | /** Extra haste for this ability alone, right after its cast. */ "haste"; formula: FormulaNode; label: string }
  | {
      type: "schedule-damage";
      label: string;
      damageType: DamageType | "adaptive";
      adaptive?: { attackDamage: number; abilityPower: number; tie: "physical" | "magic" };
      formula: FormulaNode;
      delay: FormulaNode;
      formulaLabel: string;
      tickCount?: FormulaNode;
      tickInterval?: FormulaNode;
      replaceKey?: string;
      /** A repeated application lengthens the effect without restarting its tick timer. */
      keepTicks?: boolean;
      /** Ticks that come this long after the state began deal a larger share. */
      grows?: { state: string; after: number; share: number };
      scope?: StateScope;
      /** The amount follows from damage that was already reduced, so it is not reduced again. */
      settled?: boolean;
    }
  /** Something that fights along at its own pace until the last step of the combo. The first attack comes one full attack after the delay. */
  | {
      type: "summon"; key: string; label: string; damageType: DamageType; formula: FormulaNode; formulaLabel: string;
      /** Attacks per second, read again for every attack. */
      rate: FormulaNode;
      delay?: FormulaNode; duration?: FormulaNode;
      /** The share of on-hit damage it applies. Runes never count. Without it there are no on-hit effects. */
      onHit?: FormulaNode;
      /** It copies the attacks of the owner: basic attack damage that can strike critically. */
      copies?: boolean;
      /** The game treats its hits as basic attack damage. */
      basic?: boolean;
      /** It waits while this state of the owner lasts. */
      pausedBy?: string;
    }
  /** Damage over time of an ability that is still running lasts this long again, at the same pace. */
  | { type: "refresh-ticks"; sourceId: string; seconds: FormulaNode; every: FormulaNode; label: string }
  /** That summon attacks right away instead of waiting for its next attack. */
  | { type: "hurry-summon"; key: string; label: string }
  | { type: "trace"; label: string; description: string };

export type EffectTriggerDefinition = {
  id: string;
  event: EffectEvent;
  priority: number;
  conditions: EffectCondition[];
  operations: EffectOperation[];
};

export type EffectProgramDefinition = {
  id: string;
  label: string;
  owner: "champion" | "item" | "rune" | "summoner";
  sourceId: string;
  rankSource?: string;
  /** Ranks that come on top of the points spent, for an ultimate that starts with its first rank. */
  freeRanks?: number;
  /** Effects with the same name work once, even when several items carry them. */
  unique?: string;
  template: EffectTemplateId;
  triggers: EffectTriggerDefinition[];
};

export type ReviewedEffectComponent = {
  id: string;
  label: string;
  description: string;
  relevance: CombatRole;
  disposition: ReviewDisposition;
  coverage: Coverage;
  reason: string;
  template?: EffectTemplateId;
  customHandlerId?: string;
  omissions?: string[];
  formulaBindings?: string[];
  valueBindings?: string[];
};

/** How a hand-written module compares with the patch data it was reviewed against. */
export type ReviewStatus = {
  state: "current" | "auto-updated" | "needs-review";
  reviewedPatch: string | null;
  changes: string[];
};

export type CombatSourceReview = {
  sourceId: string;
  sourceHash: string;
  sourceHashes: Record<string, string>;
  reviewedPatch: string;
  validationNotes: string[];
  components: ReviewedEffectComponent[];
  status?: ReviewStatus;
};

export type EffectKind =
  | "direct-damage"
  | "passive-proc"
  | "next-attack"
  | "stat-buff"
  | "debuff"
  | "shield"
  | "cooldown-modifier"
  | "utility"
  | "healing";

export type ActionParameterDefinition = {
  id: string;
  type: "boolean" | "number" | "select";
  label: string;
  defaultValue: boolean | number | string;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: string; label: string }>;
  /** Makes the basic attack ready at once. */
  resetsAttack?: AttackReset;
  /** The control only matters while these other options are chosen. */
  when?: DamageCondition[];
};

export type ScenarioInputDefinition = ActionParameterDefinition & {
  description: string;
  /** Left out when the setting matters for both sides. */
  side?: "attacker" | "defender";
};

export type ActionDefinition = {
  id: string;
  sourceId: string;
  kind: "attack" | "ability";
  key: string;
  label: string;
  defaultDelay: number;
  parameters: ActionParameterDefinition[];
  cooldownPolicy?: "cast" | "consume-or-expire";
};

export type RankedScaling = {
  stat: "attackDamage" | "abilityPower" | "armor" | "magicResist";
  scope: "base" | "bonus" | "total";
  values: number[];
};

export type SpellEffectDefinition = {
  id: string;
  label: string;
  kind: EffectKind;
  coverage: Coverage;
  description: string;
  damageType?: DamageType;
  formula?: FormulaNode;
  formulaLabel?: string;
};

export type DamageVector = {
  physical: number;
  magic: number;
  true: number;
  total: number;
};

export type ChampionStats = {
  health: number;
  healthPerLevel: number;
  mana: number;
  manaPerLevel: number;
  armor: number;
  armorPerLevel: number;
  magicResist: number;
  magicResistPerLevel: number;
  attackDamage: number;
  attackDamagePerLevel: number;
  attackSpeed: number;
  /** What bonus attack speed is a share of. Many champions have another value here than their base attack speed. */
  attackSpeedRatio?: number;
  /** Critical strike damage as a percentage of the normal hit. */
  critDamage?: number;
  attackSpeedPerLevel: number;
  /** Fewest and most attacks per second. Without them attacks never wait for each other. */
  attackSpeedLimits?: { least: number; most: number };
  /** Shots before the champion has to reload. */
  ammo?: AmmoDefinition;
  moveSpeed: number;
  attackRange: number;
  /** Used for adaptive effects while bonus AD and AP are equal. */
  adaptiveType?: "physical" | "magic";
};

export type AmmoDefinition = {
  shots: number;
  /** Seconds to reload everything. */
  reload: number;
  /** Reloads per second at this much bonus attack speed that is not from levels, at level 1 and with this much from levels. */
  faster?: { bonus: number; first: number; last: number; growth: number };
  /** Seconds without an attack until everything is loaded again. */
  idle?: number;
  /** The time between two shots is not known, so only the reload counts. */
  freeShots?: boolean;
  /** Abilities that load one shot. No other ability resets the attack. */
  loadedBy?: string[];
};

export type AttackReset = {
  /** Only with this option. */
  when?: DamageCondition;
  /** The attack that follows does not make the next one wait either. */
  twice?: true;
  /** Hail of Blades gets no extra attack from it. */
  withoutHail?: true;
};

export type DamageCondition = { parameter: string; values: Array<boolean | number | string> };

/** When damage lands that does not come with the cast itself. All times are in seconds. */
export type DamageOverTime = {
  /** Time before it starts, on top of the cast. */
  delay: number;
  /** The same for a hit that waits for seconds the player chose, such as a channel that ends with a burst. */
  delayInput?: string;
  /** Seconds for every unit of that choice, such as a charge in percent. Without it the choice is in seconds. */
  delayScale?: number;
  /** Time between two ticks. */
  every?: number;
  /** Used instead when the number of hits depends on stats: the full duration and the full number of hits. */
  lasts?: number;
  most?: FormulaNode;
  /** Ticks that share the damage of one hit. */
  ticks?: number;
  /** The first tick comes at the start instead of after one interval. */
  now?: boolean;
  /** This share lands with the cast. */
  upfront?: number;
  /** Every tick deals this share of the first one more or less than the one before it. */
  change?: FormulaNode;
};

export type AbilityDamagePart = {
  label?: string;
  damageType: DamageType;
  formula: FormulaNode;
  /** What a critical strike of this hit deals instead. */
  crit?: FormulaNode;
  /** The share of on-hit damage every hit applies, such as 0.3. Without it the hit applies none. */
  onHit?: FormulaNode;
  /** Values follow the rank of this ability instead, such as a form that belongs to the ultimate. */
  rankOf?: string;
  /** Ranks that come on top of the points spent, for an ultimate that starts with its first rank. */
  freeRanks?: number;
  /** How often this part lands. Absent means once. */
  hits?: FormulaNode;
  over?: DamageOverTime;
  /** Every condition must match the options chosen on the combo step. */
  when?: DamageCondition[];
  /** Shares of the target's max health, for damage that changes at a health threshold. */
  aboveHealth?: number;
  belowHealth?: number;
};

export type AbilityDamageDefinition = {
  parts: AbilityDamagePart[];
  /** A step that matches one of these continues an earlier cast, so it ignores the cooldown. */
  recasts?: DamageCondition[];
};

export type SpellDefinition = {
  key: string;
  name: string;
  description: string;
  icon: string;
  damageType: DamageType | null;
  baseDamage: number[];
  ratioAD: number;
  ratioAP: number;
  ratioArmor: number;
  ratioMagicResist: number;
  cooldown: number[];
  /** Bonus attack speed shortens this cooldown instead of ability haste: the share per 100% bonus attack speed, and the largest share. */
  cooldownByAttackSpeed?: { share: number; most: number };
  /** The cast makes the next basic attack ready at once. */
  resetsAttack?: AttackReset;
  /** Ability haste does not shorten this cooldown. */
  cooldownIgnoresHaste?: boolean;
  /** Bonus armor and magic resist shorten this cooldown, down to the least at this much of both together. */
  cooldownByResistance?: { least: number; at: number };
  /** Every full set of stacks takes this share off the cooldown that is left. */
  cooldownByStacks?: { input: string; per: number; share: number };
  /** Each direction has a cooldown of its own. Every 1% bonus attack speed counts as this much haste for it. */
  directions?: { cooldown: number[]; hastePerAttackSpeed: number };
  /** A hit makes one direction of this ability ready again. */
  refreshesDirectionOf?: string;
  /** The damage of the cast is basic attack damage: always, or with one of these options. */
  basicDamage?: true | { parameter: string; values: string[] };
  classification: Coverage;
  coverageNote: string;
  castable?: boolean;
  appliesOnHit?: boolean;
  /** The game treats the cast as a basic attack: items and runes respond to it as they do to attacks. */
  countsAsAttack?: boolean;
  /** Set only on abilities without direct damage, because a damaging hit already counts by itself. */
  appliesCrowdControl?: boolean;
  /** Any summoner spell this champion uses sets off the damage of this ability too. */
  followsSummonerSpells?: boolean;
  /** Casts the ultimate of another champion. An ultimate without ability power scaling gets this much per attack damage instead. */
  copiesUltimate?: { perAttackDamage: number; perBonusAttackDamage: number };
  actionParameters?: ActionParameterDefinition[];
  scalings?: RankedScaling[];
  calculations?: Record<string, { formula: FormulaNode; displayAsPercent: boolean; unresolvedParts: string[] }>;
  primaryCalculation?: string;
  /** Replaces the single primary calculation when an ability has several hits, versions or damage types. */
  damage?: AbilityDamageDefinition;
  effects?: SpellEffectDefinition[];
  review?: CombatSourceReview;
  actions?: ActionDefinition[];
};

export type PassiveDefinition = {
  key: "P";
  name: string;
  description: string;
  icon: string;
  classification: Coverage;
  coverageNote: string;
  effects: SpellEffectDefinition[];
  review: CombatSourceReview;
};

export type ChampionDefinition = {
  id: number;
  alias: string;
  name: string;
  title: string;
  roles: string[];
  icon: string;
  stats: ChampionStats;
  passive: PassiveDefinition | null;
  spells: SpellDefinition[];
  actions: ActionDefinition[];
  inputs: ScenarioInputDefinition[];
  effectPrograms: EffectProgramDefinition[];
};

export type ItemStats = {
  health: number;
  mana: number;
  attackDamage: number;
  abilityPower: number;
  armor: number;
  magicResist: number;
  attackSpeedPercent: number;
  critChancePercent: number;
  moveSpeedPercent: number;
  lethality: number;
  flatMagicPen: number;
  percentArmorPen: number;
  percentMagicPen: number;
  /** Added to the champion's critical strike damage, in percentage points. */
  critDamagePercent: number;
  abilityHaste?: number;
  healShieldPowerPercent?: number;
  manaRegenPercent?: number;
  /** Becomes attack damage or ability power, whichever the build has more of. */
  adaptiveForce?: number;
};

export type ItemDefinition = {
  id: number;
  name: string;
  description: string;
  statsText?: string[];
  effectText?: string;
  icon: string;
  price: number;
  stats: ItemStats;
  classification: Coverage | "stat-only" | "irrelevant";
  coverageNote?: string;
  /** Where it belongs in the item list. */
  shelf?: "full" | "boots" | "part" | "starter" | "consumable";
  /** Groups of which the game lets a champion own a single item, such as boots. */
  onlyOneOf?: string[];
  inputs?: ScenarioInputDefinition[];
  /** Options these effects add to combo steps while the attacker has the item. */
  actionParameters?: Array<{ on: string[]; definition: ActionParameterDefinition }>;
  /** Multiplies a finished total, such as 0.3 for 30% more ability power. */
  /** Stats from its own effect that count as stats of the item. */
  innateStatKinds?: string[];
  staticModifiers?: Array<{ stat: "abilityPower" | "shieldsReceived"; mode: "total-percent"; value: number } | { stat: "summonerHaste"; mode: "flat"; value: number }>;
  effectPrograms?: EffectProgramDefinition[];
  reviewStatus?: ReviewStatus;
};

export type RuneDefinition = {
  id: number;
  name: string;
  description: string;
  icon: string;
  classification: Coverage | "stat-only" | "irrelevant";
  coverageNote?: string;
  styleId: number;
  styleName: string;
  slot: number;
  slotType: string;
  inputs?: ScenarioInputDefinition[];
  actionParameters?: Array<{ on: string[]; definition: ActionParameterDefinition }>;
  effectPrograms?: EffectProgramDefinition[];
  reviewStatus?: ReviewStatus;
  staticModifiers?: Array<{ stat: "health" | "attackDamage" | "abilityPower" | "attackSpeed" | "abilityHaste" | "itemHaste" | "summonerHaste" | "healShieldPower"; mode: "flat" | "level-linear" | "adaptive"; values: number[] }>;
};

export type SummonerSpellDefinition = {
  id: number;
  name: string;
  description: string;
  icon: string;
  cooldown: number;
  /** Spells with several charges get one back in this many seconds. */
  charges?: { most: number; recharge: number };
  classification: Coverage;
  coverageNote: string;
  /** The sides for which it changes the damage of a combo. */
  casters: Array<"attacker" | "defender">;
  stoppedBySpellShield?: boolean;
  effectPrograms: EffectProgramDefinition[];
  reviewStatus?: ReviewStatus;
};

export type RuneStyleDefinition = {
  id: number;
  name: string;
  icon: string;
  slots: Array<{
    index: number;
    type: string;
    runeIds: number[];
  }>;
};

export type StatOverrides = Partial<{
  maxHealth: number;
  attackDamage: number;
  abilityPower: number;
  armor: number;
  magicResist: number;
  lethality: number;
  percentArmorPen: number;
  flatMagicPen: number;
  percentMagicPen: number;
  critChance: number;
  critDamage: number;
}>;

export type CombatantConfig = {
  championId: number;
  level: number;
  abilityRanks: Record<string, number>;
  itemIds: number[];
  runeIds: number[];
  shardIds?: Array<number | null>;
  currentHealth: number | null;
  startingShield: number;
  inputs: Record<string, boolean | number | string>;
  overrides: StatOverrides;
};

export type ComboAction = {
  id: string;
  kind: "attack" | "ability" | "wait" | "item" | "summoner";
  /** Only summoner spells can come from the target. */
  caster?: "defender";
  actionId: string;
  key: string;
  label?: string;
  delay: number;
  enabled: boolean;
  outcome: "hit" | "miss" | "crit" | "normal";
  parameters: {
    [key: string]: boolean | number | string | undefined;
  };
};

export type ScenarioV2 = {
  schemaVersion: 2;
  patch: string;
  randomnessMode: "deterministic" | "expected";
  attacker: CombatantConfig;
  defender: CombatantConfig;
  combo: ComboAction[];
  /** The champion the combo was suggested for. Gone once the visitor changes a step. */
  comboFor?: number;
  settings: {
    resolvePendingDamage: boolean;
    continueAfterLethal: boolean;
  };
};

export type ResolvedStats = {
  adaptiveType?: "physical" | "magic";
  maxHealth: number;
  currentHealth: number;
  baseAttackDamage: number;
  bonusAttackDamage: number;
  attackDamage: number;
  abilityPower: number;
  /** Also applies to ability power gained during the fight. Absent means 1. */
  abilityPowerMultiplier?: number;
  baseArmor?: number;
  bonusArmor?: number;
  armor: number;
  baseMagicResist?: number;
  bonusMagicResist?: number;
  magicResist: number;
  lethality: number;
  percentArmorPen: number;
  percentBonusArmorPen?: number;
  criticalBonusArmorPen?: number;
  flatMagicPen: number;
  percentMagicPen: number;
  critChance: number;
  critDamage: number;
  baseCritDamage?: number;
  attackSpeed?: number;
  /** The limit while an effect changes it. */
  attackSpeedCap?: number;
  attackSpeedRatio?: number;
  /** Bonus attack speed from levels and items as a fraction. */
  bonusAttackSpeed?: number;
  bonusHealth?: number;
  mana?: number;
  bonusMana?: number;
  /** Whether the champion attacks from range, for effects with a melee and a ranged version. */
  ranged?: boolean;
  abilityHaste?: number;
  basicHaste?: number;
  ultimateHaste?: number;
  itemHaste?: number;
  /** Shortens the cooldowns of summoner spells. */
  summonerHaste?: number;
  itemHealth?: number;
  /** Heal and shield power as a fraction. */
  healShieldPower?: number;
  manaRegenPercent?: number;
  /** Multiplies every shield this side gains. Absent means 1. */
  shieldStrength?: number;
  /** How many different stats the items give. */
  itemStatKinds?: number;
};

export type StepTrigger = {
  source: "champion" | "item" | "rune" | "passive" | "summoner";
  label: string;
  preMitigation: DamageVector;
  postMitigation: DamageVector;
  note?: string;
  kind?: "damage" | "state";
  /** Only keeps count for the calculator, so it is not worth showing. */
  internal?: true;
  /** The rank of the ability this comes from, for the values in its note. */
  rank?: number;
  /** Set on damage, for effects that change damage from some sources only. */
  from?: DamageOrigin;
  children?: StepTrigger[];
};

export type SimulationResultNode = StepTrigger;

export type SimulationStep = {
  id: string;
  /** The combo step that caused this one, for damage that lands later. */
  causedBy?: string;
  timestamp: number;
  label: string;
  preMitigation: DamageVector;
  postMitigation: DamageVector;
  shieldAbsorbed: number;
  healthDamage: number;
  targetHealth: number;
  overkill: number;
  triggers: StepTrigger[];
  warnings: string[];
  /** Seconds this step waited until it was ready, on top of its own delay. */
  waited?: number;
  /** What it waited for. */
  waitedFor?: "cooldown" | "attack" | "reload";
  /** The ability has no skill points, so the step does nothing. */
  unlearned?: true;
  /** The rank of the ability, for the values in the formula. */
  rank?: number;
  formula: string;
};

export type SimulationResult = {
  steps: SimulationStep[];
  totals: {
    preMitigation: DamageVector;
    postMitigation: DamageVector;
    shieldAbsorbed: number;
    healthDamage: number;
  };
  attackerStats: ResolvedStats;
  defenderStats: ResolvedStats;
  /** Both sides when the combo starts, with effects that are always active. */
  openingStats: { attacker: ResolvedStats; defender: ResolvedStats };
  lethalStepId: string | null;
  warnings: string[];
};

export const emptyDamage = (): DamageVector => ({ physical: 0, magic: 0, true: 0, total: 0 });

export function damageVector(physical = 0, magic = 0, trueDamage = 0): DamageVector {
  return { physical, magic, true: trueDamage, total: physical + magic + trueDamage };
}

export function addDamage(left: DamageVector, right: DamageVector): DamageVector {
  return damageVector(left.physical + right.physical, left.magic + right.magic, left.true + right.true);
}
