# Camille combat review

Patch: 16.24

## P - Adaptive Defenses

Coverage: out-of-scope

Description signature: bc656fcd51c384616ba7a7f2c156141d3dca3fd506bfddb3dd1b7e4a284f5ba9

- championDetail: f56ebdb2a66a88796f7e1cfa8ab8eabd9968f8016ad948d6313c0982002cd406
- championBin: 4cb787a179524f337d13bf88ec96a903ff8498776ba478e2ef557fb6136affff

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Adaptive Defenses

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The shield protects the champion who is attacking, and the target does not hit back.

## Q - Precision Protocol

Coverage: modeled

Description signature: d226e0f1995f5f6e60a87906e2afabe95ede30f3516859e44c68ac18fcd08459

- championDetail: f56ebdb2a66a88796f7e1cfa8ab8eabd9968f8016ad948d6313c0982002cd406
- championBin: 4cb787a179524f337d13bf88ec96a903ff8498776ba478e2ef557fb6136affff

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Precision Protocol - First Attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

120 / 125 / 130 / 135 / 140% total AD

### Precision Protocol - Early Second Attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

120 / 125 / 130 / 135 / 140% total AD

### 

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.



## W - Tactical Sweep

Coverage: modeled

Description signature: 564ef919d87306c0a3e9d7d53265e82e8ed04e54e4776739f5fdb8351c710acb

- championDetail: f56ebdb2a66a88796f7e1cfa8ab8eabd9968f8016ad948d6313c0982002cd406
- championBin: 4cb787a179524f337d13bf88ec96a903ff8498776ba478e2ef557fb6136affff

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Tactical Sweep Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Hookshot

Coverage: modeled

Description signature: 80e241783ba08c833e8205b31089b2b96127ffe6b486295d839ff581bf235fa2

- championDetail: f56ebdb2a66a88796f7e1cfa8ab8eabd9968f8016ad948d6313c0982002cd406
- championBin: 4cb787a179524f337d13bf88ec96a903ff8498776ba478e2ef557fb6136affff

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Hookshot Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Hookshot Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

40 / 45 / 50 / 55 / 60%

## R - The Hextech Ultimatum

Coverage: modeled

Description signature: cbf4d4f9667dfb19734ff810eb20685664715df8595a4c88e8e41d82fe8b6e07

- championDetail: f56ebdb2a66a88796f7e1cfa8ab8eabd9968f8016ad948d6313c0982002cd406
- championBin: 4cb787a179524f337d13bf88ec96a903ff8498776ba478e2ef557fb6136affff

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### The Hextech Ultimatum

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

4 / 6 / 8 / 10 / 12% target current health
