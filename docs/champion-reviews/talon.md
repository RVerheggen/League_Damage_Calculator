# Talon combat review

Patch: 16.24

## P - Blade's End

Coverage: unsupported

Description signature: 7a94baf61bbeffa46a65589abedf61a2c539ab2ad8e3c7022313fbb209f4079d

- championDetail: b483177ba94414bccb744e0d2cf4995bb63b594155604a34eca917680b80fd94
- championBin: a6352500794db5faf889313751353e7083869c4bb5b04d68935cc93b35217373

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

### Blade's End Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: stacking-proc
- Reason: The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

Talon's spells Wound champions and large monsters, stacking up to 3 times. When Talon attacks a champion with 3 stacks of Wound, they bleed for heavy damage over time.

## Q - Noxian Diplomacy

Coverage: partial

Description signature: 926f5ed485b08fdb3c31c8ef8239e66f4ddea467c580547660e19464d162b0d9

- championDetail: b483177ba94414bccb744e0d2cf4995bb63b594155604a34eca917680b80fd94
- championBin: a6352500794db5faf889313751353e7083869c4bb5b04d68935cc93b35217373

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the kill threshold or kill bonus, cooldown changes.

### Noxian Diplomacy Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Noxian Diplomacy Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:91:Q:review-required
- Reason: Not included yet: Also open: the kill threshold or kill bonus, cooldown changes.

Also open: the kill threshold or kill bonus, cooldown changes.

## W - Rake

Coverage: modeled

Description signature: cb94defe4d7f0a585317b2c6e673fa7655f7fe56c260adf16d44d9723b02cbd4

- championDetail: b483177ba94414bccb744e0d2cf4995bb63b594155604a34eca917680b80fd94
- championBin: a6352500794db5faf889313751353e7083869c4bb5b04d68935cc93b35217373

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Rake Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Assassin's Path

Coverage: out-of-scope

Description signature: 495c095bac62813d52e8941f12fe7d43aa7f808eaec0b5d261f4ed4fb6759f15

- championDetail: b483177ba94414bccb744e0d2cf4995bb63b594155604a34eca917680b80fd94
- championBin: a6352500794db5faf889313751353e7083869c4bb5b04d68935cc93b35217373

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Assassin's Path

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Talon vaults over the nearest terrain or structure. Talon cannot dash over the same terrain more than once every seconds.

## R - Shadow Assault

Coverage: modeled

Description signature: cb1da13ef17c60dc7534626d65bc8bf14a0ebd8ae3ee0058950e55149d2d446d

- championDetail: b483177ba94414bccb744e0d2cf4995bb63b594155604a34eca917680b80fd94
- championBin: a6352500794db5faf889313751353e7083869c4bb5b04d68935cc93b35217373

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Shadow Assault Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
