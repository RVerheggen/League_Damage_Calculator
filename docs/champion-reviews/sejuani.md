# Sejuani combat review

Patch: 16.24

## P - Fury of the North

Coverage: modeled

Description signature: b0ef9363f68def144e395d710a577c5defdcdf56d8d443143b843365e0504220

- championDetail: 748e769f0208ab95a61a90b04c13d38f29c2580d6a5ffd1f914a52403b994394
- championBin: 7b69ce2425aeaf5fe9e17b259c15d72545fc21eddfb8234cf4e17c6fdabdf9cc

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Frost Armor ready" on the champion. All values come from the patch data. Set "Frost Armor ready" on the champion. All values come from the patch data. Set "Stunned target" on a combo step. All values come from the patch data.

### Fury of the North Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Frost Armor ready" on the champion. All values come from the patch data.

10 + 75% bonus armor

### Fury of the North Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Frost Armor ready" on the champion. All values come from the patch data.

10 + 75% bonus magic resist

### Fury of the North - Icebreaker

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "Stunned target" on a combo step. All values come from the patch data.

10% target max health

## Q - Arctic Assault

Coverage: partial

Description signature: fb5d0456774ca0ab908e249ff41dee775ffa53a1fce6da001f0a413a023d4772

- championDetail: 748e769f0208ab95a61a90b04c13d38f29c2580d6a5ffd1f914a52403b994394
- championBin: 7b69ce2425aeaf5fe9e17b259c15d72545fc21eddfb8234cf4e17c6fdabdf9cc

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Arctic Assault Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Arctic Assault Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Sejuani charges, dealing magic damage to enemies and Knocking them Up for seconds. The charge ends after hitting an enemy champion.

## W - Winter's Wrath

Coverage: modeled

Description signature: eb2cfffcb47b5087d2dde53853e37706f9a223ed825f5d99b9442241d0c90d06

- championDetail: 748e769f0208ab95a61a90b04c13d38f29c2580d6a5ffd1f914a52403b994394
- championBin: 7b69ce2425aeaf5fe9e17b259c15d72545fc21eddfb8234cf4e17c6fdabdf9cc

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Winter's Wrath Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Permafrost

Coverage: partial

Description signature: 90833880700aa57da80504f9f376ba32cf6f45defb1b3e31f97fec33aec8b5a8

- championDetail: 748e769f0208ab95a61a90b04c13d38f29c2580d6a5ffd1f914a52403b994394
- championBin: 7b69ce2425aeaf5fe9e17b259c15d72545fc21eddfb8234cf4e17c6fdabdf9cc

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Permafrost Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Permafrost Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Passive: Nearby melee allied champions' Attacks apply a stack to champions and jungle monsters. Active: Sejuani deals magic damage to target enemy with 4 stacks and Stuns them for second.

## R - Glacial Prison

Coverage: modeled

Description signature: 6e45d4f79f876a1eb126bb7a4e425ed3fe0a0e0574a4470db89b8cbc6d03a2a0

- championDetail: 748e769f0208ab95a61a90b04c13d38f29c2580d6a5ffd1f914a52403b994394
- championBin: 7b69ce2425aeaf5fe9e17b259c15d72545fc21eddfb8234cf4e17c6fdabdf9cc

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Glacial Prison Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
