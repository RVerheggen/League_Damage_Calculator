# Janna combat review

Patch: 16.24

## P - Tailwind

Coverage: modeled

Description signature: fa5ba94d14d433e0584becc7b1b9b8a814e46a1a9eb31df59dec773150e8ae6d

- championDetail: 34ae348aede7ec30c057cabc1ba95188b77172b76e172bb74920168e0077bcb3
- championBin: 9d2b40589b7996046297c52100800a30bc5de094676a9d7b8bbd66d777781870

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Tailwind

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

30% bonus move speed

## Q - Howling Gale

Coverage: modeled

Description signature: a05ee3aa50930cc11e1a3861c2f196a2f1322afacc3e6b74d37f42174b73c8ee

- championDetail: 34ae348aede7ec30c057cabc1ba95188b77172b76e172bb74920168e0077bcb3
- championBin: 9d2b40589b7996046297c52100800a30bc5de094676a9d7b8bbd66d777781870

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Howling Gale Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Zephyr

Coverage: modeled

Description signature: 783c6091f8caed899219e95a6ac0ff778ddd372279086f6a55272ed25be5e06a

- championDetail: 34ae348aede7ec30c057cabc1ba95188b77172b76e172bb74920168e0077bcb3
- championBin: 9d2b40589b7996046297c52100800a30bc5de094676a9d7b8bbd66d777781870

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Enter the bonus move speed on the champion. The rest of the passive only changes move speed.

### Zephyr Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Zephyr

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Enter the bonus move speed on the champion. The rest of the passive only changes move speed.

Enter the bonus move speed on the champion. The rest of the passive only changes move speed.

## E - Eye Of The Storm

Coverage: modeled

Description signature: 2ce60cf04623d781094959312d86f337ad2699eecac72abc281c546922ce1018

- championDetail: 34ae348aede7ec30c057cabc1ba95188b77172b76e172bb74920168e0077bcb3
- championBin: 9d2b40589b7996046297c52100800a30bc5de094676a9d7b8bbd66d777781870

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Eye Of The Storm" on the champion. All values come from the patch data.

### Eye Of The Storm Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

10 / 15 / 20 / 25 / 30 + 10% AP

### Eye Of The Storm Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Eye Of The Storm" on the champion. All values come from the patch data.

80 / 120 / 160 / 200 / 240 + 55% AP

## R - Monsoon

Coverage: out-of-scope

Description signature: 252a1e879a6e3d0dc598e08c1854abeb679b893648692a3f445f78bf4a76dc58

- championDetail: 34ae348aede7ec30c057cabc1ba95188b77172b76e172bb74920168e0077bcb3
- championBin: 9d2b40589b7996046297c52100800a30bc5de094676a9d7b8bbd66d777781870

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Monsoon

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Janna summons a magical monsoon, Knocking Back nearby enemies then healing nearby allies for Health over seconds. Moving or using an Ability ends the monsoon early.
