import { damageVector, type DamageVector, type ResolvedStats } from "./model";

export type ResistanceModifiers = {
  flatReduction?: number;
  percentReduction?: number;
  percentPenetration?: number;
  flatPenetration?: number;
};

export function effectiveResistance(resistance: number, modifiers: ResistanceModifiers) {
  let value = resistance;
  value -= modifiers.flatReduction ?? 0;
  // Only flat reduction can push a resistance below zero. Penetration ignores what is there, and no more.
  if (value <= 0) return value;
  value *= 1 - (modifiers.percentReduction ?? 0) / 100;
  value *= 1 - (modifiers.percentPenetration ?? 0) / 100;
  return Math.max(0, value - (modifiers.flatPenetration ?? 0));
}

export function resistanceMultiplier(resistance: number) {
  return resistance >= 0
    ? 100 / (100 + resistance)
    : 2 - 100 / (100 - resistance);
}

export function mitigateDamage(
  damage: DamageVector,
  attacker: ResolvedStats,
  defender: ResolvedStats,
  reductions: { armorFlat?: number; armorPercent?: number; magicFlat?: number; magicPercent?: number } = {},
): DamageVector {
  const unreduced = (defender.baseArmor ?? defender.armor) + (defender.bonusArmor ?? 0);
  const bonusShare = unreduced > 0 ? (defender.bonusArmor ?? 0) / unreduced : 0;
  const armor = effectiveResistance(defender.armor, {
    flatReduction: reductions.armorFlat,
    percentReduction: reductions.armorPercent,
    percentPenetration: Math.min(100, attacker.percentArmorPen + (attacker.percentBonusArmorPen ?? 0) * bonusShare),
    flatPenetration: attacker.lethality,
  });
  const magicResist = effectiveResistance(defender.magicResist, {
    flatReduction: reductions.magicFlat,
    percentReduction: reductions.magicPercent,
    percentPenetration: attacker.percentMagicPen,
    flatPenetration: attacker.flatMagicPen,
  });
  return damageVector(
    damage.physical * resistanceMultiplier(armor),
    damage.magic * resistanceMultiplier(magicResist),
    damage.true,
  );
}
