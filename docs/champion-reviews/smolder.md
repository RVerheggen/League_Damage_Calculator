# Smolder combat review

Patch: 16.24

## P - Dragon Practice

Coverage: modeled

Description signature: 0e4a4fdae8fad36c6288fe288f7c884fedd1ccb5271a10485cf98277ce9956f3

- championDetail: 5ebb49aeb53a9dfb9753b77f7e8c5d8e70511e223ea9bbc1f584f5bd9f78b314
- championBin: 0530b186f6100fd31b2f7c6e9728f1395742f30003cbd22b0dbbe23f95c771d4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data. All values come from the patch data. All values come from the patch data. All values come from the patch data.

### Dragon Practice - Super Scorcher Breath

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(number of stacks) x (1 + (-1 + 100% total critical damage) x 100% total critical chance x 1.4) x 0.25

### Dragon Practice - Achooo!

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

0.55 per stack

### Dragon Practice - Flap, Flap, Flap

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(number of stacks) x (1 + (-1 + 100% total critical damage) x 75% total critical chance) x (number of hits) x 0.08

### Dragon Practice - Scorched

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: scheduled-damage
- Reason: All values come from the patch data.

(2.5% per 100 bonus AD + 0.005% per stack) target max health over 3 seconds

### Dragon Practice - Scorched Kill

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

kills below 6.5% target max health

## Q - Super Scorcher Breath

Coverage: partial

Description signature: 08d85039e5d964e3fde1c324881e15d668f432ef59786df1366a6672cd3c0d7f

- championDetail: 5ebb49aeb53a9dfb9753b77f7e8c5d8e70511e223ea9bbc1f584f5bd9f78b314
- championBin: 0530b186f6100fd31b2f7c6e9728f1395742f30003cbd22b0dbbe23f95c771d4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

### Super Scorcher Breath Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Super Scorcher Breath Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: scheduled-damage
- Reason: The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

Smolder belches flame, dealing physical damage + magic damage. If the target dies, Smolder refunds Mana, once per cast. Based on stacks of Dragon Practice, this Ability evolves to gain the following effects: Stacks: Damages all enemies surrounding the target. Stacks: Sends explosions beyond the target that deal % of this Ability's damage. Stacks: Burns the target, dealing max Health true damage over seconds. Enemy champions that drop below total health while burning are killed instantly.

## W - Achooo!

Coverage: modeled

Description signature: 8b4894e2a4f1118accddbe27eaf15d91a320437f6cab19652a182b5b28e1edee

- championDetail: 5ebb49aeb53a9dfb9753b77f7e8c5d8e70511e223ea9bbc1f584f5bd9f78b314
- championBin: 0530b186f6100fd31b2f7c6e9728f1395742f30003cbd22b0dbbe23f95c771d4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Achooo! Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Flap, Flap, Flap

Coverage: modeled

Description signature: 4a5c07787a98ce20dec3b971192e00229e34f783665d6a88c761e141c8569780

- championDetail: 5ebb49aeb53a9dfb9753b77f7e8c5d8e70511e223ea9bbc1f584f5bd9f78b314
- championBin: 0530b186f6100fd31b2f7c6e9728f1395742f30003cbd22b0dbbe23f95c771d4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Flap, Flap, Flap Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - MMOOOMMMM!

Coverage: modeled

Description signature: 736c2f93464ba6b82cf0b174cd7c63cc523d07a04d8b25bb5cc8f6892f9f0ae1

- championDetail: 5ebb49aeb53a9dfb9753b77f7e8c5d8e70511e223ea9bbc1f584f5bd9f78b314
- championBin: 0530b186f6100fd31b2f7c6e9728f1395742f30003cbd22b0dbbe23f95c771d4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### MMOOOMMMM! Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
