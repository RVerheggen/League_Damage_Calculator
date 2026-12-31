const CLIENT_FILES = "https://raw.communitydragon.org";

const files = {
  runes: "plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/runesicon.png",
  health: "game/assets/perks/statmods/statmodshealthscalingicon.png",
  attackDamage: "game/assets/perks/statmods/statmodsattackdamageicon.png",
  abilityPower: "game/assets/perks/statmods/statmodsabilitypowericon.png",
  attackSpeed: "game/assets/perks/statmods/statmodsattackspeedicon.png",
  armor: "game/assets/perks/statmods/statmodsarmoricon.png",
  magicResist: "game/assets/perks/statmods/statmodsmagicresicon.png",
} as const;

/** The League client's own symbols, from the same patch as the rest of the data. */
export function clientIcon(patch: string, name: keyof typeof files) {
  return `${CLIENT_FILES}/${patch || "latest"}/${files[name]}`;
}
