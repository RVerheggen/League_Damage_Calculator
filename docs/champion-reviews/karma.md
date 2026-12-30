# Karma combat review

Patch: 16.24

## P - Gathering Fire

Coverage: out-of-scope

Description signature: 8ee7b27e88b2fbf260a7dc3389d30d432ca9c5ec99e1ba74e7381b96eca95c56

- championDetail: b7d74284b8dbc06318036f6d00c517e279c0862db143a2edce05ca0387c76ccc
- championBin: c71a87f9739baf93a3ae87700e51f0b317b86c1695e52d1aff1f1161226858e2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Gathering Fire

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only shortens a cooldown.

## Q - Inner Flame

Coverage: modeled

Description signature: 81aacdb4c88d43ba60ebb579dd43cb1643e7c6d425685a9b049f2978f2d42408

- championDetail: b7d74284b8dbc06318036f6d00c517e279c0862db143a2edce05ca0387c76ccc
- championBin: c71a87f9739baf93a3ae87700e51f0b317b86c1695e52d1aff1f1161226858e2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Inner Flame Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Focused Resolve

Coverage: modeled

Description signature: 0e6e6f6331c9c58253357c47ff6c850f753c76351acecc078f2d8657dc4a415c

- championDetail: b7d74284b8dbc06318036f6d00c517e279c0862db143a2edce05ca0387c76ccc
- championBin: c71a87f9739baf93a3ae87700e51f0b317b86c1695e52d1aff1f1161226858e2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Focused Resolve Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Inspire

Coverage: modeled

Description signature: 1047b2baf957e6c05074672bc306b8b6f975034125db6be1db88fbd9183ddc4f

- championDetail: b7d74284b8dbc06318036f6d00c517e279c0862db143a2edce05ca0387c76ccc
- championBin: c71a87f9739baf93a3ae87700e51f0b317b86c1695e52d1aff1f1161226858e2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Inspire" on the champion. All values come from the patch data.

### Inspire Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Inspire" on the champion. All values come from the patch data.

80 / 130 / 180 / 230 / 280 + 60% AP

## R - Mantra

Coverage: modeled

Description signature: a26acd7bd0a7b8451fa56d8cd8dd2099a403cc4c663f8a22e12817b68c7132f7

- championDetail: b7d74284b8dbc06318036f6d00c517e279c0862db143a2edce05ca0387c76ccc
- championBin: c71a87f9739baf93a3ae87700e51f0b317b86c1695e52d1aff1f1161226858e2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Mantra on Inspire" on the champion. All values come from the patch data. The empowered Focused Resolve only restores health and holds the target longer.

### Mantra - Empowered Inner Flame

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

40 / 100 / 160 / 220 / 280 + 30% AP

### Mantra - Inner Flame Field

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

40 / 130 / 220 / 310 / 400 + 50% AP

### Mantra on Inspire Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Mantra on Inspire" on the champion. All values come from the patch data.

45 / 85 / 125 / 165 / 205 + 45% AP

### Mantra

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The empowered Focused Resolve only restores health and holds the target longer.
