# Mel combat review

Patch: 16.24

## P - Searing Brilliance

Coverage: modeled

Description signature: 6cb71c32bc11cd800bd2da27c072fcfe1857b387a3eb04f35ced5b9450957c9e

- championDetail: ee8ff228824d01f4096baeebcd88161a90f5f221f08a51568f9941e201a5ca23
- championBin: ef5db66d03fc104ec1fd12a35eb8d93af50175f1bee57658e67a80f50f1efd90

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data. All values come from the patch data. All values come from the patch data.

### Searing Brilliance - Extra Projectiles

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: arm-next-hit
- Reason: All values come from the patch data.

(4 to 30 by level + 4% AP) x (number of stacks)

### Overwhelm

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

kills the target once the stored damage exceeds its health and shields

### Overwhelm Explosions

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

every explosion of Radiant Volley adds a stack

### Overwhelm Rank

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

Golden Eclipse raises the stored damage

## Q - Radiant Barrage

Coverage: partial

Description signature: 0f1848249523eaaf132b32b0f2f345c707fdfbc1a5011033644850bb120d98de

- championDetail: ee8ff228824d01f4096baeebcd88161a90f5f221f08a51568f9941e201a5ca23
- championBin: ef5db66d03fc104ec1fd12a35eb8d93af50175f1bee57658e67a80f50f1efd90

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Hitting a champion shortens the cooldown by 0.5 to 1 second, but the game files do not give that number for each level. Also open: cooldown changes.

### Radiant Barrage Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Radiant Barrage Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:800:Q:review-required
- Reason: Not included yet: Hitting a champion shortens the cooldown by 0.5 to 1 second, but the game files do not give that number for each level. Also open: cooldown changes.

Hitting a champion shortens the cooldown by 0.5 to 1 second, but the game files do not give that number for each level. Also open: cooldown changes.

## W - Rebuttal

Coverage: partial

Description signature: 620637a9a285bb189933413f9c192d0eedadff6b06d7ba413a19b5577bd34463

- championDetail: ee8ff228824d01f4096baeebcd88161a90f5f221f08a51568f9941e201a5ca23
- championBin: ef5db66d03fc104ec1fd12a35eb8d93af50175f1bee57658e67a80f50f1efd90

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: When the target uses it, the projectiles it stops still deal damage here. Set "Rebuttal" on the champion. All values come from the patch data.

### Rebuttal Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Rebuttal Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:800:W:review-required
- Reason: Not included yet: When the target uses it, the projectiles it stops still deal damage here.

When the target uses it, the projectiles it stops still deal damage here.

### Rebuttal Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Rebuttal" on the champion. All values come from the patch data.

50 / 90 / 130 / 170 / 210 + 50% AP

## E - Solar Snare

Coverage: modeled

Description signature: eed7c91db0b8b72b227aac9ecfb55473b6d0db620d078434735e38c64b0b0434

- championDetail: ee8ff228824d01f4096baeebcd88161a90f5f221f08a51568f9941e201a5ca23
- championBin: ef5db66d03fc104ec1fd12a35eb8d93af50175f1bee57658e67a80f50f1efd90

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Solar Snare Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Golden Eclipse

Coverage: modeled

Description signature: 43d8f4e33cfa1bdaf1895f861e9e85694f03938a039504fa1a8f11560101057f

- championDetail: ee8ff228824d01f4096baeebcd88161a90f5f221f08a51568f9941e201a5ca23
- championBin: ef5db66d03fc104ec1fd12a35eb8d93af50175f1bee57658e67a80f50f1efd90

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set the Overwhelm stacks on the combo step. The passive part is included in the Overwhelm of the passive.

### Golden Eclipse Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Golden Eclipse

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Set the Overwhelm stacks on the combo step. The passive part is included in the Overwhelm of the passive.

Set the Overwhelm stacks on the combo step. The passive part is included in the Overwhelm of the passive.
