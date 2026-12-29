# Aurelion Sol combat review

Patch: 16.24

## P - Cosmic Creator

Coverage: partial

Description signature: 78fedabc212d86feed86ba80d4d73cd03b148e044a089947bc5b75e4b24be63c

- championDetail: 8abfc3f1273391a3ccb019986ee1d21fc3c729200419a584421fd4646e902a4d
- championBin: b23256967c4aad88ef0869950c43cf00d322b1c688cfbba5c0f9df07cfd52f27

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Not included yet: The higher kill threshold of Singularity.

### Cosmic Creator - Stardust

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(number of stacks) x (number of hits) x 100% target max health x 0.00031

### Cosmic Creator Other Effects

- Relevance: both
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:136:P:review-required
- Reason: Not included yet: The higher kill threshold of Singularity.

The higher kill threshold of Singularity.

## Q - Breath of Light

Coverage: partial

Description signature: e21e4165a86cd58a0d5be46504954de24b74c1a578feee42310645bf1f171b02

- championDetail: 8abfc3f1273391a3ccb019986ee1d21fc3c729200419a584421fd4646e902a4d
- championBin: b23256967c4aad88ef0869950c43cf00d322b1c688cfbba5c0f9df07cfd52f27

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: scaling with stacks collected during the game.

### Breath of Light Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Breath of Light Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:136:Q:review-required
- Reason: Not included yet: Also open: scaling with stacks collected during the game.

Also open: scaling with stacks collected during the game.

## W - Astral Flight

Coverage: unsupported

Description signature: 9ecdd31605ba0c7e9ba12bdf16a8c8580f8868cfc7bf3681b3a2a060ea2c8d7e

- championDetail: 8abfc3f1273391a3ccb019986ee1d21fc3c729200419a584421fd4646e902a4d
- championBin: b23256967c4aad88ef0869950c43cf00d322b1c688cfbba5c0f9df07cfd52f27

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

### Astral Flight Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: cooldown-modifier
- Reason: The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

Aurelion Sol flies in a direction. While flying, Breath of Light has no Cooldown, no max channel duration, and its flat damage is increased by %. Takedowns on champions within seconds of damaging them refunds % of this Ability's Cooldown. Recast: End flight early.

## E - Singularity

Coverage: partial

Description signature: 24fd4a0b7b73d69ee77e1ddf486a98dd84d28683840eeb4cd115d85a9f08a631

- championDetail: 8abfc3f1273391a3ccb019986ee1d21fc3c729200419a584421fd4646e902a4d
- championBin: b23256967c4aad88ef0869950c43cf00d322b1c688cfbba5c0f9df07cfd52f27

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the kill threshold or kill bonus.

### Singularity Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Singularity Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:136:E:review-required
- Reason: Not included yet: Also open: the kill threshold or kill bonus.

Also open: the kill threshold or kill bonus.

## R - Falling Star / The Skies Descend

Coverage: partial

Description signature: 960075eb623c26ce219d14284b40830ce63424cee5e64281b0ee4b52621af5b9

- championDetail: 8abfc3f1273391a3ccb019986ee1d21fc3c729200419a584421fd4646e902a4d
- championBin: b23256967c4aad88ef0869950c43cf00d322b1c688cfbba5c0f9df07cfd52f27

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Falling Star / The Skies Descend Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Falling Star / The Skies Descend Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Aurelion Sol plucks a star from the heavens and crashes it into the earth, dealing magic damage, Stunning enemies second, and absorbing Stardust for each champion hit. Gathering Stardust transforms the next Falling Star into The Skies Descend. The Skies Descend: Aurelion Sol drags a constellation's worth of fury down from the cosmos, dealing magic damage in a larger area, Knocking Up enemies hit for second, and unleashing a massive shockwave that deals magic damage to champions and Epic Monsters and Slows all enemies hit by % for 1 second.
