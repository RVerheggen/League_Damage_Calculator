# Seraphine combat review

Patch: 16.24

## P - Stage Presence

Coverage: modeled

Description signature: c6fa9658142a5aac816de3211e05a31d49bad8700364944a59583e1e8bed254a

- championDetail: 685c07abffdf9a1bad36813d6b4803365b4b18088db9dcacdd8046ed0a84e17b
- championBin: 376cc34c438d853b397457388a2a159b42fc1e543d2dbd254df85bbf43faa531

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Notes from allies" on a combo step. All values come from the patch data. All values come from the patch data.

### Stage Presence - Notes

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: arm-next-hit
- Reason: All values come from the patch data.

(4 to 25 by level + 4% AP) x (number of stacks)

### Stage Presence - Ally Notes

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "Notes from allies" on a combo step. All values come from the patch data.

(4 to 25 by level + 4% AP) x (number of notes from allies) x 0.25

### Echo

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

every third basic ability is cast twice

## Q - High Note

Coverage: modeled

Description signature: c8206610410c4d0d33ef77d36064195b496e87fcbb7abc88ba58416b5b880866

- championDetail: 685c07abffdf9a1bad36813d6b4803365b4b18088db9dcacdd8046ed0a84e17b
- championBin: 376cc34c438d853b397457388a2a159b42fc1e543d2dbd254df85bbf43faa531

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### High Note Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Surround Sound

Coverage: unsupported

Description signature: b33de4683d29012ca6ad49ee52c512e7f173d1090a70e1271a4ec3e18a4d5c76

- championDetail: 685c07abffdf9a1bad36813d6b4803365b4b18088db9dcacdd8046ed0a84e17b
- championBin: 376cc34c438d853b397457388a2a159b42fc1e543d2dbd254df85bbf43faa531

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Surround Sound Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Seraphine spurs her nearby allied champions in song, granting them Move Speed, herself decaying Move Speed and both Shield for seconds. If Seraphine is already Shielded, she calls out to her allies to join her, restoring % missing Health to them after a second delay.

## E - Beat Drop

Coverage: partial

Description signature: 2a345210daca6d11fd037d882396709e5a8f336d56bbf249da2a08dd8481e587

- championDetail: 685c07abffdf9a1bad36813d6b4803365b4b18088db9dcacdd8046ed0a84e17b
- championBin: 376cc34c438d853b397457388a2a159b42fc1e543d2dbd254df85bbf43faa531

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Beat Drop Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Beat Drop Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Seraphine unleashes a heavy soundwave, dealing magic damage to enemies in a line and Slowing them by % for seconds. Enemies that are already Slowed are Rooted instead, and Immobilized enemies are Stunned.

## R - Encore

Coverage: partial

Description signature: 15f44832f28723082215a3a422302d99f1bcf4346fd45e35926a9d1ed31e84dd

- championDetail: 685c07abffdf9a1bad36813d6b4803365b4b18088db9dcacdd8046ed0a84e17b
- championBin: 376cc34c438d853b397457388a2a159b42fc1e543d2dbd254df85bbf43faa531

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Encore Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Encore Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Seraphine takes the stage, projecting a captivating force that Charms for seconds and deals magic damage. Any champions struck (including allies) become part of the performance, extending the range of this Ability. Allied champions gain maximum Notes.
