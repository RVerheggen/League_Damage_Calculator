# Combat coverage backlog

The machine-readable champion review catalog is the source of truth for champion combat coverage. This file summarizes the generated patch 16.24 report and records the next reusable effect families. An effect must never be labeled Out Of Scope merely because it has not been implemented.

## Classification contract

- Modeled: every reviewed duel-relevant component for the source is executed.
- Partially Modeled: at least one reviewed component is executed, but another duel-relevant component remains incomplete.
- Unsupported: the source can change a supported result but has no executable reviewed component yet.
- Out Of Scope: review confirmed that the component cannot change damage, mitigation, shields, offensive stats, defenses, cooldown state, or another supported one-on-one result.

Estimated and Non-Damaging are not valid generated coverage states. Every incomplete state requires a visible, specific reason. Static item and rune stats may still use their separate stat-only presentation because they do not represent champion review coverage.

## Patch 16.24 review audit

Schema 3 contains review records for all 865 primary champion sources:

- 173 passives
- 692 Q, W, E, and R sources
- 865 reviewed sources
- 0 unreviewed sources
- 736 Modeled sources
- 0 Partially Modeled sources
- 0 Unsupported sources
- 129 Out Of Scope sources

Ability-only coverage is 616 Modeled, 0 Partially Modeled, 0 Unsupported, and 76 Out Of Scope. Passive coverage is 120 Modeled, 0 Partially Modeled, 0 Unsupported, and 53 Out Of Scope.

Each generated record includes stable source IDs, attacker and defender relevance, template, custom, or out-of-scope disposition, exact retained behavior text, exclusions, a specific coverage reason, patch and source signatures, validation notes, and formula or value bindings where reviewed. A conservative record retains the full remaining behavior as Unsupported when it has not yet been split into executable components. Complete review coverage does not imply complete modeling coverage.

Generated review pages and the current family index are in [champion-reviews/README.md](./champion-reviews/README.md).

## Declarative runtime delivered

The simulator now executes compiled EffectProgram instructions instead of named champion state fields. Generic state is scoped to a participant, source, target, or source-target pair. Programs are ordered by phase, priority, and declaration order.

Implemented instruction families:

- direct-damage
- arm-next-hit
- timed-on-hit
- stacking-proc
- mark-and-consume
- timed-stat-modifier
- conditional-amplifier
- resistance-modifier
- cooldown-modifier
- shield-with-lockout
- scheduled-damage
- multi-hit-action
- limited-attack-state

The runtime supports counters, refresh, consumption, expiry, buffs, debuffs, shields, lockouts, dynamic stats, damage amplification, resistance changes, cooldown changes, delayed packets, refreshable multi-tick schedules, and nested state and damage results. Attacker and defender programs execute at supported event boundaries.

## Ability damage options delivered

491 abilities have their damage described in `scripts/ability-damage-catalog.ts`: extra hits, repeated hits, charge, recasts, conditional versions, missing health, and mixed damage types. Damage names point to the patch data, so numbers follow each patch.

- By default a cast is complete and lands every hit on one enemy at full charge. Bonuses that need earlier setup start off.
- Damage over time and delayed hits land after the cast (`over` in the catalog), with the duration and rate from the patch data. Every tick uses the health and resistances of its own moment. Known limits:
  - An ability that can be set off early (`fused`) has a control for the seconds until it goes off. It starts at the full time.
  - An ability that only reaches the target later sets off items, runes and marks when it lands, and a spell shield can stop it there.
  - Travel time, cast time and the time to charge an ability (Varus Q, Sion Q) are not counted. Neither are delays the patch data does not name: Caitlyn R, Vel'Koz W and Rek'Sai R.
  - Without a tick rate in the patch data, an ability ticks every half second.
  - Ticks go on when the next step of the combo starts, also for channels that the step would interrupt.
  - Casting again does not refresh or replace damage that is still running.
  - Ticks do not refresh burns of items such as Liandry's Torment.
- An ability is only Modeled when its text promises nothing else that matters. Anything that is missing keeps it Partially Modeled, with a note that names exactly what is missing.
- Abilities whose whole effect is one hit are listed in `singleHits`. They are in the review ledger, so a changed text asks for a new review.

## Abilities that change other hits delivered

`abilityStateCatalog` in `scripts/passive-catalog.ts` describes the abilities whose effect is not a direct hit: stronger attacks, timed stats, penetration, cooldown refunds, and everything the target can use to take less damage. They use the same blocks as the passives.

- An ability the target used before the combo is a setting on the target and starts off. Its duration counts from the start of the combo.
- An ability cast by the attacker works from that step on, and does nothing while it is not learned.
- Shields for one damage type, such as Morgana's, only absorb that type.
- Abilities that can only help an ally, move, or hide are Out Of Scope with the reason.
- Sylas R casts the ultimate of the target, or of the champion chosen on the combo step. `src/domain/stolen-ultimate.ts` puts that ultimate in place of his own, with its options and his stats, rank, and cooldown. An ultimate without ability power scaling gets 0.6% ability power per 1% total attack damage and 0.4% per 1% bonus attack damage, from the wiki. What a stolen ultimate changes about later hits is not included, and the step says so.
- Zed R stores the damage dealt during the mark and repeats a share of it (`repeatDealt`). Zoe E puts the target to sleep after a delay, so a combo needs a pause before the hit that wakes it (`sleep`). Shaco Q makes the attack from behind a certain critical strike (`sureCritical`).
- Values the game files leave out are listed in `scripts/wiki-values.ts`, with where they come from.
- Where the wiki and the game files disagree:
  - Warwick W below 25% health: the game text says "increased by 200%", the wiki shows double. Double is used.
  - Fiora E: the game files give 3 seconds, the wiki 4. The files are used.

## Rules confirmed on the wiki for patch 16.24

- Kayle Q and Wukong Q lower resistances after their own damage. So do Sion E, Olaf Q, Kog'Maw Q, and the attack after Jayce R. The wiki does not say this for those four; the project owner confirmed it.
- Viktor's empowered attack gets no extra damage from critical strikes. Vi E and Hecarim E get what a critical strike adds to a plain attack.
- Hecarim E and the second strike of Zac Q replace the attack. The strike of Zac applies no on-hit effects and cannot strike critically.
- Bel'Veth Q can strike critically and applies on-hit effects at full strength.
- Vladimir R raises its own damage at the end, but no true damage.
- Corki E reaches its full resistance reduction after four ticks.
- The empowered attacks of Twisted Fate W and Alistar E stay ready for 6 seconds, Kassadin W for 5, and Varus W for 5.5.
- Yone W has a cooldown of 14 seconds that bonus attack speed lowers to 6. Ability haste does not count. The game files have the same rule for Yone Q.
- Xin Zhao E gains attack speed from ability power, and from attack speed he had before the combo.
- Later minigun stacks of Jinx Q are worth half of the first, and feathers of Xayah E stop losing damage at 10%.
- The wiki gives 2 seconds for the tether of Zac Q, the game files 2.5. The files are used.
- Briar E without charge deals 2.5% of its full damage, and that grows evenly while she charges.
- The shorter cooldown of Mel Q grows evenly with level, from 0.5 seconds at level 1 to 1 second at level 18.
- Bonus attack speed shortens the cooldown of Yasuo Q from 4 seconds to 1.33 at 111.1%, the way it does for Yone Q.

## Cooldowns with their own rule

No ability is Partially Modeled anymore. The last five needed a cooldown that follows another number. `scripts/cooldown-catalog.ts` names those numbers in the patch data, and the wiki confirmed the rules:

- Veigar W: every 50 stacks of Phenomenal Evil take 10% off what is left, before ability haste.
- K'Sante Q: from 3.5 seconds down to 2 at 120 bonus armor and magic resist together.
- Olaf Q: ready 2.5 seconds after the axe lands when Olaf picks it up. The flight of the axe is not counted, so the app has it ready up to about a second early.
- Bel'Veth Q: each of the four directions waits for itself. Every 1% bonus attack speed counts as 0.2 ability haste for that wait. Ability haste itself does not count, because neither source mentions it.
- Bel'Veth W: a hit makes one direction ready again. Without a choice that is the direction of the last dash.

The files mark abilities that ability haste does not shorten: K'Sante Q, Amumu Q, Samira R, Yone Q and W, and a few with a very short cooldown. That mark is used for every champion.

All Out makes K'Sante's Q ready at once when he has 2 stacks, and takes the stacks away. He keeps the shorter cooldown of his bonus resistances during it.

## Sample compared with the wiki

On 30 December 2026 the base stats, cooldowns and damage numbers of 16 random champions were compared with their wiki pages: Zilean, Xerath, Nasus, Dr. Mundo, Zeri, Akali, Ambessa, Twisted Fate, Gragas, Taric, Vi, Samira, Seraphine, Kayn, Anivia and Hwei. Every damage number was the same. The comparison led to four corrections:

- Attack speed counts items and runes. Bonus attack speed is a share of the attack speed ratio, which many champions have next to their base attack speed. Clones and Naafiri's packmates attack at this speed.
- More max health during a combo raises current health by the same amount.
- Dr. Mundo R raises his base health by a share of his missing health, which raises the attack damage of his E. The target counts as the nearby champion of rank 3.
- Volibear R gives bonus health, which raises the damage of his W.

## Time between steps

A step that comes too early waits until it is ready, and shows how long. Rules checked against the wiki:

- Two attacks are at least one attack interval apart, at the attack speed right after the first one. The limits are 0.2 and 3.003 attacks per second. Bel'Veth, Hail of Blades, Jinx P, Kennen E and Varus P raise the upper limit.
- `attackResets` in `scripts/wiki-values.ts` lists the abilities that make the next attack ready at once. Titanic Hydra and Hextech Rocketbelt do the same. Hail of Blades gives its extra attack for them by itself.
- Jhin reloads after four shots. Graves reloads after two, and Quickdraw loads one. The wiki only has measured reload times for Graves and nothing about the time between his two shells, so those come without a wait.
- Not included: the windup of attacks and the cast time of abilities, resets that are not a cast (Sap Magic, Power Chord, Daredevil Impulse, the empowered Shield Vault and the recast of Primal Howl), and the limits of Sion and Zeri.

## Summoner spells

`scripts/summoner-catalog.ts` describes the nine spells of Summoner's Rift. Their numbers come from the patch data. A spell is a combo step of the attacker or of the target. Rules checked against the wiki:

- Ignite deals its damage in 5 ticks, the first one with the cast, and lowers healing by 40% for 5 seconds. A spell shield does not stop it. Conqueror, Electrocute and Summon Aery react to it.
- Smite deals 40 true damage to a champion, which needs the upgraded version. A spell shield stops it.
- Damage bonuses do not raise the damage of summoner spells. First Strike does.
- Cleanse ends Ignite and Exhaust, but not the lower healing.
- A second Heal within 30 seconds heals half. The wiki says 35 seconds. The files are used.
- Executioner's Calling, Mortal Reminder, Chempunk Chainsword, Oblivion Orb and Morellonomicon lower healing too. So do Varus E, Katarina R, and Singed Q during his ultimate. Varus's target is assumed to stay on the covered ground.
- Zoe throws her three bolts after every summoner spell. Her W can also copy a summoner spell or the active of an item.
- Summoner spell haste of Ionian Boots of Lucidity, Crimson Lucidity and Cosmic Insight shortens these cooldowns. It shortens the recharge of Smite, but not the 15 seconds between two uses.

Not included:

- Zoe copying Titanic Hydra. The wiki does not say what the copy adds.

Rules behind the last damage that was added, checked against the wiki. The game files win where the two differ:

- Yasuo's critical strikes ignore 60% of bonus armor for 15 seconds after his ultimate. The rest of an average critical strike does not.
- Kennen's critical strikes make the attack speed of his E last 1 second longer, up to 4 seconds in the files. The wiki says 5.
- Malzahar's Q and R restart the 4 seconds of his E when they hit. The wiki lets his ultimate do that on every tick, the files name only applying it.
- Zeri's Q counts as an attack for items and runes and does not ready Spellblade. Attack speed above her cap of 1.5 becomes attack damage.
- Onslaught of Aphelios starts with his off-hand weapon and takes turns. Marks of Calibrum are counted by themselves.
- Every Sand Soldier after the first deals 25% of the damage. Their on-hit share comes from the files: 50% in patch 16.16 and 67% in 16.24.

## Champion passives delivered

118 passives are described in `scripts/passive-catalog.ts` with the shared blocks from `scripts/passive-effects.ts`. Diana and Akshan keep their earlier modules. Passives that cannot change a result are listed there with the reason.

- Bonuses that need a position, a mark, or another enemy are options on the combo step and start off. Stacks collected during a game, takedowns, and forms are settings on the champion.
- Shields and damage reduction that are normally ready at the start of a fight are settings on the target and start on.
- Every passive that can change a result is modeled. These engine patterns were added for the last ones: kill thresholds, abilities that land twice, fixed damage reduction per hit, a second health bar, and pets that attack on their own.
- Checked against the wiki and confirmed on patch 16.24:
  - Zoe's bubble lowers magic resist only while the target sleeps. The wake-up damage equals what the hit dealt after resistances, and stays available for 1 second after the sleep. Damage of items and runes on that hit is not repeated here.
  - Shaco's attack from behind out of Deceive strikes critically for 160% damage, or for the usual critical strike damage when it was a critical strike anyway.
  - The attacks of Aphelios's Onslaught can strike critically for the usual damage. The attack after his ultimate only gets its own critical strike damage when it strikes critically. That attack lands 0.3 seconds after the blast in the game, and together with it here.
  - Zed's Death Mark stores physical and magic damage from before resistances, not true damage, and repeats 25, 40 or 55% of it as physical damage.
  - Rengar's trophies follow the square of their number (1% to 36% bonus attack damage). The game files leave the numbers out, so they come from the table on the wiki.
  - Mel's Overwhelm is reduced by magic resist before it is compared with health and shields.
  - The cast that uses up Pantheon's stacks does not give a new one.
  - Each returning chakram of Aphelios adds less than the one before, from 16% down to 5%.
  - Pets start with the first hit of the combo and land their first attack one attack time later. Zyra's plants use the attack speed from their own record.
  - Daisy, the Maiden of the Mist, the clones of Shaco and Wukong and Shaco's mini boxes start with their cast. They attack until the last step of the combo, so a wait at the end gives them more hits. A switch on the step turns their attacks off.
  - Daisy and Shaco's clone apply on-hit effects of items and abilities, but no runes. Wukong's clone applies none, because the wiki does not say that it does.
  - Every third attack of Daisy is her shockwave instead of a normal hit.
  - Every plant of Zyra after the first deals half damage to the same target. That share comes from the wiki.
  - The files give Shaco's boxes 1.359 attacks per second, the wiki 2. The files are used. The files also give the Maiden 1 second to appear, the wiki 1.5.

## Migrated reference behavior

- Vayne Tumble, Silver Bolts, Condemn, and Final Hour
- Olaf Ragnarok passive defenses, active attack damage, expiry, and extensions
- Jax Empower
- Darius Crippling Strike
- Garen Decisive Strike
- Blitzcrank Power Fist
- Leona Shield of Daybreak
- Abyssal Mask Unmake
- Conqueror
- Scorch
- Structured direct-damage formulas for Poppy, Taric, Dr. Mundo, Garen, and Ornn

No champion module needs a custom handler.

## New representative stacking families

- Akshan Dirty Fighting: ordered basic-attack bullets, typed second-shot control, per-target stacks, ability applications, third-hit magic damage, shield duration, shield lockout, consumption, leftover stacks, and expiry.
- Akshan Avengerang: typed one-hit or two-hit action with ordered passive applications.
- Diana Moonsilver Blade: permanent level-scaled attack speed, after-cast timed attack speed, attack stacks, third-attack cleave, consumption, and expiry.
- Varus Blighted Quiver: magic on-hit packet, per-target Blight marks, Q, E, and R consumption, Q charge amplification, cooldown reduction, consumption, and expiry.
- Varus Piercing Arrow: typed charge input with minimum and maximum CommunityDragon damage bindings.

Varus R adds its Blight stacks one by one after the hit.

## Timed on-hit family delivered

- Kog'Maw Bio-Arcane Barrage: eight-second activation, repeated successful-hit application, complete rank scaling, AP scaling, maximum-health magic damage, misses, expiry, and mitigation.
- Gwen Skip 'n Slash: four-second magic on-hit and attack-speed buffs, first-successful-hit cooldown refund, one-use consumption, misses, expiry, and dynamic later-action stats.
- Fizz Seastone Trident: refreshable six-tick bleed scheduling, four-second armed attack, consumption, five-second follow-up on-hit state, expiry, timing, and mitigation.

Kog'Maw's bonus range and monster cap, Gwen's dash and range, and Fizz's kill-only mana and cooldown branch are visibly Out Of Scope for manually timed champion-target damage. Fizz's passive reapplication replaces only unresolved ticks, while already resolved ticks remain in the result history.

## Repeated attack family delivered

- Master Yi Wuju Style: five-second repeated true damage with full rank and total AD bindings.
- Cho'Gath Vorpal Spikes: three attacks, six-second expiry, typed Feast stacks, AP scaling, and maximum-health magic damage.
- Sett Knuckle Down: two attacks, four-second expiry, flat damage, and total-AD-scaled maximum-health physical damage.
- Shen Twilight Assault: three attacks, typed Spirit Blade champion collision, normal and empowered damage, eight-second expiry, and conditional attack speed.
- Malphite Thunderclap: base passive armor, six-second armed attack, first aftershock, and five-second repeated aftershocks.

Master Yi P and Sett P are modeled in the passive catalog. Kled W, Draven Q, and Xayah W are modeled in `abilityStateCatalog`.

The full patch 16.16 candidate audit and the boundary between these shapes is in [repeated-attack-family-audit.md](./repeated-attack-family-audit.md).

## Generated family inventory

The catalog currently assigns reviewed components to these reusable families:

- direct-damage: 490
- timed-stat-modifier: 186
- limited-attack-state: 76
- on-hit: 75
- shield-with-lockout: 64
- cooldown-modifier: 51
- conditional-amplifier: 40
- stacking-proc: 30
- resistance-modifier: 26
- arm-next-hit: 18
- scheduled-damage: 16
- mark-and-consume: 12
- attack-cycle: 11
- timed-on-hit: 9
- automatic-attack-sequence: 3
- multi-hit-action: 2

These are component assignments, not counts of fully modeled sources.

## Patch update gates

- Only patch resolution may request CommunityDragon latest. Every stored source URL is pinned to the numbered patch.
- Runtime formulas and values are compiled from named CommunityDragon calculation and data bindings. Required bindings fail when missing, non-numeric, or structurally changed.
- Structured formula import preserves top-level CommunityDragon calculation multipliers. Percentage bindings must not apply a second manual conversion.
- `review/ledger.json` holds the data each hand-written module was reviewed against. Changed behavior is flagged per module instead of blocking the patch.
- A BIN stat with `mStatFormula` 2 is a bonus stat, 1 is base, and an omitted value is total.
- Every champion source must have review metadata, source hashes, validation notes, and at least one component.
- Every Modeled template component must compile.
- Duplicate action, program, trigger, and action-parameter IDs fail validation.
- Unknown source references, empty rank arrays, non-finite formula values, malformed interpolation arrays, and incomplete or invalid multi-tick schedules fail validation.
- Raw BIN data and wiki text never ship to browser assets. Single facts read from the wiki are listed in `scripts/wiki-values.ts`.

## Release checks

- Run TypeScript checking, ESLint, the complete domain suite, the GitHub Pages production build, and static output tests.
- Run git diff --check.
- Scan changed application code and documentation for the em dash character.
- Inspect generated Modeled, Partially Modeled, Unsupported, and Out Of Scope totals after every sync.
- Do not promote a component to Modeled until its application, ordering, stacking, consumption, expiry, mitigation, timing, and relevant edge cases have golden tests.

## Items and runes delivered

`scripts/gear-catalog.ts` describes every item and rune that changes more than its listed stats, with the shared blocks from `scripts/passive-effects.ts` and `scripts/gear-effects.ts`. In patch 16.24, 133 items are Modeled and 93 Stat-Only. For runes that is 38 Modeled, 5 Stat-Only and 26 Out Of Scope. None is partly covered.

- Effects with the same name, such as Spellblade or Lifeline, work once.
- Something the player uses, or that needs a position, is an option on the combo step. Stacks collected during the game are a setting. Both start off or at zero.
- Protection that is normally ready at the start of a fight, such as a spell shield or Bone Plating, is a setting on the target and starts on.
- Ability haste and item haste shorten cooldowns.
- A spell shield stops the first ability that reaches the target, with every burn, stack and mark it would have started. An ability that only readies the next attack does not use it up.
- Randuin's Omen lowers every critical strike, also those of abilities. The text makes no difference between them.
- Abilities that apply on-hit effects at a part of their strength start on-hit items at that same part, once per hit.
- Where the text and the game files disagree: Lethal Tempo gives ranged champions 4% attack speed per stack in its text and 4.8% in the files. The files are used.

Rules taken from the wiki, in `scripts/wiki-values.ts`:

- Plated Steelcaps, Armored Advance and Warden's Mail work on all basic attack damage. That includes abilities the game treats as attacks, such as Mystic Shot, but not on-hit effects or true damage. Warden's Mail blocks once per cast.
- Left out of that list, because only a part of their damage counts: the follow-up attacks of Moonlight Vigil, the empowered Shield Vault, the attacks of Tibbers, and the flurry of Daredevil Impulse.
- The way back of Summon Aery has no fixed time, so the player enters it.
- Shield of Molten Stone: the files give 5% + 2% block chance per 100 armor, the page 5% per 200 armor. The files are used.
- Protoplasm Harness: the page gives no healing interval, so the healing comes in evenly.
