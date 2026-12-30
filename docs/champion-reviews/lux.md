# Lux combat review

Patch: 16.24

## P - Illumination

Coverage: modeled

Description signature: 2a39d497159dce83991173489eac8471525b3a65bdc01970b06594b61bcb4305

- championDetail: a37857771f0d31bdc07c83990978dd7a196e028c35693f3182e7decf6ed2a4ca
- championBin: 86a433dbe0ee32c909cc4e6e0e03122b9f4933acedf5260c121e866f8432e77f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Illumination

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: mark-and-consume
- Reason: All values come from the patch data.

30 to 200 by level + 35% AP

## Q - Light Binding

Coverage: partial

Description signature: 79e20c792d753b24ecef028d05785aa93f874c985e4a738d7845b416db84f0a9

- championDetail: a37857771f0d31bdc07c83990978dd7a196e028c35693f3182e7decf6ed2a4ca
- championBin: 86a433dbe0ee32c909cc4e6e0e03122b9f4933acedf5260c121e866f8432e77f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Light Binding Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Light Binding Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Lux fires a ball of light, Rooting the first two enemies for seconds and dealing magic damage to each.

## W - Prismatic Barrier

Coverage: modeled

Description signature: f824e2e14b98829487d1d37c6b35aca1a307426169698892a0533d42183776f7

- championDetail: a37857771f0d31bdc07c83990978dd7a196e028c35693f3182e7decf6ed2a4ca
- championBin: 86a433dbe0ee32c909cc4e6e0e03122b9f4933acedf5260c121e866f8432e77f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Prismatic Barrier" on the champion. All values come from the patch data. Set "Prismatic Barrier Returned" on the champion. All values come from the patch data.

### Prismatic Barrier Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Prismatic Barrier" on the champion. All values come from the patch data.

40 / 55 / 70 / 85 / 100 + 40% AP

### Prismatic Barrier Returned Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Prismatic Barrier Returned" on the champion. All values come from the patch data.

40 / 55 / 70 / 85 / 100 + 40% AP

## E - Lucent Singularity

Coverage: partial

Description signature: 891d36c203d3e25c2d88c9bc01f7ac040b8b9b971206757c53f2c596fe1ab50e

- championDetail: a37857771f0d31bdc07c83990978dd7a196e028c35693f3182e7decf6ed2a4ca
- championBin: 86a433dbe0ee32c909cc4e6e0e03122b9f4933acedf5260c121e866f8432e77f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

### Lucent Singularity Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Lucent Singularity Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: stacking-proc
- Reason: The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

Lux creates a light zone that Slows by % and reveals the area. After seconds or on Recasting this Ability, it detonates, dealing magic damage and Slowing for an additional second.

## R - Final Spark

Coverage: partial

Description signature: 18aed3d39581896d323909ef7183ed4ff81b834cf1a1005a542eec753509f7a2

- championDetail: a37857771f0d31bdc07c83990978dd7a196e028c35693f3182e7decf6ed2a4ca
- championBin: 86a433dbe0ee32c909cc4e6e0e03122b9f4933acedf5260c121e866f8432e77f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Final Spark Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Final Spark Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Lux fires a dazzling ray of light, dealing magic damage to all enemies in a line.
