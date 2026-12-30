# Lissandra combat review

Patch: 16.24

## P - Iceborn Subjugation

Coverage: out-of-scope

Description signature: 9cda24f3244320ff064775cce3eace8bf872b0128e956d08fba0f86ec384d1f3

- championDetail: 85bf535dc50351d32ecf807584baa0621ee9ca0ab2f0a383d4e7dec977677ee7
- championBin: 927d47a0df6b7d39328cedfd8db7534b905c9d3343b0fdfd1d83962c6587b472

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Iceborn Subjugation

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only works when someone dies.

## Q - Ice Shard

Coverage: modeled

Description signature: 48fa069dbec1ac8c7043654039f8c1ef56ca605f3b12c7f23ce11f226aaa51c9

- championDetail: 85bf535dc50351d32ecf807584baa0621ee9ca0ab2f0a383d4e7dec977677ee7
- championBin: 927d47a0df6b7d39328cedfd8db7534b905c9d3343b0fdfd1d83962c6587b472

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Ice Shard Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Ring of Frost

Coverage: modeled

Description signature: ffa026e56ad5851cd49df2bddfc8b84b16b77678e1e394e5b0f11646a26e0e8d

- championDetail: 85bf535dc50351d32ecf807584baa0621ee9ca0ab2f0a383d4e7dec977677ee7
- championBin: 927d47a0df6b7d39328cedfd8db7534b905c9d3343b0fdfd1d83962c6587b472

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Ring of Frost Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Glacial Path

Coverage: modeled

Description signature: 878882448d98da2ebe8023f35c334a2762d8a6ef998cdfe8afad0ac0ec22e510

- championDetail: 85bf535dc50351d32ecf807584baa0621ee9ca0ab2f0a383d4e7dec977677ee7
- championBin: 927d47a0df6b7d39328cedfd8db7534b905c9d3343b0fdfd1d83962c6587b472

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Glacial Path Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Frozen Tomb

Coverage: modeled

Description signature: c20ecc5a4ec61db0dc6dbfb27f0564bdafedcc8588fe82ede34f48246bc0db37

- championDetail: 85bf535dc50351d32ecf807584baa0621ee9ca0ab2f0a383d4e7dec977677ee7
- championBin: 927d47a0df6b7d39328cedfd8db7534b905c9d3343b0fdfd1d83962c6587b472

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Frozen Tomb" on the champion. All values come from the patch data.

### Frozen Tomb Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Frozen Tomb Protection

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Frozen Tomb" on the champion. All values come from the patch data.

takes no damage for 2.5 seconds
