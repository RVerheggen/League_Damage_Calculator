# Kog'Maw combat review

Patch: 16.24

## P - Icathian Surprise

Coverage: out-of-scope

Description signature: 7183e8b79ec583fe8c08dfcc1f0e666b6e2c8f28c8225b149a2ac06d5289e663

- championDetail: 733617b9eb5c8dd11880e21ae108ada20d18eda2162eb95f8f7345cbb5e7f551
- championBin: 225aa5240d672f8118713205f91889cd82f3147f78b25a2e612780477c777802

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Icathian Surprise

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only works when someone dies.

## Q - Caustic Spittle

Coverage: partial

Description signature: 9999e7dd7535b1e50151d422526cf3b7b97fcfaadf8a9c369d6d692eb7d963f5

- championDetail: 733617b9eb5c8dd11880e21ae108ada20d18eda2162eb95f8f7345cbb5e7f551
- championBin: 225aa5240d672f8118713205f91889cd82f3147f78b25a2e612780477c777802

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: It is not certain whether the lower resistance already counts for this hit. It counts after it. All values come from the patch data.

### Caustic Spittle Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Caustic Spittle Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:96:Q:review-required
- Reason: Not included yet: It is not certain whether the lower resistance already counts for this hit. It counts after it.

It is not certain whether the lower resistance already counts for this hit. It counts after it.

### Caustic Spittle Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

5 / 10 / 15 / 20 / 25%

### Caustic Spittle Armor Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

16 / 20 / 24 / 28 / 32%

### Caustic Spittle Magic Resist Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

16 / 20 / 24 / 28 / 32%

## W - Bio-Arcane Barrage

Coverage: modeled

Description signature: 7154fedf5c30eec190ea9a226390f333c7c1f021477afb02bec363435078b52a

- championDetail: 733617b9eb5c8dd11880e21ae108ada20d18eda2162eb95f8f7345cbb5e7f551
- championBin: 225aa5240d672f8118713205f91889cd82f3147f78b25a2e612780477c777802

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Bio-Arcane Barrage applies its patch-ranked maximum-health magic damage to each successful basic attack for eight seconds. Bonus range and the monster cap are outside the champion-target calculation.

### Bio-Arcane Barrage On-Hit

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: timed-on-hit
- Reason: Compiled by the reusable timed-on-hit template.

Casting W empowers every successful basic attack for eight seconds with maximum-health magic damage.

Formula bindings: KogMawW.TotalHealthDamage

Value bindings: KogMawW.Duration

### Bonus Attack Range

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: Range does not change a manually selected successful hit.

W grants rank-based attack range while active.

### Monster Damage Cap

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The supported target is a champion.

The on-hit damage is capped against monsters.

## E - Void Ooze

Coverage: modeled

Description signature: 7b37c8c36a0cbc3b9813b3cc5ee15fb098f184ca3cf25b54288d167f1533a981

- championDetail: 733617b9eb5c8dd11880e21ae108ada20d18eda2162eb95f8f7345cbb5e7f551
- championBin: 225aa5240d672f8118713205f91889cd82f3147f78b25a2e612780477c777802

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Void Ooze Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Living Artillery

Coverage: modeled

Description signature: d6d034dea9cafaac5523b15604d3c6c6d1b6e75501037d5d8f9d8bb9f4f9997c

- championDetail: 733617b9eb5c8dd11880e21ae108ada20d18eda2162eb95f8f7345cbb5e7f551
- championBin: 225aa5240d672f8118713205f91889cd82f3147f78b25a2e612780477c777802

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Living Artillery Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
