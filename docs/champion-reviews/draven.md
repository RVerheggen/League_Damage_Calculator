# Draven combat review

Patch: 16.24

## P - League of Draven

Coverage: out-of-scope

Description signature: 3b2dfdb33da42c4063713160798a6848f80ded092ebc6deac823a917d54282d0

- championDetail: caab9f49308ecef1fa9a5541e417946629fba120ac234716df5461c4b8c7cd22
- championBin: 91d657514ecb0570f85f0e732366eb449bfe80b7e027a36a1a5ece3fc3ef6b01

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### League of Draven

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only gives gold, experience or vision.

## Q - Spinning Axe

Coverage: modeled

Description signature: 7d2b02341ac4641cd373b47c526e98ffa164cda4d8ff2ce0ba753e1c435d05b0

- championDetail: caab9f49308ecef1fa9a5541e417946629fba120ac234716df5461c4b8c7cd22
- championBin: 91d657514ecb0570f85f0e732366eb449bfe80b7e027a36a1a5ece3fc3ef6b01

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Catches the axe" on a combo step. All values come from the patch data.

### Spinning Axe

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: Set "Catches the axe" on a combo step. All values come from the patch data.

40 / 45 / 50 / 55 / 60 + 75 / 85 / 95 / 105 / 115% bonus AD

## W - Blood Rush

Coverage: modeled

Description signature: f890519e262ea4e52517c3b352b19ec302c09eb9aec0f62b3b2814f798533e7c

- championDetail: caab9f49308ecef1fa9a5541e417946629fba120ac234716df5461c4b8c7cd22
- championBin: 91d657514ecb0570f85f0e732366eb449bfe80b7e027a36a1a5ece3fc3ef6b01

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Blood Rush Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

20 / 25 / 30 / 35 / 40%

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

Every hit of this ability can be chosen. Not included yet: Also open: the kill threshold or kill bonus, damage reduced or avoided by the caster.

### Whirling Death Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Whirling Death Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:119:R:review-required
- Reason: Not included yet: Also open: the kill threshold or kill bonus, damage reduced or avoided by the caster.

Also open: the kill threshold or kill bonus, damage reduced or avoided by the caster.
