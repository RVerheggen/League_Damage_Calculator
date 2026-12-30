# Malzahar combat review

Patch: 16.24

## P - Void Shift

Coverage: modeled

Description signature: ae698593e84a0dd8c9281b3088409302313a8f1c57477c9c919fec022d5273cd

- championDetail: 41d73961d2211036e13d881506b1480791c984ea3a0592c4afe2d5fe9b85e805
- championBin: 7389daeec5fc4d7c7e1f0636d2e3815ec2c9c183ecb040ed2c1c9f50c1bbf4cb

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Void Shift ready" on the champion. All values come from the patch data.

### Void Shift

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Void Shift ready" on the champion. All values come from the patch data.

90% less damage

## Q - Call of the Void

Coverage: modeled

Description signature: 91dfc970059c3231f2bbc3486e6137fc588796ec0d218afcf784da0411332550

- championDetail: 41d73961d2211036e13d881506b1480791c984ea3a0592c4afe2d5fe9b85e805
- championBin: 7389daeec5fc4d7c7e1f0636d2e3815ec2c9c183ecb040ed2c1c9f50c1bbf4cb

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Call of the Void Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Void Swarm

Coverage: modeled

Description signature: dad143e9a7bfb72a19db48d727a64e0617e17bcf8ecb5d871a88ecec75b464ae

- championDetail: 41d73961d2211036e13d881506b1480791c984ea3a0592c4afe2d5fe9b85e805
- championBin: 7389daeec5fc4d7c7e1f0636d2e3815ec2c9c183ecb040ed2c1c9f50c1bbf4cb

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set how many times the Voidlings attack on the combo step.

### Void Swarm Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Void Swarm

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Set how many times the Voidlings attack on the combo step.

Set how many times the Voidlings attack on the combo step.

## E - Malefic Visions

Coverage: partial

Description signature: 49c3673b8d3fef88967515b39793ccf86cb82a297d0e8a4b1cb6abd09b4bf23d

- championDetail: 41d73961d2211036e13d881506b1480791c984ea3a0592c4afe2d5fe9b85e805
- championBin: 7389daeec5fc4d7c7e1f0636d2e3815ec2c9c183ecb040ed2c1c9f50c1bbf4cb

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Refreshing it with other abilities is not included.

### Malefic Visions Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Malefic Visions Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:90:E:review-required
- Reason: Not included yet: Refreshing it with other abilities is not included.

Refreshing it with other abilities is not included.

## R - Nether Grasp

Coverage: modeled

Description signature: 7dea945292d1cf0c9537c6434b3571ae04e7d21bef7d690a5a00dd0476c74f30

- championDetail: 41d73961d2211036e13d881506b1480791c984ea3a0592c4afe2d5fe9b85e805
- championBin: 7389daeec5fc4d7c7e1f0636d2e3815ec2c9c183ecb040ed2c1c9f50c1bbf4cb

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Nether Grasp Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
