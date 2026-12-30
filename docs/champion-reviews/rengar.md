# Rengar combat review

Patch: 16.24

## P - Unseen Predator

Coverage: modeled

Description signature: 64fe2f229aee6871559df3eb1b127db4474b2a9d28323a5c81aed4efecba91ec

- championDetail: 64b412596d83daa64506aa796c3fb3fdb18824f597e4740eb2de47f7753ba625
- championBin: ba055f85a690cce091cb96cc10c7d76c781789aa1f3923e97bef91e3426e4a84

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. This does not change the damage of a combo.

### Unseen Predator Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

(number of stacks) x (number of stacks) x 100% bonus AD x 0.01

### Unseen Predator

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

Empowered abilities at full Ferocity are chosen on the ability itself.

## Q - Savagery

Coverage: modeled

Description signature: a80a8731cd16687045f7cdc07cb855a127bdec9f27cadeb26cadc343a971e4c9

- championDetail: 64b412596d83daa64506aa796c3fb3fdb18824f597e4740eb2de47f7753ba625
- championBin: ba055f85a690cce091cb96cc10c7d76c781789aa1f3923e97bef91e3426e4a84

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Savagery - Next Attacks attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

40%

### Savagery

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

20 / 55 / 90 / 125 / 160 + 5% total AD

### Savagery - Max Ferocity Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

50% to 101% by level

### Savagery - Max Ferocity

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

35 to 240 by level + 20% total AD

## W - Battle Roar

Coverage: partial

Description signature: 39debe94860fa65e4e35cb326721a44292b168b8e4481b5fb5c50d306ba99a3b

- championDetail: 64b412596d83daa64506aa796c3fb3fdb18824f597e4740eb2de47f7753ba625
- championBin: ba055f85a690cce091cb96cc10c7d76c781789aa1f3923e97bef91e3426e4a84

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: damage reduced or avoided by the caster. Its numbers were updated for patch 16.24. Written descriptions may still quote earlier values.

### Battle Roar Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Battle Roar Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:107:W:review-required
- Reason: Not included yet: Also open: damage reduced or avoided by the caster.

Also open: damage reduced or avoided by the caster.

## E - Bola Strike

Coverage: modeled

Description signature: d7de7ae80ee47b652e7852fc7a33f6ad682ea24522d8013a07e5fe0c12b1939b

- championDetail: 64b412596d83daa64506aa796c3fb3fdb18824f597e4740eb2de47f7753ba625
- championBin: ba055f85a690cce091cb96cc10c7d76c781789aa1f3923e97bef91e3426e4a84

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Its numbers were updated for patch 16.24. Written descriptions may still quote earlier values.

### Bola Strike Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Thrill of the Hunt

Coverage: partial

Description signature: 5800ee9ef77773aa8cab7a3aa85233699dedd125d75af58ad57aeccd564473d0

- championDetail: 64b412596d83daa64506aa796c3fb3fdb18824f597e4740eb2de47f7753ba625
- championBin: ba055f85a690cce091cb96cc10c7d76c781789aa1f3923e97bef91e3426e4a84

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

### Thrill of the Hunt Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Thrill of the Hunt Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: resistance-modifier
- Reason: The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

Passive: Rengar will also leap Attack when Camouflaged. Active: Rengar gains % Move Speed and True Sight in a small area around the nearest enemy champion for seconds. After seconds, Rengar becomes Camouflaged and can leap without being in Brush. Leaping to the nearest champion deals an additional physical damage, shreds Armor for seconds, and ends this Ability.
