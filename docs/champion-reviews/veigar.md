# Veigar combat review

Patch: 16.24

## P - Phenomenal Evil Power

Coverage: unsupported

Description signature: 8d6212f5533bf6e032ebbc2106a4b6e0f0f2632061bee73fd15ee60cc036ebb6

- championDetail: d94b1b903858da029e7d0cb0fc7368f73ec5b75d79efd00c53623f68a706ae96
- championBin: a175123c0daf2f165f0f75bdc5586ccc93c4a8f9a202fa78071806feaa554d99

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

### Phenomenal Evil Power Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-stat-modifier
- Reason: The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

Veigar is the greatest Evil to ever strike at the hearts of Runeterra - and he's only getting bigger! Striking an enemy Champion with a spell or scoring a takedown grants Veigar permanently increased Ability Power.

## Q - Baleful Strike

Coverage: partial

Description signature: 2715cbef804314c4b068931ecebb8abbe84f699d8df57a64e7cc7efb99e3cddf

- championDetail: d94b1b903858da029e7d0cb0fc7368f73ec5b75d79efd00c53623f68a706ae96
- championBin: a175123c0daf2f165f0f75bdc5586ccc93c4a8f9a202fa78071806feaa554d99

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Baleful Strike Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Baleful Strike Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Veigar unleashes a bolt of dark energy, dealing magic damage to the first two enemies hit. If Veigar kills an enemy with this Ability, he gains stack of Phenomenal Evil. Large minions and large monsters grant stacks instead.

## W - Dark Matter

Coverage: partial

Description signature: 8164a896875f418c26d93e11c313017896b5bc72caca4f3745a7d8bdc16a385f

- championDetail: d94b1b903858da029e7d0cb0fc7368f73ec5b75d79efd00c53623f68a706ae96
- championBin: a175123c0daf2f165f0f75bdc5586ccc93c4a8f9a202fa78071806feaa554d99

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

### Dark Matter Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Dark Matter Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: cooldown-modifier
- Reason: The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

Veigar summons dark matter from the sky, dealing magic damage. Every stacks of Phenomenal Evil reduce this Ability's Cooldown by %.

## E - Event Horizon

Coverage: out-of-scope

Description signature: 1b7f4bad39b110b6013af32ed931b95023afe0d0af288cc9fce871379fc920b5

- championDetail: d94b1b903858da029e7d0cb0fc7368f73ec5b75d79efd00c53623f68a706ae96
- championBin: a175123c0daf2f165f0f75bdc5586ccc93c4a8f9a202fa78071806feaa554d99

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Event Horizon

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Veigar twists the edges of space, creating a cage that Stuns enemies that pass through for seconds. The cage lasts for 3 seconds.

## R - Primordial Burst

Coverage: partial

Description signature: f9d8c464aace5c3776eeb834a58384749e60f064719bf8c9d043225b99a6b4ca

- championDetail: d94b1b903858da029e7d0cb0fc7368f73ec5b75d79efd00c53623f68a706ae96
- championBin: a175123c0daf2f165f0f75bdc5586ccc93c4a8f9a202fa78071806feaa554d99

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Primordial Burst Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Primordial Burst Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Veigar blasts an enemy champion with primal magic to deal between and magic damage, increasing with the target's missing Health. Damage is maximized against enemies below 33% Health.
