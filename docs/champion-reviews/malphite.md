# Malphite combat review

Patch: 16.24

## P - Granite Shield

Coverage: modeled

Description signature: c277dbe21455cacd268757b7d341d8226bf8e2a4d268012f52ecadb6a6dd2066

- championDetail: 5b59e6247e1f85b5574eb68a03f88a46577832a0d9784c73276d1507c2e798cf
- championBin: 1bba857d44609dfbb0eb6c68f6419f5a0cb6178803fc17df7df1996d06b697e9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Granite Shield ready" on the champion. All values come from the patch data.

### Granite Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Granite Shield ready" on the champion. All values come from the patch data.

10% total health

## Q - Seismic Shard

Coverage: modeled

Description signature: 77353cd964fa4d13c9bb94238542bfead20c746b5e650d3b1ff186db37734b8b

- championDetail: 5b59e6247e1f85b5574eb68a03f88a46577832a0d9784c73276d1507c2e798cf
- championBin: 1bba857d44609dfbb0eb6c68f6419f5a0cb6178803fc17df7df1996d06b697e9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Seismic Shard Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Thunderclap

Coverage: modeled

Description signature: 190deff158e9dbdc618ac89172f583bf7659722bc2441641a8e009cff68c8cda

- championDetail: 5b59e6247e1f85b5574eb68a03f88a46577832a0d9784c73276d1507c2e798cf
- championBin: 1bba857d44609dfbb0eb6c68f6419f5a0cb6178803fc17df7df1996d06b697e9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The passive armor, the empowered attack and the aftershocks are included. The armor is higher for as long as Granite Shield holds.

### Thunderclap Passive Armor

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Applied at scenario start from rank data.

An invested W rank grants 10 / 15 / 20 / 25 / 30% armor.

Value bindings: Obduracy.BonusArmorPassive

### Thunderclap Attack Sequence

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: timed-on-hit
- Reason: Compiled as an armed state followed by a timed repeated on-hit state.

Casting W arms the next attack for six seconds. That attack adds the initial damage and an aftershock, then later attacks add aftershocks for five seconds.

Formula bindings: Obduracy.TotalBonusDamage, Obduracy.ThunderclapSplash

Value bindings: MalphiteCleave.Effect3, Obduracy.ThunderclapBuffDuration

### Granite Shield Armor Multiplier

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: The extra armor ends when the shield breaks. The shield does not come back during a combo.

The passive armor is raised while Granite Shield remains active.

Value bindings: Obduracy.BonusArmorPassiveMultiplier

### Aftershock Cone

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The supported target is the selected champion hit by the basic attack.

Aftershock also damages enemies in a cone.

### Aftershock Monster Modifier

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The supported target is a champion.

Aftershock has a monster-only damage modifier.

## E - Ground Slam

Coverage: modeled

Description signature: f5faf9a99b0a944adc84e1657056ba2630efe9aff717b1a6fdfc890ce5c7b43e

- championDetail: 5b59e6247e1f85b5574eb68a03f88a46577832a0d9784c73276d1507c2e798cf
- championBin: 1bba857d44609dfbb0eb6c68f6419f5a0cb6178803fc17df7df1996d06b697e9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Ground Slam" on the champion. All values come from the patch data.

### Ground Slam Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Ground Slam Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Ground Slam" on the champion. All values come from the patch data.

-30 / -35 / -40 / -45 / -50%

## R - Unstoppable Force

Coverage: modeled

Description signature: 77eb4129359c2bbfff33c506b0b771343045377a64d3fa31dd36d97e463be9d9

- championDetail: 5b59e6247e1f85b5574eb68a03f88a46577832a0d9784c73276d1507c2e798cf
- championBin: 1bba857d44609dfbb0eb6c68f6419f5a0cb6178803fc17df7df1996d06b697e9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Unstoppable Force Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
