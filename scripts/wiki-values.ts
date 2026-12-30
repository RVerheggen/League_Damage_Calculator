/**
 * Facts the game files do not publish, read by hand from ordinary pages of the League of Legends
 * Wiki (https://wiki.leagueoflegends.com, CC BY-SA 3.0). Nothing here is fetched during a sync,
 * because the wiki asks automated clients not to use its API. Recheck a page when its ability is
 * flagged for review.
 */
import type { AmmoDefinition, AttackReset } from "../src/domain/model.ts";

export const WIKI_CHECKED_PATCH = "16.24";

/**
 * Abilities that make the next basic attack ready at once, from the list on the page "Basic attack". `twice`
 * is for special attacks that do not start the wait for the next one either. The name guards against an
 * ability being replaced. Left out are resets that are not a cast here: Sap Magic, Power Chord, Daredevil
 * Impulse, the empowered Shield Vault and the recast of Primal Howl.
 */
export const attackResets: Readonly<Record<string, { name: string } & AttackReset>> = {
  "champion:266:E": { name: "Umbral Dash" },
  "champion:22:Q": { name: "Ranger's Focus" },
  "champion:200:Q": { name: "Void Surge" },
  "champion:53:E": { name: "Power Fist" },
  "champion:233:Q": { name: "Head Rush" },
  "champion:233:W": { name: "Blood Frenzy / Snack Attack" },
  "champion:164:Q": { name: "Precision Protocol" },
  "champion:31:E": { name: "Vorpal Spikes" },
  "champion:122:W": { name: "Crippling Strike" },
  "champion:36:E": { name: "Blunt Force Trauma" },
  "champion:245:E": { name: "Phase Dive" },
  "champion:60:W": { name: "Volatile Spiderling / Skittering Frenzy", when: { parameter: "form", values: ["spider"] } },
  "champion:114:E": { name: "Bladework" },
  "champion:105:W": { name: "Seastone Trident" },
  "champion:86:Q": { name: "Decisive Strike" },
  "champion:104:E": { name: "Quickdraw" },
  "champion:887:E": { name: "Skip 'n Slash" },
  "champion:120:E": { name: "Devastating Charge" },
  "champion:420:W": { name: "Harsh Lesson" },
  "champion:24:W": { name: "Empower" },
  "champion:126:W": { name: "Lightning Field / Hyper Charge", when: { parameter: "form", values: ["cannon"] } },
  "champion:145:R": { name: "Killer Instinct" },
  "champion:38:W": { name: "Nether Blade" },
  "champion:55:E": { name: "Shunpo" },
  "champion:10:E": { name: "Starfire Spellblade" },
  "champion:203:Q": { name: "Dance of Arrows" },
  "champion:897:Q": { name: "Ntofo Strikes", withoutHail: true },
  "champion:89:Q": { name: "Shield of Daybreak", twice: true },
  "champion:236:E": { name: "Relentless Pursuit" },
  "champion:54:W": { name: "Thunderclap" },
  "champion:11:W": { name: "Meditate" },
  "champion:75:Q": { name: "Siphoning Strike" },
  "champion:111:W": { name: "Titan's Wrath" },
  "champion:76:Q": { name: "Javelin Toss / Takedown", when: { parameter: "form", values: ["cougar"] } },
  "champion:895:E": { name: "Slipstream" },
  "champion:2:W": { name: "Tough It Out" },
  "champion:133:E": { name: "Vault" },
  "champion:421:Q": { name: "Queen's Wrath / Prey Seeker", when: { parameter: "form", values: ["surface"] } },
  "champion:526:W": { name: "Ferromancy: Crash Down", when: { parameter: "form", values: ["mount"] }, withoutHail: true },
  "champion:58:W": { name: "Ruthless Predator" },
  "champion:107:Q": { name: "Savagery" },
  "champion:92:Q": { name: "Broken Wings" },
  "champion:113:E": { name: "Permafrost" },
  "champion:875:Q": { name: "Knuckle Down" },
  "champion:102:Q": { name: "Emberstrike", twice: true },
  "champion:15:W": { name: "Ricochet" },
  "champion:72:Q": { name: "Shattered Earth / Upheaval", when: { parameter: "cast", values: ["first"] } },
  "champion:91:Q": { name: "Noxian Diplomacy" },
  "champion:48:Q": { name: "Chomp" },
  "champion:4:W": { name: "Pick a Card", withoutHail: true },
  "champion:67:Q": { name: "Tumble" },
  "champion:254:E": { name: "Relentless Force" },
  "champion:234:W": { name: "Spectral Maw" },
  "champion:106:Q": { name: "Thundering Smash", twice: true },
  "champion:62:Q": { name: "Crushing Blow" },
  "champion:5:Q": { name: "Three Talon Strike" },
  "champion:83:Q": { name: "Last Rites" },
  "champion:804:Q": { name: "Cultivation of Spirit" },
  "champion:904:Q": { name: "The Darkin Glaive" },
  "champion:154:Q": { name: "Stretching Strikes" },
  "champion:221:E": { name: "Spark Surge" },
  "champion:142:R": { name: "Portal Jump" },
};

/** Items that do the same when they are used, from the same page. */
export const attackResetItems: Readonly<Record<number, AttackReset>> = { 3748: {}, 3152: { withoutHail: true } };

/** Attacks per second, from the page "Attack speed". `raised` holds the champions with another limit, and `whileActive` the effects that change it while they last. */
export const attackSpeedLimits = {
  page: "Attack speed", least: 0.2, most: 3.003,
  raised: { 200: 9999 } as Readonly<Record<number, number>>,
  whileActive: { "champion:222:P": 90, "champion:85:E": "gain", "champion:110:P": 3.33, "rune:9923": 90 } as Readonly<Record<string, number | "gain">>,
} as const;

/** Graves reloads two shells. The page "Graves" gives measured times and says the exact formula is unknown, so it is a straight line between them. It does not give the time between two shells. */
export const gravesAmmo: AmmoDefinition = {
  shots: 2, reload: 2.08, idle: 2.08 + 1.3, freeShots: true, loadedBy: ["E"],
  faster: { bonus: 1.5, first: 0.651, last: 0.891, growth: 0.58995 },
};

/** Seconds an empowered attack or charge stays ready. */
export const wikiDurations = {
  "champion:24:W": { page: "Jax", seconds: 10 },
  "champion:53:E": { page: "Blitzcrank", seconds: 5 },
  "champion:89:Q": { page: "Leona", seconds: 6 },
  "champion:122:W": { page: "Darius", seconds: 4 },
  "champion:5:Q": { page: "Xin Zhao", seconds: 5 },
  "champion:4:W": { page: "Twisted Fate", seconds: 6 },
  "champion:12:E": { page: "Alistar", seconds: 6 },
  "champion:38:W": { page: "Kassadin", seconds: 5 },
  "champion:110:W": { page: "Varus", seconds: 5.5 },
  "champion:142:P": { page: "Zoe", seconds: 5 },
  spellblade: { page: "Sheen", seconds: 10 },
} as const;

/**
 * Rengar's Bonetooth Necklace. The game text leaves these numbers out. The table on the page gives
 * 1, 4, 9, 16, 25 and 36% bonus attack damage: the square of the trophy count.
 */
export const trophies = { page: "Rengar", maximum: 6, shareForOne: 0.01 } as const;

/** Titan's Wrath deals half of its damage at once and the rest later. The game text only says "over 2 seconds". */
export const secondHalfAfter = { "champion:111:W": { page: "Nautilus", seconds: 1.25 } } as const;

/** The share of on-hit damage an ability applies, from the page "On-hit effect". Other abilities have it in the game files. */
export const onHitShares = { "champion:523:Q": { page: "Aphelios", share: 0.25 }, "champion:60:Q": { page: "Elise", share: 1 } } as const;

/** The share of the full damage an uncharged cast deals. The game text only says "up to". */
export const chargeStartsAt = { "champion:233:E": { page: "Briar", share: 0.025 } } as const;

/** What each attack speed stack after the first is worth. The game text only gives the total of all stacks. */
export const laterStackShare = { "champion:222:Q": { page: "Jinx", share: 0.5 } } as const;

/** Packmates attack at Naafiri's own speed, although the files also list a speed of their own. */
export const petsAtOwnSpeed = { 950: { page: "Naafiri" } } as const;

/**
 * Abilities that apply on-hit effects at full strength, from the page "On-hit effect". Abilities
 * that apply them at reduced strength or only in one form are left out. The name guards against an
 * ability being replaced.
 */
export const abilitiesApplyingOnHit: Readonly<Record<string, string>> = {
  "champion:19:Q": "Jaws of the Beast",
  "champion:28:E": "Whiplash",
  "champion:39:Q": "Bladesurge",
  "champion:41:Q": "Parrrley",
  "champion:55:E": "Shunpo",
  "champion:81:Q": "Mystic Shot",
  "champion:105:Q": "Urchin Strike",
  "champion:106:W": "Frenzied Maul",
  "champion:114:Q": "Lunge",
  "champion:157:Q": "Steel Tempest",
  "champion:200:Q": "Void Surge",
  "champion:221:Q": "Burst Fire",
  "champion:233:Q": "Head Rush",
  "champion:234:Q": "Blade of the Ruined King",
  "champion:234:R": "Heartbreaker",
  "champion:235:Q": "Piercing Darkness",
  "champion:777:Q": "Mortal Steel",
  "champion:805:E": "Ashen Pursuit",
  "champion:901:Q": "Super Scorcher Breath",
};

/**
 * Abilities without direct damage whose description marks crowd control. Each was read in the patch
 * text and answers one question: does the cast itself put crowd control on the enemy? "applies" does.
 * The others only mention it for oneself, an ally, or minions, put it on a later attack, or apply it
 * later or only under a condition. A sync reports abilities that are missing here or were replaced.
 */
export const crowdControlWithoutDamage: Readonly<Record<string, { name: string; effect: "applies" | "self" | "ally" | "minions" | "attack" | "later" | "conditional" }>> = {
  "champion:112:W": { name: "Gravity Field", effect: "applies" },
  "champion:117:W": { name: "Whimsy", effect: "applies" },
  "champion:117:R": { name: "Wild Growth", effect: "applies" },
  "champion:122:E": { name: "Apprehend", effect: "applies" },
  "champion:163:W": { name: "Seismic Shove", effect: "applies" },
  "champion:203:E": { name: "Mounting Dread", effect: "applies" },
  "champion:26:E": { name: "Time Warp", effect: "applies" },
  "champion:27:W": { name: "Mega Adhesive", effect: "applies" },
  "champion:29:W": { name: "Venom Cask", effect: "applies" },
  "champion:30:W": { name: "Wall of Pain", effect: "applies" },
  "champion:33:E": { name: "Frenzying Taunt", effect: "applies" },
  "champion:40:R": { name: "Monsoon", effect: "applies" },
  "champion:45:E": { name: "Event Horizon", effect: "applies" },
  "champion:48:E": { name: "Pillar of Ice", effect: "applies" },
  "champion:59:W": { name: "Golden Aegis", effect: "applies" },
  "champion:60:E": { name: "Cocoon / Rappel", effect: "applies" },
  "champion:75:W": { name: "Wither", effect: "applies" },
  "champion:876:R": { name: "Lilting Lullaby", effect: "applies" },
  "champion:888:R": { name: "Hostile Takeover", effect: "applies" },
  "champion:11:R": { name: "Highlander", effect: "self" },
  "champion:12:R": { name: "Unbreakable Will", effect: "self" },
  "champion:121:R": { name: "Void Assault", effect: "self" },
  "champion:141:E": { name: "Shadow Step", effect: "self" },
  "champion:2:R": { name: "Ragnarok", effect: "self" },
  "champion:41:W": { name: "Remove Scurvy", effect: "self" },
  "champion:53:W": { name: "Overdrive", effect: "self" },
  "champion:37:E": { name: "Song of Celerity", effect: "self" },
  "champion:25:E": { name: "Black Shield", effect: "ally" },
  "champion:267:E": { name: "Tidecaller's Blessing", effect: "ally" },
  "champion:350:W": { name: "You and Me!", effect: "ally" },
  "champion:902:R": { name: "Breath of Life", effect: "ally" },
  "champion:266:R": { name: "World Ender", effect: "minions" },
  "champion:114:E": { name: "Bladework", effect: "attack" },
  "champion:31:E": { name: "Vorpal Spikes", effect: "attack" },
  "champion:48:Q": { name: "Chomp", effect: "attack" },
  "champion:5:Q": { name: "Three Talon Strike", effect: "attack" },
  "champion:72:Q": { name: "Shattered Earth / Upheaval", effect: "attack" },
  "champion:77:E": { name: "Blazing Stampede", effect: "attack" },
  "champion:106:Q": { name: "Thundering Smash", effect: "attack" },
  "champion:904:Q": { name: "The Darkin Glaive", effect: "attack" },
  "champion:41:E": { name: "Powder Keg", effect: "attack" },
  "champion:4:W": { name: "Pick a Card", effect: "attack" },
  "champion:58:W": { name: "Ruthless Predator", effect: "attack" },
  "champion:120:E": { name: "Devastating Charge", effect: "attack" },
  "champion:43:R": { name: "Mantra", effect: "later" },
  "champion:427:R": { name: "Daisy!", effect: "later" },
  "champion:19:E": { name: "Primal Howl", effect: "later" },
  "champion:28:W": { name: "Allure", effect: "later" },
  "champion:51:W": { name: "Yordle Snap Trap", effect: "later" },
  "champion:245:W": { name: "Parallel Convergence", effect: "later" },
  "champion:429:R": { name: "Fate's Call", effect: "later" },
  "champion:23:W": { name: "Mocking Shout", effect: "conditional" },
  "champion:420:E": { name: "Test of Spirit", effect: "conditional" },
  // Only the enemies around the target are knocked back.
  "champion:164:R": { name: "The Hextech Ultimatum", effect: "conditional" },
  "champion:98:Q": { name: "Twilight Assault", effect: "conditional" },
};

/**
 * Ultimates that cast the ultimate of another champion, and the ability power that replaces attack damage
 * when the copied one has no ability power scaling. Source: League of Legends Wiki, https://wiki.leagueoflegends.com/en-us/Sylas
 */
export const copiedUltimates: Record<string, { perAttackDamage: number; perBonusAttackDamage: number }> = {
  "champion:517:R": { perAttackDamage: 0.6, perBonusAttackDamage: 0.4 },
};

/**
 * Share of max health at which damage by missing health stops growing, for abilities whose patch data
 * does not say so. Source: League of Legends Wiki, https://wiki.leagueoflegends.com/en-us/Riven
 */
export const missingHealthStopsAt: Record<string, number> = {
  "champion:92:R": 0.25,
};

/** Cooldowns that bonus attack speed shortens: the share per 100% bonus attack speed, and the largest share. The page gives 1% per 1.67%, at most 67% at 111.1%. */
export const cooldownsByAttackSpeed: Readonly<Record<string, { page: string; share: number; most: number }>> = {
  "champion:157:Q": { page: "Yasuo", share: 0.6, most: 2 / 3 },
};

/** Seconds Radiant Barrage gets back when it hits a champion, at level 1 and level 18. */
export const melRefund = { page: "Mel", first: 0.5, last: 1 } as const;

/** Stats from the effect of an item that Jack Of All Trades counts as stats of the item. Other effects do not count. Source: the page "Jack of All Trades". */
export const innateStatKinds: Readonly<Record<number, string[]>> = {
  3053: ["Attack Damage"],
  3032: ["% Critical Strike Chance"],
};

/**
 * Abilities and passives whose damage the game treats as basic attack damage, from the list on the page
 * "Plated Steelcaps". `cast` is the damage of the ability itself. `attack` is what it adds to an attack:
 * all of it, or the part with this label. Abilities that replace the attack need no entry. Left out because
 * only a part counts that is not separate here: the follow-up attacks of Moonlight Vigil, the empowered
 * Shield Vault, the attacks of Tibbers and Daisy, and the flurry of Daredevil Impulse.
 */
export const basicDamage: Readonly<Record<string, { name: string; cast?: true | { parameter: string; values: string[] }; attack?: true | string }>> = {
  "champion:166:P": { name: "Dirty Fighting", attack: "Second Shot" },
  "champion:166:E": { name: "Heroic Swing", cast: true },
  "champion:523:P": { name: "The Hitman and the Seer", attack: true },
  "champion:523:Q": { name: "Weapon Abilites", cast: { parameter: "weapon", values: ["severum", "infernum"] } },
  "champion:523:R": { name: "Moonlight Vigil", attack: true },
  "champion:200:Q": { name: "Void Surge", cast: true },
  "champion:200:E": { name: "Royal Maelstrom", cast: true },
  "champion:53:E": { name: "Power Fist", attack: true },
  "champion:51:P": { name: "Headshot", attack: "^Headshot$|Net Headshot" },
  "champion:42:P": { name: "Hextech Munitions", attack: true },
  "champion:122:W": { name: "Crippling Strike", attack: true },
  "champion:36:E": { name: "Blunt Force Trauma", attack: true },
  "champion:119:Q": { name: "Spinning Axe", attack: true },
  "champion:81:Q": { name: "Mystic Shot", cast: true },
  "champion:114:Q": { name: "Lunge", cast: true },
  "champion:41:Q": { name: "Parrrley", cast: true },
  "champion:86:Q": { name: "Decisive Strike", attack: true },
  "champion:39:Q": { name: "Bladesurge", cast: true },
  "champion:240:W": { name: "Violent Tendencies", attack: true },
  "champion:236:P": { name: "Lightslinger", attack: "Second Shot" },
  "champion:54:W": { name: "Thunderclap", attack: "First Attack" },
  "champion:90:W": { name: "Void Swarm", cast: true },
  "champion:11:P": { name: "Double Strike", attack: true },
  "champion:21:Q": { name: "Double Up", cast: true },
  "champion:75:Q": { name: "Siphoning Strike", attack: true },
  "champion:111:P": { name: "Staggering Blow", attack: true },
  "champion:133:P": { name: "Harrier", attack: true },
  "champion:421:Q": { name: "Queen's Wrath / Prey Seeker", attack: true },
  "champion:107:Q": { name: "Savagery", attack: true },
  "champion:235:Q": { name: "Piercing Darkness", cast: true },
  "champion:875:P": { name: "Pit Grit", attack: true },
  "champion:875:Q": { name: "Knuckle Down", attack: true },
  "champion:35:P": { name: "Backstab", attack: "^Backstab$" },
  "champion:35:Q": { name: "Deceive", attack: true },
  "champion:48:Q": { name: "Chomp", attack: true },
  "champion:6:W": { name: "Purge", cast: true },
  "champion:254:E": { name: "Relentless Force", attack: true },
  "champion:234:Q": { name: "Blade of the Ruined King", attack: "Second Strike" },
  "champion:234:R": { name: "Heartbreaker", cast: true },
  "champion:106:Q": { name: "Thundering Smash", attack: true },
  "champion:106:W": { name: "Frenzied Maul", cast: true },
  "champion:19:Q": { name: "Jaws of the Beast", cast: true },
  "champion:19:R": { name: "Infinite Duress", cast: true },
  "champion:498:W": { name: "Deadly Plumage", attack: true },
  "champion:5:Q": { name: "Three Talon Strike", attack: true },
  "champion:157:Q": { name: "Steel Tempest", cast: true },
  "champion:777:Q": { name: "Mortal Steel", cast: true },
  "champion:83:Q": { name: "Last Rites", attack: true },
  "champion:221:Q": { name: "Burst Fire", cast: true },
};

/** Every plant after the first deals this share of its damage to the same target. The game files leave it out. */
export const laterPlants = { page: "Zyra", share: 0.5 } as const;

/** Timings and amounts of runes that the game files leave out. */
export const wikiGear = {
  cometFlight: { page: "Arcane Comet", seconds: 0.825 },
  aeryFlight: { page: "Summon Aery", seconds: 0.45 },
  /** Flying there and staying 2 seconds. The page gives no time for the way back, so the player enters it. */
  aeryAway: { page: "Summon Aery", seconds: 2.45 },
  /** 25 ability power, or 15 attack damage. */
  elixirOfForce: { page: "Triple Tonic", adaptiveForce: 25 },
} as const;

/** Seconds between two ticks. The game files only give the full duration. */
export const summonerTicks = { 14: { page: "Ignite", seconds: 1.056 } } as const;

/** Item actives that Zoe can pick up and that change damage, from the table on the page. She can also copy Titanic Hydra, but the page does not say what it adds to her attack. */
export const copiedActives = { page: "Zoe", items: {
  2522: "Actualizer", 3146: "Hextech Gunblade", 3152: "Hextech Rocketbelt", 6698: "Profane Hydra", 3074: "Ravenous Hydra", 3107: "Redemption", 6631: "Stridebreaker", 3077: "Tiamat",
} } as const;
