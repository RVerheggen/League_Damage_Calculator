# Morgana combat review

Patch: 16.24

## P - Soul Siphon

Coverage: out-of-scope

Description signature: 04a1cafc1df43e9678afae1c24da3edee5d89bf8bf81c72247630a489edb3c6e

- championDetail: 02fc532347817355c7052ee658f0437e6b24d780af93fcfd7272630eaf7e2b11
- championBin: bce24c1500a45f69b9ea823d50af74a686c8614c740a5bb8bb7d8469ce79917b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Soul Siphon

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only restores health or mana.

## Q - Dark Binding

Coverage: partial

Description signature: 8721e113c883f21fdcf505627202a556f5d2d7e63637b2c68f57b67b8451ec57

- championDetail: 02fc532347817355c7052ee658f0437e6b24d780af93fcfd7272630eaf7e2b11
- championBin: bce24c1500a45f69b9ea823d50af74a686c8614c740a5bb8bb7d8469ce79917b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Dark Binding Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Dark Binding Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Morgana hurls a blast of starfire that Roots the first enemy hit for seconds and deals magic damage.

## W - Tormented Shadow

Coverage: partial

Description signature: f7faba7ecbc4c6e86f84f6069698c36930b8393949c7977d10292908fc121aa7

- championDetail: 02fc532347817355c7052ee658f0437e6b24d780af93fcfd7272630eaf7e2b11
- championBin: bce24c1500a45f69b9ea823d50af74a686c8614c740a5bb8bb7d8469ce79917b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: cooldown changes.

### Tormented Shadow Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Tormented Shadow Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:25:W:review-required
- Reason: Not included yet: Also open: cooldown changes.

Also open: cooldown changes.

## E - Black Shield

Coverage: modeled

Description signature: 1fabe84016aa06ca088a59cf37038a6aeb7945be0e85b71e8412598125967a7c

- championDetail: 02fc532347817355c7052ee658f0437e6b24d780af93fcfd7272630eaf7e2b11
- championBin: bce24c1500a45f69b9ea823d50af74a686c8614c740a5bb8bb7d8469ce79917b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Black Shield" on the champion. All values come from the patch data.

### Black Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Black Shield" on the champion. All values come from the patch data.

100 / 155 / 210 / 265 / 320 + 70% AP

## R - Soul Shackles

Coverage: partial

Description signature: f292d5681663a8c7181c9942f804b552d1ee085471e01c7cdae68a9642b7b0fa

- championDetail: 02fc532347817355c7052ee658f0437e6b24d780af93fcfd7272630eaf7e2b11
- championBin: bce24c1500a45f69b9ea823d50af74a686c8614c740a5bb8bb7d8469ce79917b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Soul Shackles Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Soul Shackles Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Morgana chains herself to nearby enemy Champions, dealing magic damage and Slowing them by %. After seconds, enemies unable to break the chains take an additional magic damage and are Stunned for seconds. While casting this Ability, Morgana gains % Move Speed.
