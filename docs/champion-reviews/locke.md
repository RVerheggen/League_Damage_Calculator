# Locke combat review

Patch: 16.24

## P - Silver Stake

Coverage: modeled

Description signature: fdb4f32ebe8619163570e3d69713a4253f9ed484d999066028a3387aff51d07d

- championDetail: a3b7d2b585deab4eb963d102fa5f4e554a9d9cad66bc810fe7e51529dbcc9b08
- championBin: e71c00e2fcf18213703e7073581ddaaf77f19c124a6ce9e5d139b1116efbaffe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Silver Stake

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

5 to 40 by level + 10% AP to 10 to 80 by level + 20% AP by target missing health

## Q - Ritual Nails

Coverage: modeled

Description signature: 75e897b37aaa55110a033e37d38d2c787d73cb473053a24aa2df34f3d119d8af

- championDetail: a3b7d2b585deab4eb963d102fa5f4e554a9d9cad66bc810fe7e51529dbcc9b08
- championBin: e71c00e2fcf18213703e7073581ddaaf77f19c124a6ce9e5d139b1116efbaffe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Ritual Nails Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Soul Nails

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: mark-and-consume
- Reason: All values come from the patch data.

25 / 27.5 / 30 / 32.5 / 35% AP + 15 / 22 / 29 / 36 / 43 per nail, and more for two or three nails

## W - Soul Ignition

Coverage: modeled

Description signature: 5df35275e26c40b16b7981fde14173ec075fd0efcced382371d148840dd9fa4e

- championDetail: a3b7d2b585deab4eb963d102fa5f4e554a9d9cad66bc810fe7e51529dbcc9b08
- championBin: e71c00e2fcf18213703e7073581ddaaf77f19c124a6ce9e5d139b1116efbaffe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. The rest only costs and restores his own health.

### Soul Ignition Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

40% to 70% by level

### Soul Ignition

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The rest only costs and restores his own health.

## E - Ashen Pursuit

Coverage: modeled

Description signature: c713d7d6d24602d5a3c40f134b85579e1e9e02ed735ac3b7b61757de0d78c04f

- championDetail: a3b7d2b585deab4eb963d102fa5f4e554a9d9cad66bc810fe7e51529dbcc9b08
- championBin: e71c00e2fcf18213703e7073581ddaaf77f19c124a6ce9e5d139b1116efbaffe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data. The bonus for a kill only counts once the target is dead.

### Ashen Pursuit Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Ashen Pursuit - Dash

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

40 / 60 / 80 / 100 / 120 + 40% AP

### Ashen Pursuit

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The bonus for a kill only counts once the target is dead.

## R - Purgatory

Coverage: modeled

Description signature: e6b4f7820ad00e00f5607487a75834cee67b5aa5fb3a1509c4d8dd9c632de688

- championDetail: a3b7d2b585deab4eb963d102fa5f4e554a9d9cad66bc810fe7e51529dbcc9b08
- championBin: e71c00e2fcf18213703e7073581ddaaf77f19c124a6ce9e5d139b1116efbaffe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Purgatory Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Purgatory - Finisher

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

kills below (10 / 11 / 12 / 13 / 14% + 0.5% per stack) target max health
