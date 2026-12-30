import type { ChampionDefinition, CombatantConfig, ItemDefinition, ResolvedStats, RuneDefinition } from "./model";

export function growthMultiplier(level: number) {
  const levelOffset = Math.max(0, Math.min(17, level - 1));
  return levelOffset * (0.7025 + 0.0175 * levelOffset);
}

/** Adaptive effects follow the higher of bonus AD and AP, and the champion's own type when they are equal. */
export function prefersAbilityPower(bonusAttackDamage: number, abilityPower: number, adaptiveType?: "physical" | "magic") {
  return abilityPower === bonusAttackDamage ? adaptiveType === "magic" : abilityPower > bonusAttackDamage;
}

/** Used only for champion data without its own critical strike damage. The sync requires that value. */
const DEFAULT_CRIT_DAMAGE = 200;

/** Percentage penetration from several sources multiplies: 30% and 40% leave 42% of the resistance. */
const combinePenetration = (left: number, right: number) => 100 - (100 - left) * (100 - right) / 100;

export function resolveStats(
  config: CombatantConfig,
  champion: ChampionDefinition,
  itemIndex: Map<number, ItemDefinition>,
  runeIndex: Map<number, RuneDefinition> = new Map(),
): ResolvedStats {
  const growth = growthMultiplier(config.level);
  const baseAttackDamage = champion.stats.attackDamage + champion.stats.attackDamagePerLevel * growth;
  let itemHealth = 0;
  let itemMana = 0;
  let itemAttackSpeed = 0;
  let itemAttackDamage = 0;
  let abilityPower = 0;
  let itemArmor = 0;
  let itemMagicResist = 0;
  let lethality = 0;
  let critChance = 0;
  let flatMagicPen = 0;
  let percentArmorPen = 0;
  let percentMagicPen = 0;
  let critDamage = champion.stats.critDamage ?? DEFAULT_CRIT_DAMAGE;
  let abilityPowerMultiplier = 1;
  let shieldsReceived = 1;
  let abilityHaste = 0;
  let itemHaste = 0;
  let summonerHaste = 0;
  let healShieldPower = 0;
  let manaRegenPercent = 0;
  let itemAdaptiveForce = 0;
  const statKinds = new Set<string>();
  const applied = new Set<number>();

  for (const itemId of config.itemIds.slice(0, 6)) {
    const item = itemIndex.get(itemId);
    if (!item) continue;
    const { stats } = item;
    // The stats of a second copy count, its unique passive does not.
    for (const modifier of applied.has(itemId) ? [] : item.staticModifiers ?? []) {
      if (modifier.stat === "abilityPower") abilityPowerMultiplier *= 1 + modifier.value;
      else if (modifier.stat === "summonerHaste") summonerHaste += modifier.value;
      else shieldsReceived *= 1 + modifier.value;
    }
    applied.add(itemId);
    for (const line of item.statsText ?? []) {
      const kind = line.replace(/[\d.]+/, "").trim();
      if (kind !== "Adaptive Force") statKinds.add(kind);
    }
    for (const kind of item.innateStatKinds ?? []) statKinds.add(kind);
    abilityHaste += stats.abilityHaste ?? 0;
    healShieldPower += (stats.healShieldPowerPercent ?? 0) / 100;
    manaRegenPercent += stats.manaRegenPercent ?? 0;
    itemAdaptiveForce += stats.adaptiveForce ?? 0;
    itemHealth += stats.health;
    itemMana += stats.mana ?? 0;
    itemAttackSpeed += stats.attackSpeedPercent ?? 0;
    itemAttackDamage += stats.attackDamage;
    abilityPower += stats.abilityPower;
    itemArmor += stats.armor;
    itemMagicResist += stats.magicResist;
    lethality += stats.lethality;
    critChance += stats.critChancePercent;
    flatMagicPen += stats.flatMagicPen;
    percentArmorPen = combinePenetration(percentArmorPen, stats.percentArmorPen ?? 0);
    percentMagicPen = combinePenetration(percentMagicPen, stats.percentMagicPen ?? 0);
    critDamage += stats.critDamagePercent ?? 0;
  }
  const selectedRunes = [...config.runeIds, ...(config.shardIds ?? []).filter((id): id is number => typeof id === "number")]
    .map((id) => runeIndex.get(id))
    .filter(Boolean) as RuneDefinition[];
  let runeHealth = 0;
  let runeAttackSpeed = 0;
  if (itemAdaptiveForce && prefersAbilityPower(itemAttackDamage, abilityPower, champion.stats.adaptiveType)) abilityPower += itemAdaptiveForce;
  else itemAttackDamage += itemAdaptiveForce * 0.6;
  for (const rune of selectedRunes) {
    for (const modifier of rune.staticModifiers ?? []) {
      if (modifier.stat === "health") {
        runeHealth += modifier.mode === "level-linear"
          ? (modifier.values[0] ?? 0) + ((modifier.values[1] ?? modifier.values[0] ?? 0) - (modifier.values[0] ?? 0)) * (Math.max(1, config.level) - 1) / 17
          : modifier.values[0] ?? 0;
      } else if (modifier.stat === "attackSpeed") {
        runeAttackSpeed += modifier.values[0] ?? 0;
      } else if (modifier.stat === "abilityHaste") {
        abilityHaste += modifier.values[0] ?? 0;
      } else if (modifier.stat === "itemHaste") {
        itemHaste += modifier.values[0] ?? 0;
      } else if (modifier.stat === "summonerHaste") {
        summonerHaste += modifier.values[0] ?? 0;
      } else if (modifier.stat === "healShieldPower") {
        healShieldPower += modifier.values[0] ?? 0;
      } else if (modifier.mode === "adaptive") {
        if (prefersAbilityPower(itemAttackDamage, abilityPower, champion.stats.adaptiveType)) abilityPower += modifier.values[1] ?? 0;
        else itemAttackDamage += modifier.values[0] ?? 0;
      }
    }
  }

  const baseHealth = champion.stats.health + champion.stats.healthPerLevel * growth;
  const maxHealthDerived = baseHealth + itemHealth + runeHealth;
  const bonusAttackSpeed = (champion.stats.attackSpeedPerLevel * growth + itemAttackSpeed + runeAttackSpeed) / 100;
  const attackSpeedRatio = champion.stats.attackSpeedRatio ?? champion.stats.attackSpeed;
  const armorDerived = champion.stats.armor + champion.stats.armorPerLevel * growth + itemArmor;
  const magicResistDerived = champion.stats.magicResist + champion.stats.magicResistPerLevel * growth + itemMagicResist;
  const attackDamageDerived = baseAttackDamage + itemAttackDamage;
  const overrides = config.overrides;
  const attackDamage = overrides.attackDamage ?? attackDamageDerived;
  const maxHealth = overrides.maxHealth ?? maxHealthDerived;
  const armor = overrides.armor ?? armorDerived;
  const magicResist = overrides.magicResist ?? magicResistDerived;
  const baseArmor = champion.stats.armor + champion.stats.armorPerLevel * growth;
  const baseMagicResist = champion.stats.magicResist + champion.stats.magicResistPerLevel * growth;

  return {
    adaptiveType: champion.stats.adaptiveType,
    maxHealth,
    bonusHealth: Math.max(0, maxHealth - baseHealth),
    mana: champion.stats.mana + champion.stats.manaPerLevel * growth + itemMana,
    bonusMana: itemMana,
    currentHealth: Math.max(0, Math.min(config.currentHealth ?? maxHealth, maxHealth)),
    baseAttackDamage,
    bonusAttackDamage: attackDamage - baseAttackDamage,
    attackDamage,
    abilityPower: overrides.abilityPower ?? abilityPower * abilityPowerMultiplier,
    abilityPowerMultiplier,
    baseArmor,
    bonusArmor: Math.max(0, armor - baseArmor),
    armor,
    baseMagicResist,
    bonusMagicResist: Math.max(0, magicResist - baseMagicResist),
    magicResist,
    lethality: overrides.lethality ?? lethality,
    percentArmorPen: overrides.percentArmorPen ?? percentArmorPen,
    flatMagicPen: overrides.flatMagicPen ?? flatMagicPen,
    percentMagicPen: overrides.percentMagicPen ?? percentMagicPen,
    critChance: overrides.critChance ?? critChance,
    critDamage: overrides.critDamage ?? critDamage,
    baseCritDamage: champion.stats.critDamage ?? DEFAULT_CRIT_DAMAGE,
    // With a ratio of 0, only levels make attacks faster.
    attackSpeed: champion.stats.attackSpeed + (attackSpeedRatio > 0 ? attackSpeedRatio * bonusAttackSpeed : champion.stats.attackSpeed * champion.stats.attackSpeedPerLevel * growth / 100),
    attackSpeedRatio,
    attackSpeedCap: champion.stats.attackSpeedLimits?.most,
    bonusAttackSpeed,
    ranged: champion.stats.attackRange > 300,
    abilityHaste,
    basicHaste: 0,
    ultimateHaste: 0,
    itemHaste,
    summonerHaste,
    itemHealth,
    healShieldPower,
    manaRegenPercent,
    shieldStrength: (1 + healShieldPower) * shieldsReceived,
    itemStatKinds: statKinds.size,
  };
}
