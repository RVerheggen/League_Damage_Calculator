# Twitch combat review

Patch: 16.24

## P - Deadly Venom

Coverage: modeled

Description signature: aea6b920537ed5dc223d6bfbbea3a273f83091b0e22b278d0d4ce08a26907769

- championDetail: debe11d089cb50944d2ea485beaa50984894549e1a3e32fbe7f4ff47ad33e11b
- championBin: 7c493bbd5ea975a0007e87ce53a1c4c8199f05ab3a2d5a6dc825a3c0cc6d4864

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Deadly Venom

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: scheduled-damage
- Reason: All values come from the patch data.

1 to 5 by level + 3% AP per second over 6 seconds, up to 6 stacks

## Q - Ambush

Coverage: modeled

Description signature: 06855d72426b4b66c17468e14986adf74dbd106f274107cca8aa5887e66771e1

- championDetail: debe11d089cb50944d2ea485beaa50984894549e1a3e32fbe7f4ff47ad33e11b
- championBin: 7c493bbd5ea975a0007e87ce53a1c4c8199f05ab3a2d5a6dc825a3c0cc6d4864

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Ambush Attack Speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

bonus attack speed from the hit that ends the camouflage

## W - Venom Cask

Coverage: out-of-scope

Description signature: 40fa94861f6fb357984ac638a50554903cd659680ca95e683852400fa387b600

- championDetail: debe11d089cb50944d2ea485beaa50984894549e1a3e32fbe7f4ff47ad33e11b
- championBin: 7c493bbd5ea975a0007e87ce53a1c4c8199f05ab3a2d5a6dc825a3c0cc6d4864

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Venom Cask

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Twitch hurls a cask that adds a stack of Deadly Venom to all enemies struck and leaves behind a toxic cloud that persists for seconds. Enemies that remain within the cloud are Slowed by % and receive an additional stack of Deadly Venom each second.

## E - Contaminate

Coverage: modeled

Description signature: 4ecc6447efe38297a3bd4a99c908867e869004dbacbf6da6eb5e7df67dcce146

- championDetail: debe11d089cb50944d2ea485beaa50984894549e1a3e32fbe7f4ff47ad33e11b
- championBin: 7c493bbd5ea975a0007e87ce53a1c4c8199f05ab3a2d5a6dc825a3c0cc6d4864

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Contaminate Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Spray and Pray

Coverage: modeled

Description signature: b0e2f001a60bb0090e9e61d75ebe47b1997cf8f13bb5c90a33fbaa10231a60ae

- championDetail: debe11d089cb50944d2ea485beaa50984894549e1a3e32fbe7f4ff47ad33e11b
- championBin: 7c493bbd5ea975a0007e87ce53a1c4c8199f05ab3a2d5a6dc825a3c0cc6d4864

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Spray and Pray Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

30 / 45 / 60 / 75 / 90
