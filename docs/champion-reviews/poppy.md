# Poppy combat review

Patch: 16.24

## P - Iron Ambassador

Coverage: modeled

Description signature: 2d0c452671e0f6c4de9df24964ca340896cfafc62f0c0a0cf2b824dc96e2631a

- championDetail: 25a4afbaa14bc61a961b660dbb51fc84025b96013cb9d38cea462d4d3f4cb994
- championBin: 4702b9b98904a8eda78de6c2e1070360612b9d771a40bcdf6c61a2dff8c7569b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Picked up the buckler" on the champion. All values come from the patch data.

### Iron Ambassador - Buckler

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

20 to 180 by level

### Iron Ambassador Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Picked up the buckler" on the champion. All values come from the patch data.

(0.11 to 0.2 by level) x 100% total health

## Q - Hammer Shock

Coverage: modeled

Description signature: ec31632d34ce2311d6286f3f2deb0d9e9ed26e89513a03d4ee1194b18a1e1894

- championDetail: 25a4afbaa14bc61a961b660dbb51fc84025b96013cb9d38cea462d4d3f4cb994
- championBin: 4702b9b98904a8eda78de6c2e1070360612b9d771a40bcdf6c61a2dff8c7569b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Hammer Shock is a direct damage formula built from the patch data. Each impact adds a share of the target's maximum health. The initial smash and the delayed eruption are separate hits.

### Hammer Shock

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Compiled as one structured formula for the generic direct-damage evaluator.

Each impact adds a share of the target's maximum health. The initial smash and the delayed eruption are separate hits.

## W - Steadfast Presence

Coverage: modeled

Description signature: 35a76b1151e4c7dae5d88506c1c91ad204715c127c799b9973fed416cae2031e

- championDetail: 25a4afbaa14bc61a961b660dbb51fc84025b96013cb9d38cea462d4d3f4cb994
- championBin: 4702b9b98904a8eda78de6c2e1070360612b9d771a40bcdf6c61a2dff8c7569b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Steadfast Presence Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Steadfast Presence Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

16% total armor

### Steadfast Presence - Low Health Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

16% total armor

### Steadfast Presence Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

16% total magic resist

### Steadfast Presence - Low Health Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

16% total magic resist

## E - Heroic Charge

Coverage: modeled

Description signature: 01df1655c4f64e3409138d0d98b7157cdd42d34d39adc582ad393863d3660d43

- championDetail: 25a4afbaa14bc61a961b660dbb51fc84025b96013cb9d38cea462d4d3f4cb994
- championBin: 4702b9b98904a8eda78de6c2e1070360612b9d771a40bcdf6c61a2dff8c7569b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Heroic Charge is a direct damage formula built from the patch data. Terrain collision repeats the tackle damage.

### Heroic Charge

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Compiled as one structured formula for the generic direct-damage evaluator.

Terrain collision repeats the tackle damage.

## R - Keeper's Verdict

Coverage: modeled

Description signature: 8eb9c59d7d102f82f13457aa28831c9e2fd0b4da0c2db59d81b8bd4a711227f3

- championDetail: 25a4afbaa14bc61a961b660dbb51fc84025b96013cb9d38cea462d4d3f4cb994
- championBin: 4702b9b98904a8eda78de6c2e1070360612b9d771a40bcdf6c61a2dff8c7569b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Keeper's Verdict is a direct damage formula built from the patch data. Charge percentage scales the damage between the snap cast and a full charge.

### Keeper's Verdict

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Compiled as one structured formula for the generic direct-damage evaluator.

Charge percentage scales the damage between the snap cast and a full charge.
