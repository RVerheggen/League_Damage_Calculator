# Yorick combat review

Patch: 16.24

## P - Shepherd of Souls

Coverage: modeled

Description signature: 66b6b82bcd8f96a39f5f161a579c5b2d6175b026f8e1b43ad856246123debec2

- championDetail: c53491df107a4d0241a33d78f7ca4a9d803a72836fda27fb239063a276a62283
- championBin: 1bda48b8663b07ea6888a21f75ab959419d4f97b37e3cc87784b3883cf510ed6

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Mist Walkers" on the champion. All values come from the patch data.

### Mist Walkers

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: automatic-attack-sequence
- Reason: Set "Mist Walkers" on the champion. All values come from the patch data.

15 to 100 by level + 20% bonus AD per hit, attacking on their own

## Q - Last Rites

Coverage: modeled

Description signature: 34844da4398613e42ed3c5c5d512152308498ae54017025df8a5abffdb92bdaf

- championDetail: c53491df107a4d0241a33d78f7ca4a9d803a72836fda27fb239063a276a62283
- championBin: 1bda48b8663b07ea6888a21f75ab959419d4f97b37e3cc87784b3883cf510ed6

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set the number of Mist Walkers on the champion.

### Last Rites

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

30 / 50 / 70 / 90 / 110 + 50% total AD

### Last Rites

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Set the number of Mist Walkers on the champion.

Set the number of Mist Walkers on the champion.

## W - Dark Procession

Coverage: out-of-scope

Description signature: e3165206cc4e80619288b9e016a95ee95db9eb60fe095a6a5b7b0540a2278720

- championDetail: c53491df107a4d0241a33d78f7ca4a9d803a72836fda27fb239063a276a62283
- championBin: 1bda48b8663b07ea6888a21f75ab959419d4f97b37e3cc87784b3883cf510ed6

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Dark Procession

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Yorick summons a wall of spirits blocking enemies' path, but not allies'. The wall has Health and disappears after seconds.

## E - Mourning Mist

Coverage: modeled

Description signature: 64f98c8806d53c464db123e59b21b7e7668d4838ccab4363456af1be7c6a85cc

- championDetail: c53491df107a4d0241a33d78f7ca4a9d803a72836fda27fb239063a276a62283
- championBin: 1bda48b8663b07ea6888a21f75ab959419d4f97b37e3cc87784b3883cf510ed6

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Mourning Mist Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Mourning Mist Armor Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

13 / 16 / 19 / 22 / 25%

## R - Eulogy of the Isles

Coverage: modeled

Description signature: 24cf86d230a9ef08c925b758d6577e20f8bef98f9627036b1f5ee3b62df4496f

- championDetail: c53491df107a4d0241a33d78f7ca4a9d803a72836fda27fb239063a276a62283
- championBin: 1bda48b8663b07ea6888a21f75ab959419d4f97b37e3cc87784b3883cf510ed6

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Maiden of the Mist Attacks" on a combo step. All values come from the patch data. All values come from the patch data.

### Maiden of the Mist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: automatic-attack-sequence
- Reason: Set "Maiden of the Mist Attacks" on a combo step. All values come from the patch data.

50 / 75 / 100 / 125 / 150 + 30% bonus AD per hit, attacking on its own until the last step

### Mist Walkers

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: automatic-attack-sequence
- Reason: All values come from the patch data.

2 / 3 / 4 / 5 / 6 more

### Eulogy of the Isles - Touch of the Maiden

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: mark-and-consume
- Reason: All values come from the patch data.

2 / 2.5 / 3 / 3.5 / 4% target max health
