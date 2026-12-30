# Azir combat review

Patch: 16.24

## P - Shurima's Legacy

Coverage: out-of-scope

Description signature: 79f396f3befc3c3e9af62b25736f59528d8c44432c01ea62fe3042666d6d3603

- championDetail: 21e8d889b871ca04acb74ddc06fe3a07e0087efdcf3de4095e5c5c3558b62225
- championBin: 67be6e35ee42eecea39702350ec9a0801a4e2d9d1e862aa7619f54a27b0c9584

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Shurima's Legacy

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only replaces a turret.

## Q - Conquering Sands

Coverage: modeled

Description signature: e5d7a7dd1187c25eac98a3596e2d776007d49e59ff77c8eaa80466730b69e757

- championDetail: 21e8d889b871ca04acb74ddc06fe3a07e0087efdcf3de4095e5c5c3558b62225
- championBin: 67be6e35ee42eecea39702350ec9a0801a4e2d9d1e862aa7619f54a27b0c9584

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Conquering Sands Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Arise!

Coverage: partial

Description signature: 4165041f85d6d6b8ef07603c1ac55c91a476776fb487cd27f5b0a08195909853

- championDetail: 21e8d889b871ca04acb74ddc06fe3a07e0087efdcf3de4095e5c5c3558b62225
- championBin: 67be6e35ee42eecea39702350ec9a0801a4e2d9d1e862aa7619f54a27b0c9584

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Sand Soldier attacks" on a combo step. All values come from the patch data. Not included yet: On-hit effects count at full strength here, and more soldiers that hit the same target are not included.

### Arise! replaces the attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: attack-cycle
- Reason: Set "Sand Soldier attacks" on a combo step. All values come from the patch data.

50 / 65 / 80 / 95 / 110 + 0 to 72 by level + 35 / 42.5 / 50 / 57.5 / 65% AP magic

### Arise! Other Effects

- Relevance: both
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:268:W:review-required
- Reason: Not included yet: On-hit effects count at full strength here, and more soldiers that hit the same target are not included.

On-hit effects count at full strength here, and more soldiers that hit the same target are not included.

## E - Shifting Sands

Coverage: modeled

Description signature: 780ee74fb390ba0b0dcdf3fd9e21358afce946605340284878530a47336645bc

- championDetail: 21e8d889b871ca04acb74ddc06fe3a07e0087efdcf3de4095e5c5c3558b62225
- championBin: 67be6e35ee42eecea39702350ec9a0801a4e2d9d1e862aa7619f54a27b0c9584

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Shifting Sands" on the champion. All values come from the patch data.

### Shifting Sands Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Shifting Sands Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Shifting Sands" on the champion. All values come from the patch data.

70 / 110 / 150 / 190 / 230 + 60% AP

## R - Emperor's Divide

Coverage: modeled

Description signature: 9cdab209d1c9e7f75f504311213d4a8704e6ae6b25eb1bd921dcaae2c38969f8

- championDetail: 21e8d889b871ca04acb74ddc06fe3a07e0087efdcf3de4095e5c5c3558b62225
- championBin: 67be6e35ee42eecea39702350ec9a0801a4e2d9d1e862aa7619f54a27b0c9584

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Emperor's Divide Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
