# Rumble combat review

Patch: 16.24

## P - Junkyard Titan

Coverage: unsupported

Description signature: 2fdaf35f856cf4e6f4bf426dd61e8aad54b84d16e8ddeccc287ec5ee11c488b4

- championDetail: 533e6a9fd41d6a5befd99d2c4427cc927b4cedcfa0163902fe11173e7b690e9b
- championBin: 323299941a72d4b9a10c7f5234cd3fd891277c377ab8fd4c178fe7933622b942

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Overheat temporarily grants attack speed and repeated basic-attack damage. The source is assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Junkyard Titan Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: Overheat temporarily grants attack speed and repeated basic-attack damage. The source is assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Every spell Rumble casts gives him Heat. When he reaches 50% Heat he reaches Danger Zone, granting all his basic abilities bonus effects. When he reaches 100% Heat, he starts Overheating, gaining bonus Attack Speed and granting his basic attacks bonus damage, but making him unable to cast spells for a few seconds.

## Q - Flamespitter

Coverage: modeled

Description signature: 002af98a5f1a848e2bda158814b5269c980443dd06238c645a44048c0bfc4bec

- championDetail: 533e6a9fd41d6a5befd99d2c4427cc927b4cedcfa0163902fe11173e7b690e9b
- championBin: 323299941a72d4b9a10c7f5234cd3fd891277c377ab8fd4c178fe7933622b942

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Flamespitter Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Scrap Shield

Coverage: unsupported

Description signature: 0658f5a8a5756f1ea2228e9e1805f3e9b76e62f75497d61b03a8dc8e575a9c87

- championDetail: 533e6a9fd41d6a5befd99d2c4427cc927b4cedcfa0163902fe11173e7b690e9b
- championBin: 323299941a72d4b9a10c7f5234cd3fd891277c377ab8fd4c178fe7933622b942

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Scrap Shield Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Rumble tosses up a barrier, gaining Shield for seconds and % Move Speed for second. Danger Zone: The barrier grants Shield and Move Speed instead.

## E - Electro Harpoon

Coverage: partial

Description signature: 041154fe3fb6fc3e553b8e3052e05dc370b4d7f35bf2b6b778aff1a320a6e44f

- championDetail: 533e6a9fd41d6a5befd99d2c4427cc927b4cedcfa0163902fe11173e7b690e9b
- championBin: 323299941a72d4b9a10c7f5234cd3fd891277c377ab8fd4c178fe7933622b942

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: changes to armor or magic resist.

### Electro Harpoon Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Electro Harpoon Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:68:E:review-required
- Reason: Not included yet: Also open: changes to armor or magic resist.

Also open: changes to armor or magic resist.

## R - The Equalizer

Coverage: modeled

Description signature: 3d41ea7e37ee48004cdbbd9dc1e0b0eb41f35402205749d90b4612a03c56a01a

- championDetail: 533e6a9fd41d6a5befd99d2c4427cc927b4cedcfa0163902fe11173e7b690e9b
- championBin: 323299941a72d4b9a10c7f5234cd3fd891277c377ab8fd4c178fe7933622b942

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### The Equalizer Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
