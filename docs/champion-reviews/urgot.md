# Urgot combat review

Patch: 16.24

## P - Echoing Flames

Coverage: modeled

Description signature: ae92b4dd9fb9c093d7a0858a64f2791c3f3340c0588728858af7fa591b411bae

- championDetail: 7add8d11812111225458f0ee67b9c5932c3cba140541d74ee95ca67fe54caa68
- championBin: c7ef9801355e407493133a85c32814a89b968173e67f6b061992471445b38773

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Another leg is ready" on a combo step. All values come from the patch data.

### Echoing Flames

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: Set "Another leg is ready" on a combo step. All values come from the patch data.

(0.4 to 1 by level) x 100% total AD + (2% to 6% by level) target max health

## Q - Corrosive Charge

Coverage: modeled

Description signature: d830120b1150415994a66e9daf63ea87afb62b26b0fad67be435895df7fa751d

- championDetail: 7add8d11812111225458f0ee67b9c5932c3cba140541d74ee95ca67fe54caa68
- championBin: c7ef9801355e407493133a85c32814a89b968173e67f6b061992471445b38773

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Corrosive Charge Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Purge

Coverage: modeled

Description signature: 14152c4f38d9179d2826577ac235228ef6a8a134c18a9ab5170b2927f092bfee

- championDetail: 7add8d11812111225458f0ee67b9c5932c3cba140541d74ee95ca67fe54caa68
- championBin: c7ef9801355e407493133a85c32814a89b968173e67f6b061992471445b38773

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. The passive part only decides which enemy is shot first.

### Purge Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Purge

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The passive part only decides which enemy is shot first.

## E - Disdain

Coverage: modeled

Description signature: 238fa7910e69fec245db037c8f6be80d62f9de43657b5511152669d002faadb6

- championDetail: 7add8d11812111225458f0ee67b9c5932c3cba140541d74ee95ca67fe54caa68
- championBin: c7ef9801355e407493133a85c32814a89b968173e67f6b061992471445b38773

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Disdain" on the champion. All values come from the patch data.

### Disdain Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Disdain Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Disdain" on the champion. All values come from the patch data.

55 / 75 / 95 / 115 / 135 + 135% bonus AD + 13.5% bonus health

## R - Fear Beyond Death

Coverage: modeled

Description signature: ee483a1667b72bae091205b87329484eaed19fd7067eaaa5a48ed97adb94e7ea

- championDetail: 7add8d11812111225458f0ee67b9c5932c3cba140541d74ee95ca67fe54caa68
- championBin: c7ef9801355e407493133a85c32814a89b968173e67f6b061992471445b38773

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Fear Beyond Death Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Fear Beyond Death - Finisher

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

kills below 25% target max health
