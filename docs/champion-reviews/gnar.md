# Gnar combat review

Patch: 16.24

## P - Rage Gene

Coverage: modeled

Description signature: 6869ae789279b74a0238c0c7662bd7dee7e6a591c7de2476345074a3006dec46

- championDetail: b954f8d2730336dca279bdd029663aece070327d08b9cd6025c30d2580b81a19
- championBin: 40d914d9e6f6cb5152ad6c1f6520dbde1dee95d72be33928c634289540723202

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Mega Gnar" on the champion. All values come from the patch data. Set "Mega Gnar" on the champion. All values come from the patch data. Set "Mega Gnar" on the champion. All values come from the patch data. Set "Mega Gnar" on the champion. All values come from the patch data. All values come from the patch data.

### Rage Gene Max health

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Mega Gnar" on the champion. All values come from the patch data.

100 to 831 by level

### Rage Gene Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Mega Gnar" on the champion. All values come from the patch data.

3.5 to 54.5 by level

### Rage Gene Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Mega Gnar" on the champion. All values come from the patch data.

3.5 to 63 by level

### Rage Gene Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Mega Gnar" on the champion. All values come from the patch data.

6 to 48.5 by level

### Rage Gene Mini Attack Speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

bonus attack speed in small form

## Q - Boomerang Throw / Boulder Toss

Coverage: partial

Description signature: 002e3d95ac0f2c59ec786a705786406f2bdbc2df422ea99155a7ecefeae0f61f

- championDetail: b954f8d2730336dca279bdd029663aece070327d08b9cd6025c30d2580b81a19
- championBin: 40d914d9e6f6cb5152ad6c1f6520dbde1dee95d72be33928c634289540723202

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: cooldown changes.

### Boomerang Throw / Boulder Toss Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Boomerang Throw / Boulder Toss Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:150:Q:review-required
- Reason: Not included yet: Also open: cooldown changes.

Also open: cooldown changes.

## W - Hyper / Wallop

Coverage: unsupported

Description signature: 124c0f03004916c43a895cf6c10ffbdabd9ad2e83363060bff5899b528c03301

- championDetail: b954f8d2730336dca279bdd029663aece070327d08b9cd6025c30d2580b81a19
- championBin: 40d914d9e6f6cb5152ad6c1f6520dbde1dee95d72be33928c634289540723202

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Attacks and abilities share a per-target third-hit threshold. The source is assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

### Hyper / Wallop Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: stacking-proc
- Reason: Attacks and abilities share a per-target third-hit threshold. The source is assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

Mini Gnar Passive: Every third Attack or Ability on the same enemy deals an additional plus % max Health magic damage and grants % Move Speed decaying over seconds.

## E - Hop / Crunch

Coverage: partial

Description signature: 2596513a5bfc011a02e4459090e08087fb2e68ed1c83d5792c48d163257ad12a

- championDetail: b954f8d2730336dca279bdd029663aece070327d08b9cd6025c30d2580b81a19
- championBin: 40d914d9e6f6cb5152ad6c1f6520dbde1dee95d72be33928c634289540723202

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: attack speed or attack damage gained.

### Hop / Crunch Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Hop / Crunch Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:150:E:review-required
- Reason: Not included yet: Also open: attack speed or attack damage gained.

Also open: attack speed or attack damage gained.

## R - GNAR!

Coverage: partial

Description signature: 96b492232f801c3ba0c98f60326c116f518eec9684fa70e50506956e4516bbf6

- championDetail: b954f8d2730336dca279bdd029663aece070327d08b9cd6025c30d2580b81a19
- championBin: 40d914d9e6f6cb5152ad6c1f6520dbde1dee95d72be33928c634289540723202

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: its passive part.

### GNAR! Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### GNAR! Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:150:R:review-required
- Reason: Not included yet: Also open: its passive part.

Also open: its passive part.
