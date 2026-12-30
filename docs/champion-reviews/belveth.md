# Bel'Veth combat review

Patch: 16.24

## P - Death in Lavender 

Coverage: modeled

Description signature: 29ea239bd179a198944dba25cd9bf1e80fcda8f4d33e70734132524cb673d862

- championDetail: 7ebf3bfbac8e9f850d0b48f34b44a629a524bc219a294605e3fe3a8be8c887e6
- championBin: 6fd0c238e727f9cc8435c599f4b8d567f969379d00fc508eabfb6e2b10fb8490

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data.

### Death in Lavender  Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

(0.1 to 2 by level) x (number of stacks) x 1%

### Death in Lavender  attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: arm-next-hit
- Reason: All values come from the patch data.

20% to 20% by level

## Q - Void Surge

Coverage: partial

Description signature: 0552469c361dbaa08e2baf6c64fa93142a5fec720460a60855e3a2c3e358fb4d

- championDetail: 7ebf3bfbac8e9f850d0b48f34b44a629a524bc219a294605e3fe3a8be8c887e6
- championBin: 6fd0c238e727f9cc8435c599f4b8d567f969379d00fc508eabfb6e2b10fb8490

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: The separate cooldown of each direction and the on-hit effects at reduced strength are not included. It is not certain whether it can critically strike.

### Void Surge Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Void Surge Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:200:Q:review-required
- Reason: Not included yet: The separate cooldown of each direction and the on-hit effects at reduced strength are not included. It is not certain whether it can critically strike.

The separate cooldown of each direction and the on-hit effects at reduced strength are not included. It is not certain whether it can critically strike.

## W - Above and Below

Coverage: partial

Description signature: 5345d8fd1df311425907bbccec11e1ca5f250dfbd49e14a2f4b6a92355041af9

- championDetail: 7ebf3bfbac8e9f850d0b48f34b44a629a524bc219a294605e3fe3a8be8c887e6
- championBin: 6fd0c238e727f9cc8435c599f4b8d567f969379d00fc508eabfb6e2b10fb8490

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: It makes one direction of Void Surge ready again. The separate cooldowns of those directions are not included.

### Above and Below Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Above and Below Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:200:W:review-required
- Reason: Not included yet: It makes one direction of Void Surge ready again. The separate cooldowns of those directions are not included.

It makes one direction of Void Surge ready again. The separate cooldowns of those directions are not included.

## E - Royal Maelstrom

Coverage: modeled

Description signature: b8d6429a16e252fbfa3ed51f96e6776297d7a2862fb11cbefc494c8876d66431

- championDetail: 7ebf3bfbac8e9f850d0b48f34b44a629a524bc219a294605e3fe3a8be8c887e6
- championBin: 6fd0c238e727f9cc8435c599f4b8d567f969379d00fc508eabfb6e2b10fb8490

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Royal Maelstrom" on the champion. All values come from the patch data.

### Royal Maelstrom Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Royal Maelstrom

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Royal Maelstrom" on the champion. All values come from the patch data.

20 / 30 / 40 / 50 / 60% less damage

## R - Endless Banquet

Coverage: modeled

Description signature: 641c51b04eb5a908d6cbd9bc83681f9484a13c16b98a92e1302766d2f4188ffe

- championDetail: 7ebf3bfbac8e9f850d0b48f34b44a629a524bc219a294605e3fe3a8be8c887e6
- championBin: 6fd0c238e727f9cc8435c599f4b8d567f969379d00fc508eabfb6e2b10fb8490

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data. Set "True Form" on the champion. All values come from the patch data.

### Endless Banquet Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Endless Banquet

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

2 / 4 / 6 / 8 / 10 + 3% bonus AD true damage for every earlier hit on the target

### Endless Banquet - True Form Max health

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "True Form" on the champion. All values come from the patch data.

100 / 250 / 400 / 550 / 700 + 150% bonus AD + 150% AP

### Endless Banquet - True Form Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "True Form" on the champion. All values come from the patch data.

6 / 13 / 20 / 27 / 34%

### Endless Banquet - True Form Cast Max health

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

100 / 250 / 400 / 550 / 700 + 150% bonus AD + 150% AP

### Endless Banquet - True Form Cast Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

6 / 13 / 20 / 27 / 34%
