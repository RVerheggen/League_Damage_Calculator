# Kennen combat review

Patch: 16.24

## P - Mark of the Storm

Coverage: out-of-scope

Description signature: 3f7b0b91f7380963c60e4129c19c83a7fd2a7a044d598c7dfb5179a1db587a1b

- championDetail: ec277a625866189b52b2d0e80654f2b479107f992e2bff52f63a6ef7097197e0
- championBin: 8920bb86a75d54e3186a5d6a0290a38af8e2f55e687f814fb2c0aefcf97271e4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Mark of the Storm

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only stuns, slows or moves.

## Q - Thundering Shuriken

Coverage: modeled

Description signature: 20d4a011d44d1c3c141ad87d0e61b9a07e0aca8f12632135f0289cf0cf485c98

- championDetail: ec277a625866189b52b2d0e80654f2b479107f992e2bff52f63a6ef7097197e0
- championBin: 8920bb86a75d54e3186a5d6a0290a38af8e2f55e687f814fb2c0aefcf97271e4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Thundering Shuriken Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Electrical Surge

Coverage: modeled

Description signature: b4309cd71d63c91bfd56fe3385efc0e95b44bd6148c41aead8c370e92fa7232f

- championDetail: ec277a625866189b52b2d0e80654f2b479107f992e2bff52f63a6ef7097197e0
- championBin: 8920bb86a75d54e3186a5d6a0290a38af8e2f55e687f814fb2c0aefcf97271e4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Electrical Surge Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Electrical Surge

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

35 / 45 / 55 / 65 / 75 + 35% AP + 80 / 90 / 100 / 110 / 120% bonus AD to (35 / 45 / 55 / 65 / 75 + 35% AP + 80 / 90 / 100 / 110 / 120% bonus AD) x (1.4 + 40% bonus critical damage) by critical strike

## E - Lightning Rush

Coverage: partial

Description signature: 929ee12fd1dcdafd4653cf8c90b2874035a140761a4a4d508f01d06d657518e0

- championDetail: ec277a625866189b52b2d0e80654f2b479107f992e2bff52f63a6ef7097197e0
- championBin: 8920bb86a75d54e3186a5d6a0290a38af8e2f55e687f814fb2c0aefcf97271e4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Critical strikes that make the attack speed last longer are not included. All values come from the patch data.

### Lightning Rush Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Lightning Rush Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:85:E:review-required
- Reason: Not included yet: Critical strikes that make the attack speed last longer are not included.

Critical strikes that make the attack speed last longer are not included.

### Lightning Rush Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

50 / 65 / 80 / 95 / 110%

## R - Slicing Maelstrom

Coverage: modeled

Description signature: dd3379015bb1ab870d18a5b75144033b4d3fc8616564cb395c9293365ddc4bd6

- championDetail: ec277a625866189b52b2d0e80654f2b479107f992e2bff52f63a6ef7097197e0
- championBin: 8920bb86a75d54e3186a5d6a0290a38af8e2f55e687f814fb2c0aefcf97271e4

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Slicing Maelstrom" on the champion. All values come from the patch data.

### Slicing Maelstrom Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Slicing Maelstrom Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Slicing Maelstrom" on the champion. All values come from the patch data.

25 / 50 / 75 / 100 / 125

### Slicing Maelstrom Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Slicing Maelstrom" on the champion. All values come from the patch data.

25 / 50 / 75 / 100 / 125
