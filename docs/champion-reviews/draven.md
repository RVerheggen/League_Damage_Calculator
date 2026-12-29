# Draven combat review

Patch: 16.24

## P - League of Draven

Coverage: out-of-scope

Description signature: 3b2dfdb33da42c4063713160798a6848f80ded092ebc6deac823a917d54282d0

- championDetail: caab9f49308ecef1fa9a5541e417946629fba120ac234716df5461c4b8c7cd22
- championBin: 91d657514ecb0570f85f0e732366eb449bfe80b7e027a36a1a5ece3fc3ef6b01

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### League of Draven

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Draven gains his fans' Adoration when he catches a Spinning Axe or kills a minion, monster, or tower. Killing enemy champions grants Draven bonus gold based on how much Adoration he has.

## Q - Spinning Axe

Coverage: unsupported

Description signature: 7d2b02341ac4641cd373b47c526e98ffa164cda4d8ff2ce0ba753e1c435d05b0

- championDetail: caab9f49308ecef1fa9a5541e417946629fba120ac234716df5461c4b8c7cd22
- championBin: 91d657514ecb0570f85f0e732366eb449bfe80b7e027a36a1a5ece3fc3ef6b01

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Spinning Axe is mapped to the recurring-attack-state family. A cast can add an axe up to two, each attack consumes one held axe, and a typed catch result must return it after the attack. This recurring weapon state is not compiled yet.

### Spinning Axe Recurrence

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: recurring-attack-state
- Reason: The runtime needs a typed per-attack catch result and post-hit axe return timing before this can compile safely.

Casting Q readies an axe, a successful attack consumes one held axe for bonus physical damage, and catching it readies another. Draven may hold two axes.

Formula bindings: DravenQ.TotalDamage

Value bindings: DravenQ.AxeDuration, DravenQ.MaxAxes

## W - Blood Rush

Coverage: unsupported

Description signature: f890519e262ea4e52517c3b352b19ec302c09eb9aec0f62b3b2814f798533e7c

- championDetail: caab9f49308ecef1fa9a5541e417946629fba120ac234716df5461c4b8c7cd22
- championBin: 91d657514ecb0570f85f0e732366eb449bfe80b7e027a36a1a5ece3fc3ef6b01

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

### Blood Rush Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-stat-modifier
- Reason: The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

Draven becomes Ghosted, gains % Move Speed decaying over seconds and % Attack Speed for seconds. When Draven catches a Spinning Axe, this Ability's Cooldown is refreshed.

## E - Stand Aside

Coverage: partial

Description signature: 822bd543e7c4736ff641ff68028fe11de049332bdc895e836f7604a634831bd8

- championDetail: caab9f49308ecef1fa9a5541e417946629fba120ac234716df5461c4b8c7cd22
- championBin: 91d657514ecb0570f85f0e732366eb449bfe80b7e027a36a1a5ece3fc3ef6b01

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Stand Aside Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Stand Aside Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Draven chucks a sideways axe that deals physical damage, Knocks Back, and Slows by % for seconds.

## R - Whirling Death

Coverage: partial

Description signature: 0c9449c17c4664cc709adf8e8aade5cbd78ba86bf50857d026c36f2dbf9aa3a4

- championDetail: caab9f49308ecef1fa9a5541e417946629fba120ac234716df5461c4b8c7cd22
- championBin: 91d657514ecb0570f85f0e732366eb449bfe80b7e027a36a1a5ece3fc3ef6b01

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Whirling Death Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Whirling Death Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Draven hurls two massive axes that deal physical damage. Upon hitting a champion or Recasting, they reverse direction and return to Draven. The axes deal % less damage for each enemy hit, down to a minimum of %. If Whirling Death would leave an enemy champion with less health than % of Draven's current League of Draven stacks (), he will execute them.
