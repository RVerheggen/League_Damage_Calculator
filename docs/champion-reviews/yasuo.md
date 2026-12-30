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

max(0, 100 per 100% total critical chance - 50)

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

Every hit of this ability can be chosen. Not included yet: The cooldown gets shorter with attack speed. That is not included.

### Steel Tempest Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Steel Tempest Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:157:Q:review-required
- Reason: Not included yet: The cooldown gets shorter with attack speed. That is not included.

The cooldown gets shorter with attack speed. That is not included.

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

Coverage: modeled

Description signature: 3620abe77b81eacb7cb3d7017b52faa032bec5879e1a7f8358b8eb273ae31483

- championDetail: dda8815596e303332a230d3f2779b030c7704ef89cd3e9c4574895e9f68878de
- championBin: 0b852260ab720fe4e8cc743fd7abbecb201bd556590dba4a4c81bd9f0315ac88

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Sweeping Blade Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Sweeping Blade Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

10 / 9 / 8 / 7 / 6 seconds

## R - Last Breath

Coverage: partial

Description signature: 69438a2438bed72583d5a13e75afcebfe24e56c7abf515d9ef8810c46fe60e33

- championDetail: dda8815596e303332a230d3f2779b030c7704ef89cd3e9c4574895e9f68878de
- championBin: 0b852260ab720fe4e8cc743fd7abbecb201bd556590dba4a4c81bd9f0315ac88

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Critical strikes that ignore part of the target's bonus armor afterwards are not included.

### Last Breath Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Last Breath Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:157:R:review-required
- Reason: Not included yet: Critical strikes that ignore part of the target's bonus armor afterwards are not included.

Critical strikes that ignore part of the target's bonus armor afterwards are not included.
