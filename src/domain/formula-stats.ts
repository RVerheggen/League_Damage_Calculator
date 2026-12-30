import type { ResolvedStats } from "./model";

/** Every combat stat a patch formula can refer to, under one name. Shares such as crit chance are fractions, as in the game files. */
export function formulaStats(stats: ResolvedStats): Record<string, number> {
  const bonusHealth = stats.bonusHealth ?? 0;
  const mana = stats.mana ?? 0;
  const bonusMana = stats.bonusMana ?? 0;
  return {
    baseAttackDamage: stats.baseAttackDamage,
    bonusAttackDamage: stats.bonusAttackDamage,
    totalAttackDamage: stats.attackDamage,
    baseAbilityPower: 0,
    bonusAbilityPower: stats.abilityPower,
    totalAbilityPower: stats.abilityPower,
    baseArmor: stats.baseArmor ?? stats.armor,
    bonusArmor: stats.bonusArmor ?? 0,
    totalArmor: stats.armor,
    baseMagicResist: stats.baseMagicResist ?? stats.magicResist,
    bonusMagicResist: stats.bonusMagicResist ?? 0,
    totalMagicResist: stats.magicResist,
    baseMaxHealth: stats.maxHealth - bonusHealth,
    bonusMaxHealth: bonusHealth,
    totalMaxHealth: stats.maxHealth,
    baseMana: mana - bonusMana,
    bonusMana,
    totalMana: mana,
    attackSpeed: stats.attackSpeed ?? 0,
    bonusAttackSpeed: stats.bonusAttackSpeed ?? 0,
    totalCritChance: Math.max(0, Math.min(100, stats.critChance)) / 100,
    uncappedCritChance: Math.max(0, stats.critChance) / 100,
    totalCritDamage: stats.critDamage / 100,
    bonusCritDamage: (stats.critDamage - (stats.baseCritDamage ?? stats.critDamage)) / 100,
    missingHealthShare: stats.maxHealth > 0 ? Math.max(0, 1 - stats.currentHealth / stats.maxHealth) : 0,
    totalLethality: stats.lethality,
    abilityHaste: stats.abilityHaste ?? 0,
    itemHealth: stats.itemHealth ?? 0,
    itemStatKinds: stats.itemStatKinds ?? 0,
    healShieldPower: stats.healShieldPower ?? 0,
    manaRegenPercent: stats.manaRegenPercent ?? 0,
    // Item haste shortens the waiting time of item effects.
    itemCooldown: 100 / (100 + (stats.itemHaste ?? 0)),
  };
}
