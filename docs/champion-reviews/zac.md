# Zac combat review

Patch: 16.24

## P - Cell Division

Coverage: unsupported

Description signature: d807fedb1783c87e04a5e92898fb9915c56ac7dbc9b9c97946892c4e8bc98a51

- championDetail: eb909ea4c5a73739720238a51d05949aec5a97546ea0f5cedd6e9e598a319bfe
- championBin: 53240d351222b73a14c84c61d31ce2e4e2375d43e77620b3a1d12b2c37a88be7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

### Cell Division Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: resistance-modifier
- Reason: The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

Each time Zac hits an enemy with an ability, he sheds a chunk of himself that can be reabsorbed to restore Health. Upon taking fatal damage, Zac splits into 4 bloblets that attempt to recombine. If any bloblets remain, he will revive with an amount of Health depending on the Health of the surviving bloblets. Each bloblet has a percentage of Zac's maximum Health, Armor and Magic Resistance. This ability has a 5 minute cooldown.

## Q - Stretching Strikes

Coverage: partial

Description signature: 0e69e4154685351d8d766e7faf8882db8e0d263491d7588b5e68aab8c50da6d7

- championDetail: eb909ea4c5a73739720238a51d05949aec5a97546ea0f5cedd6e9e598a319bfe
- championBin: 53240d351222b73a14c84c61d31ce2e4e2375d43e77620b3a1d12b2c37a88be7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the exact moment of the empowered attack.

### Stretching Strikes Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Stretching Strikes Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:154:Q:review-required
- Reason: Not included yet: Also open: the exact moment of the empowered attack.

Also open: the exact moment of the empowered attack.

## W - Unstable Matter

Coverage: partial

Description signature: 7e69deea54b986382d8812af25b1820ec2692e6b86b9d6c1cd67d3bd4ae9a2bd

- championDetail: eb909ea4c5a73739720238a51d05949aec5a97546ea0f5cedd6e9e598a319bfe
- championBin: 53240d351222b73a14c84c61d31ce2e4e2375d43e77620b3a1d12b2c37a88be7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: cooldown changes.

### Unstable Matter Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Unstable Matter Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:154:W:review-required
- Reason: Not included yet: Also open: cooldown changes.

Also open: cooldown changes.

## E - Elastic Slingshot

Coverage: partial

Description signature: f5bf276416201f5e0538068e8b4f46935244ec44aa998ec8e27d1fa1329b6229

- championDetail: eb909ea4c5a73739720238a51d05949aec5a97546ea0f5cedd6e9e598a319bfe
- championBin: 53240d351222b73a14c84c61d31ce2e4e2375d43e77620b3a1d12b2c37a88be7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

### Elastic Slingshot Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Elastic Slingshot Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: scheduled-damage
- Reason: The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

Begin Charging: Zac pulls himself taut, charging up a dash over seconds. Release: Zac launches himself and Knocks Up enemies where he lands for up to second (based on charge time), dealing them magic damage. Zac spawns an extra chunk of Goo for each enemy champion hit.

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
