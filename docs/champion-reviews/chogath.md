# Cho'Gath combat review

Patch: 16.24

## P - Carnivore

Coverage: out-of-scope

Description signature: 840f4dd4f3b7f99372b3e6cf7ea0987ede0f9b10cf01f81c2f7ebf1d06775836

- championDetail: 0a2dbdbe6b92305563944cf05e1bfd0640f4a5dc965b44d1fe225ec58197dbde
- championBin: ec62fb70ae933f2664f70cbb2c653bf641d1e6a0f8673b8e31a40c3be4a38852

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Carnivore

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only restores health or mana.

## Q - Rupture

Coverage: modeled

Description signature: e30f3fde38c2ed78d31fa2cd3f5501ef9adcf53f2e1c5014c50e3cc6850e2e3b

- championDetail: 0a2dbdbe6b92305563944cf05e1bfd0640f4a5dc965b44d1fe225ec58197dbde
- championBin: ec62fb70ae933f2664f70cbb2c653bf641d1e6a0f8673b8e31a40c3be4a38852

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Rupture Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Feral Scream

Coverage: modeled

Description signature: cdfd5f817e10b950bf0ba2c02520e5259344ce055a403f10a8ee60dfbe2e1ed1

- championDetail: 0a2dbdbe6b92305563944cf05e1bfd0640f4a5dc965b44d1fe225ec58197dbde
- championBin: ec62fb70ae933f2664f70cbb2c653bf641d1e6a0f8673b8e31a40c3be4a38852

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Feral Scream Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Vorpal Spikes

Coverage: modeled

Description signature: 478d4ac06d8efd4316ef3e902e858f0c891c7b808df0e08b435895c29e0290ca

- championDetail: 0a2dbdbe6b92305563944cf05e1bfd0640f4a5dc965b44d1fe225ec58197dbde
- championBin: ec62fb70ae933f2664f70cbb2c653bf641d1e6a0f8673b8e31a40c3be4a38852

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Vorpal Spikes empowers the next three successful basic attacks for six seconds. Each hit uses the selected Feast stack input in its patch-ranked maximum-health magic damage. Slow, range, and monster-only behavior do not change champion-target damage.

### Vorpal Spikes Attacks

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: Compiled by the reusable limited-attack-state template.

Casting E empowers the next three successful basic attacks for six seconds with flat and maximum-health magic damage. Feast stacks are a typed pre-combat input.

Formula bindings: VorpalSpikes.FlatDamageCalc, VorpalSpikes.MaxHealthPercentCalc

Value bindings: VorpalSpikes.MaximumAttacks, VorpalSpikes.BuffDuration, VorpalSpikes.FeastStackMultiplier

### Vorpal Spikes Slow

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: Movement and crowd control do not change a manually selected successful hit.

Each spike slows its target.

### Vorpal Spikes Range

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: Attack range does not change a manually selected successful hit.

E grants attack range while attacks remain.

### Vorpal Spikes Monster Cap

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The supported target is a champion.

The maximum-health packet is capped against monsters.

## R - Feast

Coverage: modeled

Description signature: 6a3d38a63c97b47cd6708636ac54bfa4d6b21be4009c7f08e1164c698ce1456f

- championDetail: 0a2dbdbe6b92305563944cf05e1bfd0640f4a5dc965b44d1fe225ec58197dbde
- championBin: ec62fb70ae933f2664f70cbb2c653bf641d1e6a0f8673b8e31a40c3be4a38852

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Feast Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Feast Max health

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

(number of feast) x 80 / 120 / 160 / 200 / 240
