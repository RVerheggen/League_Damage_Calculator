# Brand combat review

Patch: 16.24

## P - Blaze

Coverage: modeled

Description signature: c0c46e276636a275a5dc358cd3c73445a3a915433cdf62c64d4fca1450e6fa71

- championDetail: 80b2b451bdc178fb0bfd56514dc282b15215e90cf627b6dc222918f6cdca1c53
- championBin: a340413a2d1643124d7d5db0e2e678377e19599172f9dd757e1d356a616cc445

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data.

### Blaze - Ablaze

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: scheduled-damage
- Reason: All values come from the patch data.

2% target max health over 4 seconds, up to 3 stacks

### Blaze - Explosion

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

(6% to 12% by level + 2% per 100 AP) target max health

## Q - Sear

Coverage: partial

Description signature: b29f9064740eccb5116c5cae119ed2bd3c00c2d7b49e68cf2e657eae9d869476

- championDetail: 80b2b451bdc178fb0bfd56514dc282b15215e90cf627b6dc222918f6cdca1c53
- championBin: a340413a2d1643124d7d5db0e2e678377e19599172f9dd757e1d356a616cc445

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Sear Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Sear Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Brand launches a fireball that deals magic damage to the first enemy hit. If the target is Ablaze, they will be Stunned for seconds.

## W - Pillar of Flame

Coverage: modeled

Description signature: 5f1ff376566437585f8014ff14137d41003f3c09d6707d4a0804a73ff9d16b61

- championDetail: 80b2b451bdc178fb0bfd56514dc282b15215e90cf627b6dc222918f6cdca1c53
- championBin: a340413a2d1643124d7d5db0e2e678377e19599172f9dd757e1d356a616cc445

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Pillar of Flame Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Conflagration

Coverage: partial

Description signature: 72a72ea0e54100252d977815fd2865faac2300273153d4f06b461bcf67edcf9d

- championDetail: 80b2b451bdc178fb0bfd56514dc282b15215e90cf627b6dc222918f6cdca1c53
- championBin: a340413a2d1643124d7d5db0e2e678377e19599172f9dd757e1d356a616cc445

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Conflagration Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Conflagration Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Brand conjures a powerful blast at his target, dealing magic damage to surrounding units. If the target is Ablaze, the spread range is doubled.

## R - Pyroclasm

Coverage: modeled

Description signature: 49e2634ea19764c9f81a06c30bfdf3151ce407107e33b2d4c3019dedfb03747a

- championDetail: 80b2b451bdc178fb0bfd56514dc282b15215e90cf627b6dc222918f6cdca1c53
- championBin: a340413a2d1643124d7d5db0e2e678377e19599172f9dd757e1d356a616cc445

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Pyroclasm Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
