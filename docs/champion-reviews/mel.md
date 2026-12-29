# Mel combat review

Patch: 16.24

## P - Searing Brilliance

Coverage: unsupported

Description signature: 6cb71c32bc11cd800bd2da27c072fcfe1857b387a3eb04f35ced5b9450957c9e

- championDetail: ee8ff228824d01f4096baeebcd88161a90f5f221f08a51568f9941e201a5ca23
- championBin: ef5db66d03fc104ec1fd12a35eb8d93af50175f1bee57658e67a80f50f1efd90

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Searing Brilliance Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Whenever Mel uses an ability, she gains three bonus projectiles (up to nine maximum) on her next attack. When Mel deals damage through an ability or attack, she applies Overwhelm, which can stack infinitely. If the enemy is hit by Mel with enough Overwhelm damage, the stacks are consumed to execute the target.

## Q - Radiant Barrage

Coverage: partial

Description signature: 0f1848249523eaaf132b32b0f2f345c707fdfbc1a5011033644850bb120d98de

- championDetail: ee8ff228824d01f4096baeebcd88161a90f5f221f08a51568f9941e201a5ca23
- championBin: ef5db66d03fc104ec1fd12a35eb8d93af50175f1bee57658e67a80f50f1efd90

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Radiant Barrage Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Radiant Barrage Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Mel unleashes a barrage of missiles that explode at the target location. The first time an enemy is struck, they take magic damage, with subsequent hits dealing magic damage each, for a maximum of magic damage. If the volley hits an enemy champion at least once, this ability's cooldown is reduced by seconds.

## W - Rebuttal

Coverage: partial

Description signature: 620637a9a285bb189933413f9c192d0eedadff6b06d7ba413a19b5577bd34463

- championDetail: ee8ff228824d01f4096baeebcd88161a90f5f221f08a51568f9941e201a5ca23
- championBin: ef5db66d03fc104ec1fd12a35eb8d93af50175f1bee57658e67a80f50f1efd90

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Rebuttal Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Rebuttal Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Mel unleashes a refraction nova that destroys enemy projectiles it collides with, retaliating for magic damage. Subsequent retaliations against the same enemy deal magic damage instead. The nova also grants Shield and Move Speed for seconds to Mel and her allies.

## E - Solar Snare

Coverage: partial

Description signature: eed7c91db0b8b72b227aac9ecfb55473b6d0db620d078434735e38c64b0b0434

- championDetail: ee8ff228824d01f4096baeebcd88161a90f5f221f08a51568f9941e201a5ca23
- championBin: ef5db66d03fc104ec1fd12a35eb8d93af50175f1bee57658e67a80f50f1efd90

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Solar Snare Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Solar Snare Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Mel fires a radiating orb, Rooting enemies at its center for to seconds (based on distance travelled) and dealing magic damage. The orb builds up a hostile area around it that Slows enemies by % and deals magic damage per second.

## R - Golden Eclipse

Coverage: partial

Description signature: 43d8f4e33cfa1bdaf1895f861e9e85694f03938a039504fa1a8f11560101057f

- championDetail: ee8ff228824d01f4096baeebcd88161a90f5f221f08a51568f9941e201a5ca23
- championBin: ef5db66d03fc104ec1fd12a35eb8d93af50175f1bee57658e67a80f50f1efd90

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Golden Eclipse Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Golden Eclipse Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Passive: Overwhelm damage is increased to magic damage plus magic damage per stack. Active: Mel unleashes her power on all enemies affected by Overwhelm, dealing magic damage plus magic damage per Overwhelm stack. Can only be cast when an enemy champion is affected by Overwhelm.
