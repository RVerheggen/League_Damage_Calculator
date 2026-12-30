# Zac combat review

Patch: 16.24

## P - Cell Division

Coverage: out-of-scope

Description signature: d807fedb1783c87e04a5e92898fb9915c56ac7dbc9b9c97946892c4e8bc98a51

- championDetail: eb909ea4c5a73739720238a51d05949aec5a97546ea0f5cedd6e9e598a319bfe
- championBin: 53240d351222b73a14c84c61d31ce2e4e2375d43e77620b3a1d12b2c37a88be7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Cell Division

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only restores health or mana.

## Q - Stretching Strikes

Coverage: partial

Description signature: 0e69e4154685351d8d766e7faf8882db8e0d263491d7588b5e68aab8c50da6d7

- championDetail: eb909ea4c5a73739720238a51d05949aec5a97546ea0f5cedd6e9e598a319bfe
- championBin: 53240d351222b73a14c84c61d31ce2e4e2375d43e77620b3a1d12b2c37a88be7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data. The slam needs a second enemy. Not included yet: It is not certain whether the second strike replaces the damage of the attack. Here it does.

### Stretching Strikes Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Stretching Strikes - Second Strike

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

60 / 90 / 120 / 150 / 180 + 30% AP + 3% bonus health

### Stretching Strikes

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The slam needs a second enemy.

### Stretching Strikes Other Effects

- Relevance: both
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:154:Q:review-required
- Reason: Not included yet: It is not certain whether the second strike replaces the damage of the attack. Here it does.

It is not certain whether the second strike replaces the damage of the attack. Here it does.

## W - Unstable Matter

Coverage: modeled

Description signature: 7e69deea54b986382d8812af25b1820ec2692e6b86b9d6c1cd67d3bd4ae9a2bd

- championDetail: eb909ea4c5a73739720238a51d05949aec5a97546ea0f5cedd6e9e598a319bfe
- championBin: 53240d351222b73a14c84c61d31ce2e4e2375d43e77620b3a1d12b2c37a88be7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Goo absorbed" on a combo step. All values come from the patch data.

### Unstable Matter Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Unstable Matter Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: Set "Goo absorbed" on a combo step. All values come from the patch data.

W is ready 1 seconds sooner per hit

## E - Elastic Slingshot

Coverage: modeled

Description signature: f5bf276416201f5e0538068e8b4f46935244ec44aa998ec8e27d1fa1329b6229

- championDetail: eb909ea4c5a73739720238a51d05949aec5a97546ea0f5cedd6e9e598a319bfe
- championBin: 53240d351222b73a14c84c61d31ce2e4e2375d43e77620b3a1d12b2c37a88be7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Elastic Slingshot Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Let's Bounce!

Coverage: modeled

Description signature: e315a429944bfa2d8ddda0969e6a36789b3b53e868a3017cd027c0cea6503a1d

- championDetail: eb909ea4c5a73739720238a51d05949aec5a97546ea0f5cedd6e9e598a319bfe
- championBin: 53240d351222b73a14c84c61d31ce2e4e2375d43e77620b3a1d12b2c37a88be7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Let's Bounce! Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
