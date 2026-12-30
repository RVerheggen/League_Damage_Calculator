# Kindred combat review

Patch: 16.24

## P - Mark of the Kindred

Coverage: modeled

Description signature: 5e16c8c9579ec6c7a8b0e3248f159e5435200a1f2b82355eb3f46585dfc3ba49

- championDetail: b67865c49a6324b3b4b2213f656928278fc47240d7b0fa21240a4f1f548fe67f
- championBin: 410d05933e9a9493b4948e3e8fa5ed5199fbcad87782cd6162bfbddc8d5c9cdd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Mark of the Kindred - Wolf's Frenzy

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(0.01 per stack) x (number of hits) x 100% target current health

## Q - Dance of Arrows

Coverage: modeled

Description signature: 20b06f4e1a35bf7bdab66cac9d29e1b5a111d7a9e6ef30328fd5b19a4d0815c4

- championDetail: b67865c49a6324b3b4b2213f656928278fc47240d7b0fa21240a4f1f548fe67f
- championBin: 410d05933e9a9493b4948e3e8fa5ed5199fbcad87782cd6162bfbddc8d5c9cdd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Dance of Arrows Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Dance of Arrows Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

35% + 5% per stack

### Dance of Arrows Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

Q has a shorter cooldown inside Wolf's Frenzy

## W - Wolf's Frenzy

Coverage: modeled

Description signature: 7ce8996fa48cfcd76ccafa168b899f33ccbdc4a13812f1765523939c66d95da6

- championDetail: b67865c49a6324b3b4b2213f656928278fc47240d7b0fa21240a4f1f548fe67f
- championBin: 410d05933e9a9493b4948e3e8fa5ed5199fbcad87782cd6162bfbddc8d5c9cdd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. The passive part only restores health.

### Wolf's Frenzy Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Wolf's Frenzy

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The passive part only restores health.

## E - Mounting Dread

Coverage: modeled

Description signature: 1160d2153d5afcdc8fa36d3c36e6ef2e8130f180d1917b1a35a11686f59f3d25

- championDetail: b67865c49a6324b3b4b2213f656928278fc47240d7b0fa21240a4f1f548fe67f
- championBin: 410d05933e9a9493b4948e3e8fa5ed5199fbcad87782cd6162bfbddc8d5c9cdd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Mounting Dread

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: mark-and-consume
- Reason: All values come from the patch data.

the third attack on the target deals flat and missing health damage, raised by Marks

## R - Lamb's Respite

Coverage: out-of-scope

Description signature: 01330435a0059b7e973daf651ed74602dec6f8b4af15d14ca43e01678ee88f72

- championDetail: b67865c49a6324b3b4b2213f656928278fc47240d7b0fa21240a4f1f548fe67f
- championBin: 410d05933e9a9493b4948e3e8fa5ed5199fbcad87782cd6162bfbddc8d5c9cdd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Lamb's Respite

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Kindred blesses the ground for seconds, allowing no unit, ally, enemy, or neutral to die while inside. Upon reaching 10% Health, units can't be damaged or healed while still inside the zone. When the blessing ends, all units inside heal for Health.
