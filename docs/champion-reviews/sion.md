# Sion combat review

Patch: 16.24

## P - Glory in Death

Coverage: out-of-scope

Description signature: f312cbb9952b244d94bc54f981476a55d551d322b0e5b13575e99d192dd00f63

- championDetail: f5698fb7a4e7fbc6a733e77d88120a8b30dcdce0f173efb7c5202f1666d92ca5
- championBin: 5f38cf6a533060049360cf233f4c3d09ec24821e908c961b425262c379fc7c3b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Glory in Death

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only works when someone dies.

## Q - Decimating Smash

Coverage: modeled

Description signature: 31dcac00693640194ab7353215ff09144e0eba1886d0ffa7b4ee57b3abf86519

- championDetail: f5698fb7a4e7fbc6a733e77d88120a8b30dcdce0f173efb7c5202f1666d92ca5
- championBin: 5f38cf6a533060049360cf233f4c3d09ec24821e908c961b425262c379fc7c3b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Decimating Smash Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Soul Furnace

Coverage: modeled

Description signature: c326f4e557c4ba342d4b6e61526233e0035e12e86f436eb422c6c3b943d9c186

- championDetail: f5698fb7a4e7fbc6a733e77d88120a8b30dcdce0f173efb7c5202f1666d92ca5
- championBin: 5f38cf6a533060049360cf233f4c3d09ec24821e908c961b425262c379fc7c3b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data. Set "Soul Furnace" on the champion. All values come from the patch data.

### Soul Furnace Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Soul Furnace Max health

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

number of stacks

### Soul Furnace Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Soul Furnace" on the champion. All values come from the patch data.

60 / 75 / 90 / 105 / 120 + 40% AP + 8 / 10 / 12 / 14 / 16% total health

## E - Roar of the Slayer

Coverage: partial

Description signature: 18b4e95f889633341add78089312db5bca0c31e5d13f40bcc532da296ad534c1

- championDetail: f5698fb7a4e7fbc6a733e77d88120a8b30dcdce0f173efb7c5202f1666d92ca5
- championBin: 5f38cf6a533060049360cf233f4c3d09ec24821e908c961b425262c379fc7c3b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: It is not certain whether the lower resistance already counts for this hit. It counts after it. All values come from the patch data.

### Roar of the Slayer Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Roar of the Slayer Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:14:E:review-required
- Reason: Not included yet: It is not certain whether the lower resistance already counts for this hit. It counts after it.

It is not certain whether the lower resistance already counts for this hit. It counts after it.

### Roar of the Slayer Armor Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

25%

## R - Unstoppable Onslaught

Coverage: modeled

Description signature: ab01b30cdd6f9f0421d07473831ebe0d71fd5c9e4879d6518cd24b0ea456e7bc

- championDetail: f5698fb7a4e7fbc6a733e77d88120a8b30dcdce0f173efb7c5202f1666d92ca5
- championBin: 5f38cf6a533060049360cf233f4c3d09ec24821e908c961b425262c379fc7c3b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Unstoppable Onslaught Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
