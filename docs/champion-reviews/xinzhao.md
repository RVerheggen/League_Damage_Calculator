# Xin Zhao combat review

Patch: 16.24

## P - Determination

Coverage: unsupported

Description signature: 49e012b89760ae73217c20eb9e18753b42a106a1f4e536fa8c78317afb8bc197

- championDetail: 3afff4618c9bf5381ad4774d91f720e09086136a89d2d8b6b4bcd0306151b2f4
- championBin: 77ade07d29cc3aa5bbe9dbb500bac16bbba88f70c290a155feeefcb0c2f3cd22

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Basic attacks advance a third-attack damage and healing cycle. The source is assigned to the attack-cycle family, but a complete reviewed binding has not been compiled yet.

### Determination Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: attack-cycle
- Reason: Basic attacks advance a third-attack damage and healing cycle. The source is assigned to the attack-cycle family, but a complete reviewed binding has not been compiled yet.

Every third attack deals bonus damage and heals Xin Zhao.

## Q - Three Talon Strike

Coverage: unsupported

Description signature: 9b2cfd13b8cdc6d5e652eb8e25331236b8d0cc6600d607c81c0490f1f4c129ae

- championDetail: 3afff4618c9bf5381ad4774d91f720e09086136a89d2d8b6b4bcd0306151b2f4
- championBin: 77ade07d29cc3aa5bbe9dbb500bac16bbba88f70c290a155feeefcb0c2f3cd22

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Three attacks add damage and cooldown reduction, with a separate third-hit result. The source is assigned to the limited-attack-state family, but a complete reviewed binding has not been compiled yet.

### Three Talon Strike Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: limited-attack-state
- Reason: Three attacks add damage and cooldown reduction, with a separate third-hit result. The source is assigned to the limited-attack-state family, but a complete reviewed binding has not been compiled yet.

Xin Zhao's next 3 Attacks deal an additional physical damage and reduces his other Ability's Cooldowns by 1 second. The third Attack also Knocks Up for seconds.

## W - Wind Becomes Lightning

Coverage: modeled

Description signature: 3faeccf4d8d0492f01b3438b3bba18afea232ec8c1cbc0718a9a19f11d6463e3

- championDetail: 3afff4618c9bf5381ad4774d91f720e09086136a89d2d8b6b4bcd0306151b2f4
- championBin: 77ade07d29cc3aa5bbe9dbb500bac16bbba88f70c290a155feeefcb0c2f3cd22

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Wind Becomes Lightning Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Audacious Charge

Coverage: partial

Description signature: d0ca3407aa8ddbd24387ec348b8b72be68ce0388c7e85a3580616f2ee3a3a4d2

- championDetail: 3afff4618c9bf5381ad4774d91f720e09086136a89d2d8b6b4bcd0306151b2f4
- championBin: 77ade07d29cc3aa5bbe9dbb500bac16bbba88f70c290a155feeefcb0c2f3cd22

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

### Audacious Charge Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Audacious Charge Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-stat-modifier
- Reason: The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

Xin Zhao charges an enemy, dealing magic damage to nearby enemies and Slowing them by % for seconds. Xin Zhao grants himself % (%i:scaleAS%%i:scaleAP%) Attack Speed for seconds. This Ability's range is increased on enemies that are Challenged.

## R - Crescent Guard

Coverage: partial

Description signature: b736aa02acc1d2f30f7e173598eee2e979ecb33f7e3c96517117a4ac83e65b80

- championDetail: 3afff4618c9bf5381ad4774d91f720e09086136a89d2d8b6b4bcd0306151b2f4
- championBin: 77ade07d29cc3aa5bbe9dbb500bac16bbba88f70c290a155feeefcb0c2f3cd22

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: its passive part.

### Crescent Guard Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Crescent Guard Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:5:R:review-required
- Reason: Not included yet: Also open: its passive part.

Also open: its passive part.
