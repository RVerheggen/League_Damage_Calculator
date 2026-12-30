# Teemo combat review

Patch: 16.24

## P - Guerrilla Warfare

Coverage: modeled

Description signature: bb7a6aad8d31245a80c1a3aca0c71d4d6ed84142e00d4ef8f98c9c8c546d3ae9

- championDetail: f5fafc6652877c67910f69a11da8a65576940ac3b7500f07f04d89cce3d8e9b6
- championBin: 4ebb3ae2cb82f6398ebccbb9de0ae8a3329630e52d941da011066cfb7afc0316

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Leaves stealth" on the champion. All values come from the patch data.

### Guerrilla Warfare Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Leaves stealth" on the champion. All values come from the patch data.

20% to 80% by level

## Q - Blinding Dart

Coverage: modeled

Description signature: 659c91e9bf6c47c1e88197cc42e9d32705e082c2f12f5b8d1b1692e62fabf628

- championDetail: f5fafc6652877c67910f69a11da8a65576940ac3b7500f07f04d89cce3d8e9b6
- championBin: 4ebb3ae2cb82f6398ebccbb9de0ae8a3329630e52d941da011066cfb7afc0316

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Blinding Dart Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Move Quick

Coverage: out-of-scope

Description signature: a23932243de76a47d5de2b34a795df627db4e93a6ece0ec002f612e4dacf09bb

- championDetail: f5fafc6652877c67910f69a11da8a65576940ac3b7500f07f04d89cce3d8e9b6
- championBin: 4ebb3ae2cb82f6398ebccbb9de0ae8a3329630e52d941da011066cfb7afc0316

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Move Quick

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Passive: Teemo gains % Move Speed while he hasn't been damaged by a champion or turret in the last seconds. Active: Teemo sprints, gaining % Move Speed that is not lost when struck for seconds.

## E - Toxic Shot

Coverage: modeled

Description signature: e5843f4b1346cacc52f50bf9dbdd9ca041d6307cf499b646790145f481df113d

- championDetail: f5fafc6652877c67910f69a11da8a65576940ac3b7500f07f04d89cce3d8e9b6
- championBin: 4ebb3ae2cb82f6398ebccbb9de0ae8a3329630e52d941da011066cfb7afc0316

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Toxic Shot - Impact

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

9 / 23 / 37 / 51 / 65 + 30% AP + 5% bonus AD

### Toxic Shot

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: scheduled-damage
- Reason: All values come from the patch data.

24 / 48 / 72 / 96 / 120 + 40% AP + 10% bonus AD over 4 seconds

## R - Noxious Trap

Coverage: modeled

Description signature: 1b10fa19a72764e9808ef31456f3068b87d34eb0252f0e36707bbee5567a072c

- championDetail: f5fafc6652877c67910f69a11da8a65576940ac3b7500f07f04d89cce3d8e9b6
- championBin: 4ebb3ae2cb82f6398ebccbb9de0ae8a3329630e52d941da011066cfb7afc0316

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Noxious Trap Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
