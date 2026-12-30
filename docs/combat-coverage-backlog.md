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
- 331 Modeled sources
- 404 Partially Modeled sources
- 0 Unsupported sources
- 130 Out Of Scope sources

Ability-only coverage is 211 Modeled, 404 Partially Modeled, 0 Unsupported, and 77 Out Of Scope. Passive coverage is 120 Modeled, 0 Partially Modeled, 0 Unsupported, and 53 Out Of Scope.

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

227 abilities list every hit they can deal in `scripts/ability-damage-catalog.ts`: extra hits, repeated hits, charge, recasts, conditional versions, missing health, and mixed damage types. Damage names point to the patch data, so numbers follow each patch.

- By default a cast is complete and lands every hit on one enemy at full charge. Bonuses that need earlier setup start off.
- Damage over time is counted at the moment of the cast.
- An ability is only Modeled when its text promises nothing else that matters. Shields, damage reduction, resistance changes, attack speed, kill thresholds, cooldown changes, and on-hit effects at reduced strength keep it Partially Modeled.

## Abilities that change other hits delivered

`abilityStateCatalog` in `scripts/passive-catalog.ts` describes the abilities whose effect is not a direct hit: stronger attacks, timed stats, penetration, cooldown refunds, and everything the target can use to take less damage. They use the same blocks as the passives.

- An ability the target used before the combo is a setting on the target and starts off. Its duration counts from the start of the combo.
- An ability cast by the attacker works from that step on, and does nothing while it is not learned.
- Shields for one damage type, such as Morgana's, only absorb that type.
- Abilities that can only help an ally, move, or hide are Out Of Scope with the reason.
- Sylas R casts the ultimate of the target, or of the champion chosen on the combo step. `src/domain/stolen-ultimate.ts` puts that ultimate in place of his own, with its options and his stats, rank, and cooldown. An ultimate without ability power scaling gets 0.6% ability power per 1% total attack damage and 0.4% per 1% bonus attack damage, from the wiki. What a stolen ultimate changes about later hits is not included, and the step says so.
- Values the game files leave out come from the wiki and are listed in `scripts/wiki-values.ts`: the five seconds of Xin Zhao Q, and the delay of the second half of Nautilus W.
- Where the wiki and the game files disagree:
  - Warwick W below 25% health: the game text says "increased by 200%", the wiki shows double. Double is used.
  - Fiora E: the game files give 3 seconds, the wiki 4. The files are used.

## Champion passives delivered

118 passives are described in `scripts/passive-catalog.ts` with the shared blocks from `scripts/passive-effects.ts`. Diana and Akshan keep their earlier modules. Passives that cannot change a result are listed there with the reason.

- Bonuses that need a position, a mark, or another enemy are options on the combo step and start off. Stacks collected during a game, takedowns, and forms are settings on the champion.
- Shields and damage reduction that are normally ready at the start of a fight are settings on the target and start on.
- Every passive that can change a result is modeled. These engine patterns were added for the last ones: kill thresholds, abilities that land twice, fixed damage reduction per hit, a second health bar, and pets that attack on their own.
- Checked against the wiki and confirmed on patch 16.24:
  - Rengar's trophies follow the square of their number (1% to 36% bonus attack damage). The game files leave the numbers out, so they come from the table on the wiki.
  - Mel's Overwhelm is reduced by magic resist before it is compared with health and shields.
  - The cast that uses up Pantheon's stacks does not give a new one.
  - Each returning chakram of Aphelios adds less than the one before, from 16% down to 5%.
  - Pets start with the first hit of the combo and land their first attack one attack time later. Zyra's plants use the attack speed from their own record.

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

Varus W remains Partially Modeled because its active missing-health Q empowerment and Chain of Corruption's delayed non-damage stack applications are still unsupported.

## Timed on-hit family delivered

- Kog'Maw Bio-Arcane Barrage: eight-second activation, repeated successful-hit application, complete rank scaling, AP scaling, maximum-health magic damage, misses, expiry, and mitigation.
- Gwen Skip 'n Slash: four-second magic on-hit and attack-speed buffs, first-successful-hit cooldown refund, one-use consumption, misses, expiry, and dynamic later-action stats.
- Fizz Seastone Trident: refreshable six-tick bleed scheduling, four-second armed attack, consumption, five-second follow-up on-hit state, expiry, timing, and mitigation.

Kog'Maw's bonus range and monster cap, Gwen's dash, range, and attack reset, and Fizz's attack reset and kill-only mana and cooldown branch are visibly Out Of Scope for manually timed champion-target damage. Fizz's passive reapplication replaces only unresolved ticks, while already resolved ticks remain in the result history.

## Repeated attack family delivered

- Master Yi Wuju Style: five-second repeated true damage with full rank and total AD bindings.
- Cho'Gath Vorpal Spikes: three attacks, six-second expiry, typed Feast stacks, AP scaling, and maximum-health magic damage.
- Sett Knuckle Down: two attacks, four-second expiry, flat damage, and total-AD-scaled maximum-health physical damage.
- Shen Twilight Assault: three attacks, typed Spirit Blade champion collision, normal and empowered damage, eight-second expiry, and conditional attack speed.
- Malphite Thunderclap: base passive armor, six-second armed attack, first aftershock, and five-second repeated aftershocks.

Malphite W remains Partially Modeled because live Granite Shield loss is not yet linked to the passive armor multiplier. Master Yi P and Sett P are modeled in the passive catalog. Kled W, Draven Q, and Xayah W are modeled in `abilityStateCatalog`.

The full patch 16.16 candidate audit and the boundary between these shapes is in [repeated-attack-family-audit.md](./repeated-attack-family-audit.md).

## Generated family inventory

The catalog currently assigns reviewed components to these reusable families:

- direct-damage: 762
- conditional-amplifier: 75
- stacking-proc: 70
- shield-with-lockout: 63
- timed-on-hit: 62
- scheduled-damage: 56
- timed-stat-modifier: 53
- cooldown-modifier: 49
- resistance-modifier: 38
- limited-attack-state: 19
- attack-cycle: 9
- arm-next-hit: 7
- recurring-attack-state: 4
- mark-and-consume: 3
- multi-hit-action: 2
- automatic-attack-sequence: 1

These are component assignments, not counts of fully modeled sources.

## Next family priorities

### P0: champion buffs and on-hit passives

- Automatic attack sequences: Kled Violent Tendencies needs passive cooldown-ready activation from a basic attack.
- Recurring attack states: Draven Spinning Axe needs typed catch results and support for up to two held axes.
- Fixed-count follow-ups: Xin Zhao Three Talon Strike and Taric Bravado share per-hit cooldown changes, while Rek'Sai Queen's Wrath refreshes its duration on each consumed attack.
- Conditional empowered attacks: Camille Precision Protocol, Renekton Ruthless Predator, Nasus Siphoning Strike, Trundle Chomp, and Wukong Crushing Blow.

### P0: offensive stat stacking

- Lethal Tempo and Hail of Blades
- Legend: Alacrity
- Gathering Storm
- Jack Of All Trades
- Waterwalking
- Triple Tonic

### P0: damage amplifiers

- First Strike
- Cut Down
- Last Stand
- Axiom Arcanist
- Press the Attack exposure
- Deathfire Touch

### P0: resistance reduction and shred

- Champion armor and magic-resistance reductions should be grouped by application, stacking, refresh, expiry, and per-target scope before selecting isolated abilities.

### P1: on-hit items and spell-triggered procs

- Add trigger-policy tags and reduced-strength on-hit effects.
- Add Dark Harvest, Arcane Comet, Summon Aery, Cheap Shot, Sudden Impact, Shield Bash, and Grasp of the Undying.

### P1: delayed and defensive effects

- Chain of Corruption delayed Blight application requires scheduled non-damage operations.
- Bone Plating requires defender-side packet reduction with charge count, duration, and cooldown.
- Conditioning, Overgrowth, Revitalize, Unflinching, Absolute Focus, and Manaflow Band need typed pre-combat or timed state.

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

## Items and runes

- Modeled items: Abyssal Mask, Blade of the Ruined King, Iceborn Gauntlet, Lich Bane, Nashor's Tooth, Rabadon's Deathcap, Sheen, and Trinity Force
- Flat and percent penetration and critical strike damage from items apply; a stat line that is not applied marks its item as unsupported
- Abilities that deal two damage types at once, such as Fizz Q, only count the first
- Modeled runes: Conqueror, Coup de Grace, Electrocute, Press the Attack, and Scorch
- Good next candidates for the same patterns: Kraken Slayer, Wit's End, Recurve Bow, Terminus, Guinsoo's Rageblade, Essence Reaver, and Dusk and Dawn
- Abilities that apply on-hit effects at reduced strength do not trigger on-hit items
