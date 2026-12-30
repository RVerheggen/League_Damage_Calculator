# Lillia combat review

Patch: 16.24

## P - Dream-Laden Bough

Coverage: modeled

Description signature: af5bfa8866873ede1746ba35a1e4f4a7d95b61c3d088d9c75b54184c78e299d3

- championDetail: be3163c76465b118d536504c15ea2ac0baaaa40a790b03c05021da00538e7649
- championBin: ee5bb53444bdd0907e089b012bc69115d6715fe73f64b4ffabe1ef3b2950de58

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Dream-Laden Bough - Dream Dust

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: scheduled-damage
- Reason: All values come from the patch data.

(5% + 1.25% per 100 AP) target max health over 3 seconds

## Q - Blooming Blows

Coverage: modeled

Description signature: d928cfae09732dd34c8b8fe5420ddd9aebdce31aca61dcbab0178fe1a913a82f

- championDetail: be3163c76465b118d536504c15ea2ac0baaaa40a790b03c05021da00538e7649
- championBin: ee5bb53444bdd0907e089b012bc69115d6715fe73f64b4ffabe1ef3b2950de58

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. The passive part only changes move speed.

### Blooming Blows Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Blooming Blows

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The passive part only changes move speed.

## W - Watch Out! Eep!

Coverage: modeled

Description signature: 2957cacf73d792ebcf0a09a7f01abe7f8f0f1fbca18c4f621d4dad40e9195c13

- championDetail: be3163c76465b118d536504c15ea2ac0baaaa40a790b03c05021da00538e7649
- championBin: ee5bb53444bdd0907e089b012bc69115d6715fe73f64b4ffabe1ef3b2950de58

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Watch Out! Eep! Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Swirlseed

Coverage: modeled

Description signature: 424f9f07a26b82b93d2bf90b3ce43604b79ef49b205ff9ea48e69f5142a9e08e

- championDetail: be3163c76465b118d536504c15ea2ac0baaaa40a790b03c05021da00538e7649
- championBin: ee5bb53444bdd0907e089b012bc69115d6715fe73f64b4ffabe1ef3b2950de58

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Swirlseed Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Lilting Lullaby

Coverage: partial

Description signature: 548e56351d2d5296612e1a79482f2de8106b5de5a79e0009e31dd3044856d34e

- championDetail: be3163c76465b118d536504c15ea2ac0baaaa40a790b03c05021da00538e7649
- championBin: ee5bb53444bdd0907e089b012bc69115d6715fe73f64b4ffabe1ef3b2950de58

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Not included yet: The extra damage counts for the next hit, even when that hit comes before the target sleeps.

### Lilting Lullaby

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

100 / 150 / 200 / 250 / 300 + 40% AP

### Lilting Lullaby Other Effects

- Relevance: both
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:876:R:review-required
- Reason: Not included yet: The extra damage counts for the next hit, even when that hit comes before the target sleeps.

The extra damage counts for the next hit, even when that hit comes before the target sleeps.
