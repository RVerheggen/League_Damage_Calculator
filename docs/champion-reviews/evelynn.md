# Evelynn combat review

Patch: 16.24

## P - Demon Shade

Coverage: out-of-scope

Description signature: 0ce4b0d9d5d34f4f85ebe3da2d54323fa2f1533cd0e1a8931cac2826a8eec020

- championDetail: 4cf3b517a627d3b9ef8ce4206c568870e32b3693212f8a4d696d137f3e4ad71e
- championBin: 49b262f3dae145bbd00ce785e1e8cdafeb3fa3cee8f655750ae1dc2cff2aefb3

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Demon Shade

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only restores health or mana.

## Q - Hate Spike

Coverage: modeled

Description signature: bc45b98eefda4fc69b38b846b8e151f0fbc0eca6dd399431b3b60d51f16e446c

- championDetail: 4cf3b517a627d3b9ef8ce4206c568870e32b3693212f8a4d696d137f3e4ad71e
- championBin: 49b262f3dae145bbd00ce785e1e8cdafeb3fa3cee8f655750ae1dc2cff2aefb3

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Hate Spike Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Hate Spike Mark

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: mark-and-consume
- Reason: All values come from the patch data.

15 / 25 / 35 / 45 / 55 + 25% AP for each of the next three attacks or abilities

## W - Allure

Coverage: modeled

Description signature: 6369434463aa3fbb39670d6c134f01586b8cfa3f9eba4097da14d207c752794e

- championDetail: 4cf3b517a627d3b9ef8ce4206c568870e32b3693212f8a4d696d137f3e4ad71e
- championBin: 49b262f3dae145bbd00ce785e1e8cdafeb3fa3cee8f655750ae1dc2cff2aefb3

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Breaks a full Allure mark" on a combo step. All values come from the patch data. The damage only counts against monsters.

### Allure

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: mark-and-consume
- Reason: All values come from the patch data.

marks the target

### Allure Magic Resist Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: Set "Breaks a full Allure mark" on a combo step. All values come from the patch data.

35 / 37.5 / 40 / 42.5 / 45%

### Allure

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The damage only counts against monsters.

## E - Whiplash

Coverage: modeled

Description signature: 17130299e05067bf0b29ea19605c3eb3a65345e87421d4c6006fece6d64c759b

- championDetail: 4cf3b517a627d3b9ef8ce4206c568870e32b3693212f8a4d696d137f3e4ad71e
- championBin: 49b262f3dae145bbd00ce785e1e8cdafeb3fa3cee8f655750ae1dc2cff2aefb3

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Turn on "Empowered" for the version from Demon Shade.

### Whiplash Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Whiplash

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Turn on "Empowered" for the version from Demon Shade.

Turn on "Empowered" for the version from Demon Shade.

## R - Last Caress

Coverage: modeled

Description signature: 7536d4c66a2d907f11330060c3f8b73f2c2dfce5b5d5a8d9b9a734c2b7fb3cc0

- championDetail: 4cf3b517a627d3b9ef8ce4206c568870e32b3693212f8a4d696d137f3e4ad71e
- championBin: 49b262f3dae145bbd00ce785e1e8cdafeb3fa3cee8f655750ae1dc2cff2aefb3

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Last Caress Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Last Caress Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

Demon Shade returns and readies Whiplash
