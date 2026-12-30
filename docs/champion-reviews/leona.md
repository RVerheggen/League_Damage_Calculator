# Leona combat review

Patch: 16.24

## P - Sunlight

Coverage: out-of-scope

Description signature: bc4c2f00a9a94e6ff1564bbd7cdb47fdc2d4779a7b239462db687c3a09572a62

- championDetail: 774d020fe122c403ab0031522ec37505e76256787c7df27ca8c911cb7c846967
- championBin: a69c3d595f1c31aff39343ac264f6871cf2ea5aa5b65bf8530f32b3ba506493b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Sunlight

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The bonus damage needs an ally to attack.

## Q - Shield of Daybreak

Coverage: modeled

Description signature: 28562a6a11a036039ed9a2e13f1c04f098747760281a88a1bcaba10f1812dcfa

- championDetail: 774d020fe122c403ab0031522ec37505e76256787c7df27ca8c911cb7c846967
- championBin: a69c3d595f1c31aff39343ac264f6871cf2ea5aa5b65bf8530f32b3ba506493b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Shield of Daybreak is compiled as a timed single-use empowered attack.

### Shield of Daybreak

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: arm-next-hit
- Reason: Compiled by the reusable arm-next-hit template.

Arms the next qualifying hit for 6 seconds.

## W - Eclipse

Coverage: modeled

Description signature: f8d43c3463bbabade1491f6803f07fc35b92ef2f0233828badfec8a8a5ff9c78

- championDetail: 774d020fe122c403ab0031522ec37505e76256787c7df27ca8c911cb7c846967
- championBin: a69c3d595f1c31aff39343ac264f6871cf2ea5aa5b65bf8530f32b3ba506493b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Eclipse" on the champion. All values come from the patch data.

### Eclipse Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Eclipse Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Eclipse" on the champion. All values come from the patch data.

20 / 27.5 / 35 / 42.5 / 50 + 20% bonus armor

### Eclipse Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Eclipse" on the champion. All values come from the patch data.

20 / 27.5 / 35 / 42.5 / 50 + 20% bonus magic resist

### Eclipse Damage Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Eclipse" on the champion. All values come from the patch data.

8 / 12 / 16 / 20 / 24 less damage from every hit

## E - Zenith Blade

Coverage: modeled

Description signature: 1c8db3c388b27f2a98c9fce07a5bfc7d6c55c6b310a9f2ae7f5fb62978e88bbd

- championDetail: 774d020fe122c403ab0031522ec37505e76256787c7df27ca8c911cb7c846967
- championBin: a69c3d595f1c31aff39343ac264f6871cf2ea5aa5b65bf8530f32b3ba506493b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Zenith Blade Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Solar Flare

Coverage: modeled

Description signature: b7a4ebf78d8b2cb71eed7b33fb70c6f7767d3ae01f006cd2cc4e64bb9a9e9621

- championDetail: 774d020fe122c403ab0031522ec37505e76256787c7df27ca8c911cb7c846967
- championBin: a69c3d595f1c31aff39343ac264f6871cf2ea5aa5b65bf8530f32b3ba506493b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Solar Flare Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
