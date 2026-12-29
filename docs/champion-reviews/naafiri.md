# Naafiri combat review

Patch: 16.24

## P - We Are More

Coverage: partial

Description signature: 48d6b0028ea5527fdf4377747391b23dcd8c9b7124e184a7b631506ed95ae4a6

- championDetail: c12d1a620045d664443812b17005ab2d309dea78df9bde0caad5e57caa44b272
- championBin: 4e839c0d531d4fe39f0867f37075e64b6e2201e6c0d3d42940b3ad1591ea9e86

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Packmate hits" on a combo step. All values come from the patch data. Set "Packmate hits" on a combo step. All values come from the patch data. Not included yet: Attacks of the Packmates on their own; add them to a basic attack step.

### Frenzy

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-on-hit
- Reason: All values come from the patch data.

Packmates hit harder after an ability

### We Are More - Packmates

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "Packmate hits" on a combo step. All values come from the patch data.

(10 to 20 by level + 4% bonus AD) x (number of packmate hits)

### We Are More - Frenzied Packmates

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "Packmate hits" on a combo step. All values come from the patch data.

(10 to 20 by level + 4% bonus AD) x (number of packmate hits) x 1.3

### We Are More Other Effects

- Relevance: both
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:950:P:review-required
- Reason: Not included yet: Attacks of the Packmates on their own; add them to a basic attack step.

Attacks of the Packmates on their own; add them to a basic attack step.

## Q - Darkin Daggers

Coverage: partial

Description signature: 118effa8303ce166bc202b529a646b3c80db6fa42e63078440612db6a278fbf2

- championDetail: c12d1a620045d664443812b17005ab2d309dea78df9bde0caad5e57caa44b272
- championBin: 4e839c0d531d4fe39f0867f37075e64b6e2201e6c0d3d42940b3ad1591ea9e86

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: The recast does not remove bleed damage that the first cast already counted, and packmates are not included.

### Darkin Daggers Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Darkin Daggers Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:950:Q:review-required
- Reason: Not included yet: The recast does not remove bleed damage that the first cast already counted, and packmates are not included.

The recast does not remove bleed damage that the first cast already counted, and packmates are not included.

## W - The Call of the Pack

Coverage: partial

Description signature: 578e83a927771e8ac11b51559bb016777c689c36874e6d4762dc9182a51c120c

- championDetail: c12d1a620045d664443812b17005ab2d309dea78df9bde0caad5e57caa44b272
- championBin: 4e839c0d531d4fe39f0867f37075e64b6e2201e6c0d3d42940b3ad1591ea9e86

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

### The Call of the Pack Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### The Call of the Pack Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-stat-modifier
- Reason: The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

Naafiri becomes Untargetable for second and prepares to hunt, spawning additional Packmates and gaining Attack Damage and % Move Speed for seconds. Packmates become Untargetable and are recalled to Naafiri.

## E - Eviscerate

Coverage: modeled

Description signature: 12a2b5cf9edbfc050b94a610261c5cd116db1bce8727b4d2e50e218ce8f87f8a

- championDetail: c12d1a620045d664443812b17005ab2d309dea78df9bde0caad5e57caa44b272
- championBin: 4e839c0d531d4fe39f0867f37075e64b6e2201e6c0d3d42940b3ad1591ea9e86

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Eviscerate Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Hounds' Pursuit

Coverage: unsupported

Description signature: 334b154d188918e52ceb2a6ac01537886d20284c9bb7d02c7a1eea8c3d750dde

- championDetail: c12d1a620045d664443812b17005ab2d309dea78df9bde0caad5e57caa44b272
- championBin: 4e839c0d531d4fe39f0867f37075e64b6e2201e6c0d3d42940b3ad1591ea9e86

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Hounds' Pursuit Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Naafiri dashes at an enemy champion, dealing physical damage and briefly Slowing them. Packmates become Untargetable and dash alongside Naafiri, dealing physical damage per Packmate. If Naafiri scores a Takedown within seconds she reveals nearby enemies and can recast this Ability once. The second cast grants Shield for seconds.
