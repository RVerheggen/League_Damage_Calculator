# Akali combat review

Patch: 16.24

## P - Assassin's Mark

Coverage: unsupported

Description signature: 28acd9a48d33d2cf64d6e801cd74d3b92c7d4abdc492befda9319ddffca61c99

- championDetail: 164e7a98029f64078336461d03f579fbdde8fc882b8d2611e60962b9705aecfd
- championBin: b403405c23b417a94ef4556d7f9c6e35b3b4eb9955025671c611558f39701ef4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Assassin's Mark Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Dealing spell damage to a champion creates a ring of energy around them. Exiting that ring empowers Akali's next Attack with bonus range and damage.

## Q - Five Point Strike

Coverage: partial

Description signature: dfa034d04a4a96e453603927a5fd6c8c7a9375ba4b8ecdc4481b0c07afc84ea2

- championDetail: 164e7a98029f64078336461d03f579fbdde8fc882b8d2611e60962b9705aecfd
- championBin: b403405c23b417a94ef4556d7f9c6e35b3b4eb9955025671c611558f39701ef4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Five Point Strike Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Five Point Strike Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Akali slings kunai in an arc, dealing magic damage and Slowing enemies at the tip by % for seconds.

## W - Twilight Shroud

Coverage: out-of-scope

Description signature: 322c53e1dbb329de6a902ed503fdb59d1c513b90ad3b9025f973d7c50bd1d867

- championDetail: 164e7a98029f64078336461d03f579fbdde8fc882b8d2611e60962b9705aecfd
- championBin: b403405c23b417a94ef4556d7f9c6e35b3b4eb9955025671c611558f39701ef4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Twilight Shroud

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Akali drops a smoke bomb, unleashing a spreading cover of smoke lasting seconds and granting herself % Move Speed decaying over seconds. Akali increases her max Energy by while the shroud is active. While inside the smoke, Akali is Invisible.

## E - Shuriken Flip

Coverage: modeled

Description signature: b3f945263f593b04b992829250a84d1dd04d0ff19c6f8591e7eed41141c2ae13

- championDetail: 164e7a98029f64078336461d03f579fbdde8fc882b8d2611e60962b9705aecfd
- championBin: b403405c23b417a94ef4556d7f9c6e35b3b4eb9955025671c611558f39701ef4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Shuriken Flip Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Perfect Execution

Coverage: partial

Description signature: fc46ee8458b10fa7540643c7f66045d1d191045caf1e377ed3053c44c7b3d1d2

- championDetail: 164e7a98029f64078336461d03f579fbdde8fc882b8d2611e60962b9705aecfd
- championBin: b403405c23b417a94ef4556d7f9c6e35b3b4eb9955025671c611558f39701ef4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the kill threshold or kill bonus.

### Perfect Execution Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Perfect Execution Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:84:R:review-required
- Reason: Not included yet: Also open: the kill threshold or kill bonus.

Also open: the kill threshold or kill bonus.
