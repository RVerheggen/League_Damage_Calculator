# Yunara combat review

Patch: 16.24

## P - Vow of the First Lands

Coverage: modeled

Description signature: 28c6db4e395808f32cd51597ef7d2eb67df71fc913e00b7f51ee870a16a57177

- championDetail: 32f18e0552ca3c9d212f5eb2bdd3e5684b6926d74ee8b719738e59c91b21acaf
- championBin: 01f0036489d6f927dd0dfd519236acec77757b228a30efea4741b657d0ee0f6d

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Vow of the First Lands

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(100% total critical damage) x (0.1 + 0.1% AP) x (critical strike chance) x 100% total AD

## Q - Cultivation of Spirit

Coverage: modeled

Description signature: af22a04bcd29c05d00bf3a394796ec53b26a3060c82cb2e2c1a09cc353d99f89

- championDetail: 32f18e0552ca3c9d212f5eb2bdd3e5684b6926d74ee8b719738e59c91b21acaf
- championBin: 01f0036489d6f927dd0dfd519236acec77757b228a30efea4741b657d0ee0f6d

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. The spread only hits other enemies.

### Cultivation of Spirit - Passive

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

3 / 8 / 13 / 18 / 23 + 20% AP

### Cultivation of Spirit Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

20 / 30 / 40 / 50 / 60%

### Cultivation of Spirit Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

20 / 30 / 40 / 50 / 60%

### Cultivation of Spirit - Unleashed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

3 / 8 / 13 / 18 / 23 + 20% AP

### Cultivation of Spirit

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The spread only hits other enemies.

## W - Arc of Judgment | Arc of Ruin

Coverage: partial

Description signature: b50b964815c5f15225aee00802368503b8c209c4854cd60c521aeb7d594e610a

- championDetail: 32f18e0552ca3c9d212f5eb2bdd3e5684b6926d74ee8b719738e59c91b21acaf
- championBin: 01f0036489d6f927dd0dfd519236acec77757b228a30efea4741b657d0ee0f6d

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: The laser version during the ultimate is not included.

### Arc of Judgment | Arc of Ruin Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Arc of Judgment | Arc of Ruin Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:804:W:review-required
- Reason: Not included yet: The laser version during the ultimate is not included.

The laser version during the ultimate is not included.

## E - Kanmei's Steps | Untouchable Shadow

Coverage: out-of-scope

Description signature: 35cdd51335c79eb26ae65374c67af2f33a062049656421b1dde4c4221b1cce72

- championDetail: 32f18e0552ca3c9d212f5eb2bdd3e5684b6926d74ee8b719738e59c91b21acaf
- championBin: 01f0036489d6f927dd0dfd519236acec77757b228a30efea4741b657d0ee0f6d

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Kanmei's Steps | Untouchable Shadow

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Yunara gains Move Speed, increased to Move Speed when moving toward an enemy champion, for seconds. Transcendent State - Untouchable Shadow: Yunara dashes in a direction.

## R - Transcend One's Self

Coverage: out-of-scope

Description signature: 8b72382017cd5bad951a9b8fc0a135b6a67902495de63d3ff83058fca44592a7

- championDetail: 32f18e0552ca3c9d212f5eb2bdd3e5684b6926d74ee8b719738e59c91b21acaf
- championBin: 01f0036489d6f927dd0dfd519236acec77757b228a30efea4741b657d0ee0f6d

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Transcend One's Self

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Yunara enters a Transcendent State for seconds upgrading her basic Abilities for the duration.
