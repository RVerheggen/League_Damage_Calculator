# Briar combat review

Patch: 16.24

## P - Crimson Curse

Coverage: modeled

Description signature: ce7d39aa68602f5cb37d170367b8abb419e513881d3e53fa9f7db4fd7c10e63e

- championDetail: 6062af897bf0201cb7f10777268f8aa10af2a7da88d456b4ae7ffc3de31278b8
- championBin: cedaacb7aa5c4aa214a5b91f47d35849c1840344548b0b0c684c278cabebc009

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Crimson Curse

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: scheduled-damage
- Reason: All values come from the patch data.

10 to 50 by level + 50% bonus AD over 5 seconds, up to 5 stacks

## Q - Head Rush

Coverage: partial

Description signature: ec46e993c817b516a85dab88ac16bc125c9b6b8532ace490a59377a1bfddcada

- championDetail: 6062af897bf0201cb7f10777268f8aa10af2a7da88d456b4ae7ffc3de31278b8
- championBin: cedaacb7aa5c4aa214a5b91f47d35849c1840344548b0b0c684c278cabebc009

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

### Head Rush Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Head Rush Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: resistance-modifier
- Reason: The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

Briar leaps to a target, Stunning it for seconds, dealing physical damage and reducing % Armor and Magic Resist for seconds. Briar will stop prioritizing champions if she casts this Ability on a minion or monster during Blood Frenzy.

## W - Blood Frenzy / Snack Attack

Coverage: modeled

Description signature: 3ff20dd1c59690c72ebf62a476e8f5088c07a2b855b3bd83ef1bb65a6ff3c1e4

- championDetail: 6062af897bf0201cb7f10777268f8aa10af2a7da88d456b4ae7ffc3de31278b8
- championBin: cedaacb7aa5c4aa214a5b91f47d35849c1840344548b0b0c684c278cabebc009

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. The damage around the target only hits other enemies.

### Blood Frenzy / Snack Attack Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

55 / 65 / 75 / 85 / 95%

### Blood Frenzy / Snack Attack - Snack Attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

5 / 20 / 35 / 50 / 65 + 5% total AD + (9% + 2.5% per 100 bonus AD) target missing health

### Blood Frenzy / Snack Attack

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The damage around the target only hits other enemies.

## E - Chilling Scream

Coverage: partial

Description signature: d2e22166e14328fc48b76237eba62e18b0f41f433e42bc7076561b4c1260e03d

- championDetail: 6062af897bf0201cb7f10777268f8aa10af2a7da88d456b4ae7ffc3de31278b8
- championBin: cedaacb7aa5c4aa214a5b91f47d35849c1840344548b0b0c684c278cabebc009

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Only the fully charged scream is included.

### Chilling Scream Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Chilling Scream Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:233:E:review-required
- Reason: Not included yet: Only the fully charged scream is included.

Only the fully charged scream is included.

## R - Certain Death

Coverage: partial

Description signature: 81aff8d25ae8698e882b861590030a600d429350e45f701f6386147075aab94c

- championDetail: 6062af897bf0201cb7f10777268f8aa10af2a7da88d456b4ae7ffc3de31278b8
- championBin: cedaacb7aa5c4aa214a5b91f47d35849c1840344548b0b0c684c278cabebc009

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

### Certain Death Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Certain Death Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: stacking-proc
- Reason: The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

Briar kicks her pillory's hemolith gemstone and flies to the location of the first champion it hits, marking them as her prey. On landing, she deals magic damage to everything nearby and causes enemies who are not her prey to Flee for seconds. She then enters an empowered Blood Frenzy and will pursue her prey until death. During this time, she gains Armor and Magic Resist, % Lifesteal, and an additional % Move Speed.
