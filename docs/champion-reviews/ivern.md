# Ivern combat review

Patch: 16.24

## P - Friend of the Forest

Coverage: out-of-scope

Description signature: d42d17ba05497831c77f87d86ea3d3bfd2cdb49fd6aa7900b90beab7f811fd1a

- championDetail: eef8e2064f8f12ba23c4838169351e0c0cd645bc4e91e288ff862b0110365d4d
- championBin: 6806a0bb20cc581fd7314e4de0dda0450b77f251f274bd4fe6801ae0cad136aa

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Friend of the Forest

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only gives gold, experience or vision.

## Q - Rootcaller

Coverage: modeled

Description signature: 5166e6614e564f4c24c869ce49d30c2901f8fe68c24e3a4e8f0e4974c256cc66

- championDetail: eef8e2064f8f12ba23c4838169351e0c0cd645bc4e91e288ff862b0110365d4d
- championBin: 6806a0bb20cc581fd7314e4de0dda0450b77f251f274bd4fe6801ae0cad136aa

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Rootcaller Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Brushmaker

Coverage: modeled

Description signature: 2932bdf96ac17f7ac667f538cdfc63e6e099d8e442cfd0434cb16d9efd5e3ade

- championDetail: eef8e2064f8f12ba23c4838169351e0c0cd645bc4e91e288ff862b0110365d4d
- championBin: 6806a0bb20cc581fd7314e4de0dda0450b77f251f274bd4fe6801ae0cad136aa

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "In brush" on a combo step. All values come from the patch data.

### Brushmaker

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "In brush" on a combo step. All values come from the patch data.

20 / 30 / 40 / 50 / 60 + 30% AP

## E - Triggerseed

Coverage: modeled

Description signature: ef9ea8cf99cee962cf39290fb2ba6d64306c07080c9bcae928b132c605e1bfd9

- championDetail: eef8e2064f8f12ba23c4838169351e0c0cd645bc4e91e288ff862b0110365d4d
- championBin: 6806a0bb20cc581fd7314e4de0dda0450b77f251f274bd4fe6801ae0cad136aa

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Triggerseed" on the champion. All values come from the patch data.

### Triggerseed Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Triggerseed Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Triggerseed" on the champion. All values come from the patch data.

75 / 110 / 145 / 180 / 215 + 60% AP

## R - Daisy!

Coverage: modeled

Description signature: bb00d9f8dd55a404631788434a9663feb762e7e682d19de3ebb46c34c48a92d7

- championDetail: eef8e2064f8f12ba23c4838169351e0c0cd645bc4e91e288ff862b0110365d4d
- championBin: 6806a0bb20cc581fd7314e4de0dda0450b77f251f274bd4fe6801ae0cad136aa

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Daisy Attacks" on a combo step. All values come from the patch data. All values come from the patch data.

### Daisy

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: automatic-attack-sequence
- Reason: Set "Daisy Attacks" on a combo step. All values come from the patch data.

70 / 100 / 130 / 160 / 190 + 15% AP per hit, attacking on its own until the last step

### Daisy Smash

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

90 / 140 / 190 / 240 / 290 + 50% AP on every third attack
