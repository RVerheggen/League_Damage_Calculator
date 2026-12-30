# Twisted Fate combat review

Patch: 16.24

## P - Loaded Dice

Coverage: out-of-scope

Description signature: 77775e3498c1b1b189ec517cc4d63daec13de2ea667ba6cc80faa8c7f2fb1522

- championDetail: 789b7dab12bf88b0a8e6ca62ce2b672d2808da6df5c3362d1e1e8da4ed0d53bf
- championBin: 7cb69fd5056151f61d76460ba3dbcca658490aee4fb9d4446f45db313f43b4ad

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Loaded Dice

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only gives gold, experience or vision.

## Q - Wild Cards

Coverage: modeled

Description signature: e7a16e4a2a737f09093ac576bb542ab1b482a0536c6a8fb05c941cda55b2a273

- championDetail: 789b7dab12bf88b0a8e6ca62ce2b672d2808da6df5c3362d1e1e8da4ed0d53bf
- championBin: 7cb69fd5056151f61d76460ba3dbcca658490aee4fb9d4446f45db313f43b4ad

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Wild Cards Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Pick a Card

Coverage: modeled

Description signature: f779bd24c07b049ca36af33c1ad032c6869519b4ef94e9a7ac04bf322e0bfcf0

- championDetail: 789b7dab12bf88b0a8e6ca62ce2b672d2808da6df5c3362d1e1e8da4ed0d53bf
- championBin: 7cb69fd5056151f61d76460ba3dbcca658490aee4fb9d4446f45db313f43b4ad

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Pick a Card - Blue Card

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

40 / 60 / 80 / 100 / 120 + 100% total AD + 100% AP + (40 / 60 / 80 / 100 / 120 + 100% total AD + 100% AP) x 100% total critical chance x 0.575

### Pick a Card - Red Card

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

30 / 45 / 60 / 75 / 90 + 100% total AD + 70% AP + (30 / 45 / 60 / 75 / 90 + 100% total AD + 70% AP) x 100% total critical chance x 0.35

### Pick a Card - Gold Card

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

15 / 22.5 / 30 / 37.5 / 45 + 100% total AD + 50% AP + (15 / 22.5 / 30 / 37.5 / 45 + 100% total AD + 50% AP) x 100% total critical chance x 0.25

## E - Stacked Deck

Coverage: modeled

Description signature: f223aae7a2bbb21f62b108c4280b9bcf5432159d5f56e7bf70cbb3dd0122b17d

- championDetail: 789b7dab12bf88b0a8e6ca62ce2b672d2808da6df5c3362d1e1e8da4ed0d53bf
- championBin: 7cb69fd5056151f61d76460ba3dbcca658490aee4fb9d4446f45db313f43b4ad

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Stacked Deck Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

15 / 25 / 35 / 45 / 55%

### Stacked Deck

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

65 / 90 / 115 / 140 / 165 + 20% bonus AD + 40% AP

## R - Destiny

Coverage: out-of-scope

Description signature: 849272679993110ae193a9b996d09aac31cba2716644e3ae05e0f8db9ee91ef7

- championDetail: 789b7dab12bf88b0a8e6ca62ce2b672d2808da6df5c3362d1e1e8da4ed0d53bf
- championBin: 7cb69fd5056151f61d76460ba3dbcca658490aee4fb9d4446f45db313f43b4ad

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Destiny

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Twisted Fate focuses on his cards, granting True Sight of all enemy champions on the map for seconds and allowing him to Recast. Recast: Twisted Fate teleports up to units away.
