# Xin Zhao combat review

Patch: 16.24

## P - Determination

Coverage: modeled

Description signature: 49e012b89760ae73217c20eb9e18753b42a106a1f4e536fa8c78317afb8bc197

- championDetail: 3afff4618c9bf5381ad4774d91f720e09086136a89d2d8b6b4bcd0306151b2f4
- championBin: 77ade07d29cc3aa5bbe9dbb500bac16bbba88f70c290a155feeefcb0c2f3cd22

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Determination

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

(0.15 to 0.6 by level) x 100% total AD + (0.05 to 0.2 by level) x 100% AP

## Q - Three Talon Strike

Coverage: modeled

Description signature: 9b2cfd13b8cdc6d5e652eb8e25331236b8d0cc6600d607c81c0490f1f4c129ae

- championDetail: 3afff4618c9bf5381ad4774d91f720e09086136a89d2d8b6b4bcd0306151b2f4
- championBin: 77ade07d29cc3aa5bbe9dbb500bac16bbba88f70c290a155feeefcb0c2f3cd22

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Three Talon Strike

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

15 / 30 / 45 / 60 / 75 + 45% bonus AD

### Three Talon Strike Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

W, E, R are ready 1 seconds sooner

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

Every hit of this ability can be chosen. Not included yet: The extra attack speed from ability power is not included, because the patch data does not show how it adds up. All values come from the patch data.

### Audacious Charge Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Audacious Charge Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:5:E:review-required
- Reason: Not included yet: The extra attack speed from ability power is not included, because the patch data does not show how it adds up.

The extra attack speed from ability power is not included, because the patch data does not show how it adds up.

### Audacious Charge Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

38 / 46 / 54 / 62 / 70%

## R - Crescent Guard

Coverage: modeled

Description signature: b736aa02acc1d2f30f7e173598eee2e979ecb33f7e3c96517117a4ac83e65b80

- championDetail: 3afff4618c9bf5381ad4774d91f720e09086136a89d2d8b6b4bcd0306151b2f4
- championBin: 77ade07d29cc3aa5bbe9dbb500bac16bbba88f70c290a155feeefcb0c2f3cd22

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Crescent Guard From Afar" on the champion. All values come from the patch data.

### Crescent Guard Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Crescent Guard

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Crescent Guard From Afar" on the champion. All values come from the patch data.

100% less damage
