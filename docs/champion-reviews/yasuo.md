# Yasuo combat review

Patch: 16.24

## P - Way of the Wanderer

Coverage: modeled

Description signature: 56975a09745e9759244070304180def60bfcae596448016e8d129ca5e39a2c14

- championDetail: dda8815596e303332a230d3f2779b030c7704ef89cd3e9c4574895e9f68878de
- championBin: 0b852260ab720fe4e8cc743fd7abbecb201bd556590dba4a4c81bd9f0315ac88

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data. All values come from the patch data. Set "Full Flow" on the champion. All values come from the patch data.

### Way of the Wanderer Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

max(0, 10000% total critical chance - 50)

### Way of the Wanderer Critical strike chance

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

100%

### Way of the Wanderer Critical strike damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

-5%

### Way of the Wanderer Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Full Flow" on the champion. All values come from the patch data.

125 to 600 by level

## Q - Steel Tempest

Coverage: partial

Description signature: c06d5e1e72a3757928185f96493306c48ab4f1933d0a0f475fd28eec76fd06c1

- championDetail: dda8815596e303332a230d3f2779b030c7704ef89cd3e9c4574895e9f68878de
- championBin: 0b852260ab720fe4e8cc743fd7abbecb201bd556590dba4a4c81bd9f0315ac88

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Steel Tempest Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Steel Tempest Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Yasuo thrusts, dealing physical damage. If he hits, he gains a stack for seconds. While he has 2 stacks, his next use of this Ability fires a whirlwind from range, dealing the same damage and Knocking Up for second. If used while dashing, this Ability strikes in a circle rather than a stab.

## W - Wind Wall

Coverage: out-of-scope

Description signature: 5d474872bd29c3c711958944781e675e43d9e3ee8b8f5668c04a8bfdb81d85f5

- championDetail: dda8815596e303332a230d3f2779b030c7704ef89cd3e9c4574895e9f68878de
- championBin: 0b852260ab720fe4e8cc743fd7abbecb201bd556590dba4a4c81bd9f0315ac88

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Wind Wall

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Yasuo creates a drifting wall of wind that blocks all enemy projectiles for 4 seconds.

## E - Sweeping Blade

Coverage: partial

Description signature: 3620abe77b81eacb7cb3d7017b52faa032bec5879e1a7f8358b8eb273ae31483

- championDetail: dda8815596e303332a230d3f2779b030c7704ef89cd3e9c4574895e9f68878de
- championBin: 0b852260ab720fe4e8cc743fd7abbecb201bd556590dba4a4c81bd9f0315ac88

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: cooldown changes.

### Sweeping Blade Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Sweeping Blade Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:157:E:review-required
- Reason: Not included yet: Also open: cooldown changes.

Also open: cooldown changes.

## R - Last Breath

Coverage: partial

Description signature: 69438a2438bed72583d5a13e75afcebfe24e56c7abf515d9ef8810c46fe60e33

- championDetail: dda8815596e303332a230d3f2779b030c7704ef89cd3e9c4574895e9f68878de
- championBin: 0b852260ab720fe4e8cc743fd7abbecb201bd556590dba4a4c81bd9f0315ac88

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

### Last Breath Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Last Breath Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: resistance-modifier
- Reason: The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

Yasuo teleports to an Airborne enemy champion, dealing physical damage and holding all nearby Airborne enemies up for an additional second. Yasuo also gains maximum Flow, but loses all Steel Tempest stacks. Afterwards, Yasuo's critical strikes ignore % bonus Armor for seconds.
