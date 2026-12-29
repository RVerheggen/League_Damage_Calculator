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

Coverage: partial

Description signature: 0f4b89a02872c2921c410db00b38487bebf22036e3d5f9b8b2ff23ee986cbb02

- championDetail: 08140e088a7fb963fb4d960540f61e8b1bf805f8cabdcd70e4d16d240123bbe0
- championBin: 4e695ef7321b280d55bdcbb78d16b3c43e8a0ebaa8a13c6672a103e54cfb2663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Deceive Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Deceive Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Shaco teleports and becomes Invisible for seconds. Using Jack In The Box or Hallucinate does not break Invisibility. Shaco's next Attack while Invisible deals an additional physical damage. If striking from behind, this Attack critically strikes for damage.

## W - Jack In The Box

Coverage: partial

Description signature: 51803c65c6ad18ef2b272837929779a52cd740d31410633ded48b3c981b2b083

- championDetail: 08140e088a7fb963fb4d960540f61e8b1bf805f8cabdcd70e4d16d240123bbe0
- championBin: 4e695ef7321b280d55bdcbb78d16b3c43e8a0ebaa8a13c6672a103e54cfb2663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: its passive part.

### Jack In The Box Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Jack In The Box Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:35:W:review-required
- Reason: Not included yet: Also open: its passive part.

Also open: its passive part.

## E - Two-Shiv Poison

Coverage: partial

Description signature: 20b171cafb5e856731ef9147cbb353c2203ae49912e73f32fdf6190fd44707ca

- championDetail: 08140e088a7fb963fb4d960540f61e8b1bf805f8cabdcd70e4d16d240123bbe0
- championBin: 4e695ef7321b280d55bdcbb78d16b3c43e8a0ebaa8a13c6672a103e54cfb2663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: its passive part, cooldown changes.

### Two-Shiv Poison Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Two-Shiv Poison Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:35:E:review-required
- Reason: Not included yet: Also open: its passive part, cooldown changes.

Also open: its passive part, cooldown changes.

## R - Hallucinate

Coverage: partial

Description signature: 4e61bc27256587c7bba102d21c4fbdd42842eeb0c5941341d1bda5bfe238c21e

- championDetail: 08140e088a7fb963fb4d960540f61e8b1bf805f8cabdcd70e4d16d240123bbe0
- championBin: 4e695ef7321b280d55bdcbb78d16b3c43e8a0ebaa8a13c6672a103e54cfb2663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

### Hallucinate Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Hallucinate Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: stacking-proc
- Reason: The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

Shaco briefly disappears, then reappears with a clone that lasts seconds and detonates when it dies, dealing magic damage and spawning three mini Jack in the Boxes that trigger immediately. The clone deals % of Shaco's damage and receives % increased damage. Mini Jack in the Boxes deal magic damage, or magic damage if firing at only one enemy, and Fear for second.
