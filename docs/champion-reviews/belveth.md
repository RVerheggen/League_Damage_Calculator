# Bel'Veth combat review

Patch: 16.24

## P - Death in Lavender 

Coverage: unsupported

Description signature: 29ea239bd179a198944dba25cd9bf1e80fcda8f4d33e70734132524cb673d862

- championDetail: 7ebf3bfbac8e9f850d0b48f34b44a629a524bc219a294605e3fe3a8be8c887e6
- championBin: 6fd0c238e727f9cc8435c599f4b8d567f969379d00fc508eabfb6e2b10fb8490

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

### Death in Lavender  Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-stat-modifier
- Reason: The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

Bel'Veth gains permanent attack speed stacks after taking down large minions and monsters and champions. She also gains temporary bonus attack speed after using an ability.

## Q - Void Surge

Coverage: partial

Description signature: 0552469c361dbaa08e2baf6c64fa93142a5fec720460a60855e3a2c3e358fb4d

- championDetail: 7ebf3bfbac8e9f850d0b48f34b44a629a524bc219a294605e3fe3a8be8c887e6
- championBin: 6fd0c238e727f9cc8435c599f4b8d567f969379d00fc508eabfb6e2b10fb8490

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

### Void Surge Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Void Surge Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-stat-modifier
- Reason: The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

Bel'Veth dashes, dealing physical damage to enemies she passes through. Each direction has an unique Cooldown of seconds that scales down based on her Attack Speed.

## W - Above and Below

Coverage: partial

Description signature: 5345d8fd1df311425907bbccec11e1ca5f250dfbd49e14a2f4b6a92355041af9

- championDetail: 7ebf3bfbac8e9f850d0b48f34b44a629a524bc219a294605e3fe3a8be8c887e6
- championBin: 6fd0c238e727f9cc8435c599f4b8d567f969379d00fc508eabfb6e2b10fb8490

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

### Above and Below Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Above and Below Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: cooldown-modifier
- Reason: The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

Bel'Veth slams her tail, dealing magic damage, Knocking Up foes for seconds, and Slowing them by % for seconds. If a champion is hit, this refreshes the Cooldown of Void Surge in that direction.

## E - Royal Maelstrom

Coverage: partial

Description signature: b8d6429a16e252fbfa3ed51f96e6776297d7a2862fb11cbefc494c8876d66431

- championDetail: 7ebf3bfbac8e9f850d0b48f34b44a629a524bc219a294605e3fe3a8be8c887e6
- championBin: 6fd0c238e727f9cc8435c599f4b8d567f969379d00fc508eabfb6e2b10fb8490

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: attack speed or attack damage gained, on-hit effects at reduced strength.

### Royal Maelstrom Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Royal Maelstrom Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:200:E:review-required
- Reason: Not included yet: Also open: attack speed or attack damage gained, on-hit effects at reduced strength.

Also open: attack speed or attack damage gained, on-hit effects at reduced strength.

## R - Endless Banquet

Coverage: partial

Description signature: 641c51b04eb5a908d6cbd9bc83681f9484a13c16b98a92e1302766d2f4188ffe

- championDetail: 7ebf3bfbac8e9f850d0b48f34b44a629a524bc219a294605e3fe3a8be8c887e6
- championBin: 6fd0c238e727f9cc8435c599f4b8d567f969379d00fc508eabfb6e2b10fb8490

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: The true damage on every attack is not included. Also open: its passive part, attack speed or attack damage gained.

### Endless Banquet Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Endless Banquet Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:200:R:review-required
- Reason: Not included yet: The true damage on every attack is not included. Also open: its passive part, attack speed or attack damage gained.

The true damage on every attack is not included. Also open: its passive part, attack speed or attack damage gained.
