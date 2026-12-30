# Wukong combat review

Patch: 16.24

## P - Stone Skin

Coverage: modeled

Description signature: d69bf04b6ad4af6f1871e465dd08b9ba9df63a7bdf037a9b94feb371c3c6a668

- championDetail: c58e31e9f479be407586ef5304c1edf4d26470712d9ec2a6fd0457fe9ac494b0
- championBin: 4421e36c4e72a45e4d15b9eab67eca11850615241f928bda57f2bee69e70479b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Stone Skin Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

(4.5 to 10 by level) x (1 + number of stacks)

## Q - Crushing Blow

Coverage: modeled

Description signature: 386ebf216d8e3f4d2cee100d5dc535e2391e49bb9d1a9b7f52e3d0f5d09a4130

- championDetail: c58e31e9f479be407586ef5304c1edf4d26470712d9ec2a6fd0457fe9ac494b0
- championBin: 4421e36c4e72a45e4d15b9eab67eca11850615241f928bda57f2bee69e70479b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Crushing Blow Armor Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

10 / 15 / 20 / 25 / 30%

### Crushing Blow

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

20 / 45 / 70 / 95 / 120 + 50% bonus AD

### Crushing Blow Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

Q is ready 0.5 seconds sooner

### Crushing Blow Armor Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

10 / 15 / 20 / 25 / 30%

### Clone

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

(number of stacks) x (20 / 45 / 70 / 95 / 120 + 50% bonus AD)

## W - Warrior Trickster

Coverage: modeled

Description signature: f464ce76fd8d80689f218c8544ab9f2dcf4475935f108b63786e9a3301ee236d

- championDetail: c58e31e9f479be407586ef5304c1edf4d26470712d9ec2a6fd0457fe9ac494b0
- championBin: 4421e36c4e72a45e4d15b9eab67eca11850615241f928bda57f2bee69e70479b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Clone Attacks" on a combo step. All values come from the patch data.

### Clone

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: automatic-attack-sequence
- Reason: Set "Clone Attacks" on a combo step. All values come from the patch data.

35 / 40 / 45 / 50 / 55% total AD per hit, attacking on its own until the last step

## E - Nimbus Strike

Coverage: modeled

Description signature: e1685f1046e532b80f877c9af039582344ac6bc3e433678c680ea0e141b6b36a

- championDetail: c58e31e9f479be407586ef5304c1edf4d26470712d9ec2a6fd0457fe9ac494b0
- championBin: 4421e36c4e72a45e4d15b9eab67eca11850615241f928bda57f2bee69e70479b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Nimbus Strike Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Nimbus Strike Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

40 / 45 / 50 / 55 / 60%

## R - Cyclone

Coverage: modeled

Description signature: 6edeb38c640e05e0748abb0d0b342b60a574fa0e0fa3e6f4b1a2d94e8034f688

- championDetail: c58e31e9f479be407586ef5304c1edf4d26470712d9ec2a6fd0457fe9ac494b0
- championBin: 4421e36c4e72a45e4d15b9eab67eca11850615241f928bda57f2bee69e70479b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data. Besides the damage it only knocks up and changes move speed.

### Cyclone Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Clone

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

(number of stacks) x (275% total AD + 8 / 12 / 16 / 20 / 24% target max health)

### Cyclone

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

Besides the damage it only knocks up and changes move speed.
