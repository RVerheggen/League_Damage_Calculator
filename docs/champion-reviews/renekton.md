# Renekton combat review

Patch: 16.24

## P - Reign of Anger

Coverage: out-of-scope

Description signature: d58fe85991153691a7f128bd75ea8c306654c6682791038d5ea1f9a18d3b5d75

- championDetail: 4ae5a897d59c543cb0cafba1861aea74899a186e22fd8713072dea10c37eaee6
- championBin: 22850a248f026d1d26af5e3d0730f723b95246c03a7fc547ed22563eb0829e6e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Reign of Anger

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The stronger abilities are chosen on the ability itself.

## Q - Cull the Meek

Coverage: modeled

Description signature: 9dbf7223c576e77f38e25515f195ca206480d045d08547487f839f3f3d45626f

- championDetail: 4ae5a897d59c543cb0cafba1861aea74899a186e22fd8713072dea10c37eaee6
- championBin: 22850a248f026d1d26af5e3d0730f723b95246c03a7fc547ed22563eb0829e6e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Cull the Meek Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Ruthless Predator

Coverage: modeled

Description signature: 024b297ebd82fe8742019659b25493679f92a77edca8c3cd2ceb271929c981be

- championDetail: 4ae5a897d59c543cb0cafba1861aea74899a186e22fd8713072dea10c37eaee6
- championBin: 22850a248f026d1d26af5e3d0730f723b95246c03a7fc547ed22563eb0829e6e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Ruthless Predator - Strikes

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

10 / 40 / 70 / 100 / 130 + 150% total AD + (critical strike multiplier - 1) x 100% total AD x 0.75

### Ruthless Predator - Empowered Strikes

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

15 / 60 / 105 / 150 / 195 + 225% total AD + (critical strike multiplier - 1) x 100% total AD x 0.75

## E - Slice and Dice

Coverage: modeled

Description signature: 8bfe33a97046c5bdbeb721f86f82345c9a4ff8f9377bad1b2a51278af72e14ad

- championDetail: 4ae5a897d59c543cb0cafba1861aea74899a186e22fd8713072dea10c37eaee6
- championBin: 22850a248f026d1d26af5e3d0730f723b95246c03a7fc547ed22563eb0829e6e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Slice and Dice Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Slice and Dice Armor Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

25 / 27.5 / 30 / 32.5 / 35%

## R - Dominus

Coverage: modeled

Description signature: 57145959087adfae8ae81b063a11081e799df283b1ea25e04091b970d313e648

- championDetail: 4ae5a897d59c543cb0cafba1861aea74899a186e22fd8713072dea10c37eaee6
- championBin: 22850a248f026d1d26af5e3d0730f723b95246c03a7fc547ed22563eb0829e6e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Dominus Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
