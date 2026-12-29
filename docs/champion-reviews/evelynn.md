# Evelynn combat review

Patch: 16.24

## P - Demon Shade

Coverage: out-of-scope

Description signature: 0ce4b0d9d5d34f4f85ebe3da2d54323fa2f1533cd0e1a8931cac2826a8eec020

- championDetail: 4cf3b517a627d3b9ef8ce4206c568870e32b3693212f8a4d696d137f3e4ad71e
- championBin: 49b262f3dae145bbd00ce785e1e8cdafeb3fa3cee8f655750ae1dc2cff2aefb3

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Demon Shade

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

When out of combat, Evelynn enters Demon Shade. Demon Shade heals Evelynn when she is low on health and grants Camouflage after level 6.

## Q - Hate Spike

Coverage: partial

Description signature: bc45b98eefda4fc69b38b846b8e151f0fbc0eca6dd399431b3b60d51f16e446c

- championDetail: 4cf3b517a627d3b9ef8ce4206c568870e32b3693212f8a4d696d137f3e4ad71e
- championBin: 49b262f3dae145bbd00ce785e1e8cdafeb3fa3cee8f655750ae1dc2cff2aefb3

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the exact moment of the empowered attack.

### Hate Spike Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Hate Spike Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:28:Q:review-required
- Reason: Not included yet: Also open: the exact moment of the empowered attack.

Also open: the exact moment of the empowered attack.

## W - Allure

Coverage: partial

Description signature: 6369434463aa3fbb39670d6c134f01586b8cfa3f9eba4097da14d207c752794e

- championDetail: 4cf3b517a627d3b9ef8ce4206c568870e32b3693212f8a4d696d137f3e4ad71e
- championBin: 49b262f3dae145bbd00ce785e1e8cdafeb3fa3cee8f655750ae1dc2cff2aefb3

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

### Allure Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Allure Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: stacking-proc
- Reason: The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

Evelynn marks a champion or monster for 5 seconds. If Evelynn hits the target with an Attack or Ability, she will expunge the mark, refund its cost, and Slow the target by % for seconds. If the mark lasts at least 2.5 seconds, expunging it has extra effects:Against champions: Charms them for second(s) and removes % Magic Resist for seconds.Against monsters: Charms them for seconds and deals magic damage.

## E - Whiplash

Coverage: partial

Description signature: 17130299e05067bf0b29ea19605c3eb3a65345e87421d4c6006fece6d64c759b

- championDetail: 4cf3b517a627d3b9ef8ce4206c568870e32b3693212f8a4d696d137f3e4ad71e
- championBin: 49b262f3dae145bbd00ce785e1e8cdafeb3fa3cee8f655750ae1dc2cff2aefb3

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: cooldown changes.

### Whiplash Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Whiplash Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:28:E:review-required
- Reason: Not included yet: Also open: cooldown changes.

Also open: cooldown changes.

## R - Last Caress

Coverage: partial

Description signature: 7536d4c66a2d907f11330060c3f8b73f2c2dfce5b5d5a8d9b9a734c2b7fb3cc0

- championDetail: 4cf3b517a627d3b9ef8ce4206c568870e32b3693212f8a4d696d137f3e4ad71e
- championBin: 49b262f3dae145bbd00ce785e1e8cdafeb3fa3cee8f655750ae1dc2cff2aefb3

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: cooldown changes.

### Last Caress Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Last Caress Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:28:R:review-required
- Reason: Not included yet: Also open: cooldown changes.

Also open: cooldown changes.
