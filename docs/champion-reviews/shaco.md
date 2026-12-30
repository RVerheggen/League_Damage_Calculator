# Shaco combat review

Patch: 16.24

## P - Backstab

Coverage: modeled

Description signature: 8b182f0da43613e8ed33a33f7148e873ab85dbebd6590aaea0882075b8e49a81

- championDetail: 08140e088a7fb963fb4d960540f61e8b1bf805f8cabdcd70e4d16d240123bbe0
- championBin: 4e695ef7321b280d55bdcbb78d16b3c43e8a0ebaa8a13c6672a103e54cfb2663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "From behind" on a combo step. All values come from the patch data. Set "From behind" on a combo step. All values come from the patch data. Set "From behind" on a combo step. All values come from the patch data.

### Backstab

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "From behind" on a combo step. All values come from the patch data.

20 to 35 by level + 20% bonus AD

### Backstab - Two-Shiv Poison

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "From behind" on a combo step. All values come from the patch data.

15 to 30 by level + 10% bonus AD + 10% AP

### Backstab - Two-Shiv Poison Low Health

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "From behind" on a combo step. All values come from the patch data.

22.5 to 45 by level + 15% bonus AD + 15% AP

## Q - Deceive

Coverage: modeled

Description signature: 0f4b89a02872c2921c410db00b38487bebf22036e3d5f9b8b2ff23ee986cbb02

- championDetail: 08140e088a7fb963fb4d960540f61e8b1bf805f8cabdcd70e4d16d240123bbe0
- championBin: 4e695ef7321b280d55bdcbb78d16b3c43e8a0ebaa8a13c6672a103e54cfb2663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Deceive

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

25 / 35 / 45 / 55 / 65 + 60% bonus AD

### Deceive Critical Strike

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

the attack from behind always strikes critically for 100% + 60% per 100% total critical damage - 60% damage

### Deceive

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

E ends the invisibility, and the stronger attack has to follow within 0.25 seconds

## W - Jack In The Box

Coverage: modeled

Description signature: 51803c65c6ad18ef2b272837929779a52cd740d31410633ded48b3c981b2b083

- championDetail: 08140e088a7fb963fb4d960540f61e8b1bf805f8cabdcd70e4d16d240123bbe0
- championBin: 4e695ef7321b280d55bdcbb78d16b3c43e8a0ebaa8a13c6672a103e54cfb2663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Besides the damage it only scares enemies. The extra damage is for monsters.

### Jack In The Box Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Jack In The Box

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

Besides the damage it only scares enemies. The extra damage is for monsters.

## E - Two-Shiv Poison

Coverage: modeled

Description signature: 20b171cafb5e856731ef9147cbb353c2203ae49912e73f32fdf6190fd44707ca

- championDetail: 08140e088a7fb963fb4d960540f61e8b1bf805f8cabdcd70e4d16d240123bbe0
- championBin: 4e695ef7321b280d55bdcbb78d16b3c43e8a0ebaa8a13c6672a103e54cfb2663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. The passive part only slows.

### Two-Shiv Poison Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Two-Shiv Poison

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The passive part only slows.

## R - Hallucinate

Coverage: modeled

Description signature: 4e61bc27256587c7bba102d21c4fbdd42842eeb0c5941341d1bda5bfe238c21e

- championDetail: 08140e088a7fb963fb4d960540f61e8b1bf805f8cabdcd70e4d16d240123bbe0
- championBin: 4e695ef7321b280d55bdcbb78d16b3c43e8a0ebaa8a13c6672a103e54cfb2663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Clone Attacks" on a combo step. All values come from the patch data. Set "Boxes that hit" on a combo step. All values come from the patch data.

### Hallucinate Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Clone

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: automatic-attack-sequence
- Reason: Set "Clone Attacks" on a combo step. All values come from the patch data.

60% total AD per hit, attacking on its own until the last step

### Mini Boxes

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: automatic-attack-sequence
- Reason: Set "Boxes that hit" on a combo step. All values come from the patch data.

25 / 50 / 75 / 100 / 125 + 15% AP per hit, attacking on its own until the last step
