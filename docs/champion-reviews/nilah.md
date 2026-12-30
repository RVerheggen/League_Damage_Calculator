# Nilah combat review

Patch: 16.24

## P - Joy Unending

Coverage: out-of-scope

Description signature: f7fe14f0a2e3b7a62ac9f083e8cccb1bc5ded363f9d660574cfe440d1c2cf09b

- championDetail: a3554efcc9ed18531bdf335dc32ab28b7976ea3525aacf7fd6d755019394be09
- championBin: 61b30545864de951baec4895a57d344f9a1b32409936d976efca87ef78673d02

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Joy Unending

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only shares experience, healing and shields.

## Q - Formless Blade

Coverage: modeled

Description signature: b5cdbea6e6abae290c29e740f85098ead8bd797512cf29a18a30f79b3e39fba3

- championDetail: a3554efcc9ed18531bdf335dc32ab28b7976ea3525aacf7fd6d755019394be09
- championBin: 61b30545864de951baec4895a57d344f9a1b32409936d976efca87ef78673d02

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Formless Blade Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Formless Blade Armor penetration

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

3000% per 100 total critical chance

### Formless Blade Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

10% to 60% by level

## W - Jubilant Veil

Coverage: modeled

Description signature: 7c8c332306f2e2e97a51198f3d7a4e9004ce431e88c4d7d3e5f32bf45a6cd473

- championDetail: a3554efcc9ed18531bdf335dc32ab28b7976ea3525aacf7fd6d755019394be09
- championBin: 61b30545864de951baec4895a57d344f9a1b32409936d976efca87ef78673d02

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Jubilant Veil" on the champion. All values come from the patch data.

### Jubilant Veil Dodge

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Jubilant Veil" on the champion. All values come from the patch data.

attacks deal no damage

### Jubilant Veil

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Jubilant Veil" on the champion. All values come from the patch data.

25% less from magic damage

## E - Slipstream

Coverage: modeled

Description signature: 291c74793af2ebdc7bf4910f08cb1d908ea2d2cdb880af455dfe5852d4b6fbb4

- championDetail: a3554efcc9ed18531bdf335dc32ab28b7976ea3525aacf7fd6d755019394be09
- championBin: 61b30545864de951baec4895a57d344f9a1b32409936d976efca87ef78673d02

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Slipstream Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Apotheosis

Coverage: modeled

Description signature: 4fea4d49eb3ead8ad5cdad0f7079f455702d6a0f03e3669b980daae445ad1032

- championDetail: a3554efcc9ed18531bdf335dc32ab28b7976ea3525aacf7fd6d755019394be09
- championBin: 61b30545864de951baec4895a57d344f9a1b32409936d976efca87ef78673d02

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Healing above full health becomes a shield. Enter it as the starting shield.

### Apotheosis Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Apotheosis

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Healing above full health becomes a shield. Enter it as the starting shield.

Healing above full health becomes a shield. Enter it as the starting shield.
