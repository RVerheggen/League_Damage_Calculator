# Zeri combat review

Patch: 16.24

## P - Living Battery

Coverage: partial

Description signature: 3d333d851301092554e5da678e46aebd04cedace29fdc97fa4028ee13799a3ae

- championDetail: 7cd1027a42d1f7724ad1ade9a9b9516be939646cf84ed05f4effef30b11c7437
- championBin: fae04f527c7cb1bb2ba99ab6f7bf3d39163133a3e49bb5ad1e88bed77ed639b8

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Fully charged" on a combo step. All values come from the patch data. Not included yet: The kill threshold of uncharged attacks.

### Living Battery - Uncharged replaces the attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: attack-cycle
- Reason: All values come from the patch data.

10 to 25 by level + 3% AP magic

### Living Battery - Fully Charged replaces the attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: attack-cycle
- Reason: Set "Fully charged" on a combo step. All values come from the patch data.

75 to 160 by level + 110% AP + (1% to 11% by level) target max health magic

### Living Battery Other Effects

- Relevance: both
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:221:P:review-required
- Reason: Not included yet: The kill threshold of uncharged attacks.

The kill threshold of uncharged attacks.

## Q - Burst Fire

Coverage: partial

Description signature: 673875e606a5f6f8e049abc6119f6e8fe879aaafe1f5c4f3b2b3f10e1876831a

- championDetail: 7cd1027a42d1f7724ad1ade9a9b9516be939646cf84ed05f4effef30b11c7437
- championBin: fae04f527c7cb1bb2ba99ab6f7bf3d39163133a3e49bb5ad1e88bed77ed639b8

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Burst Fire Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Burst Fire Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Zeri fires a burst of rounds that deals physical damage to the first enemy hit. This Ability is treated as an Attack.

## W - Ultrashock Laser

Coverage: modeled

Description signature: b3846ed6c7b0d2ef89755704595b1a0327e15c3ef32fdf50e21864d4dcd3e45b

- championDetail: 7cd1027a42d1f7724ad1ade9a9b9516be939646cf84ed05f4effef30b11c7437
- championBin: fae04f527c7cb1bb2ba99ab6f7bf3d39163133a3e49bb5ad1e88bed77ed639b8

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Ultrashock Laser Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Spark Surge

Coverage: unsupported

Description signature: fe4379b92b3791f66b3dfb05787e06abdca7495d3f729e911cc256bbe99d6fd1

- championDetail: 7cd1027a42d1f7724ad1ade9a9b9516be939646cf84ed05f4effef30b11c7437
- championBin: fae04f527c7cb1bb2ba99ab6f7bf3d39163133a3e49bb5ad1e88bed77ed639b8

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The post-dash state adds repeated magic damage and attack-driven cooldown reduction. The source is assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Spark Surge Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The post-dash state adds repeated magic damage and attack-driven cooldown reduction. The source is assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Zeri dashes a short distance and vaults over any terrain she touches, greatly extending the dash range. For the next seconds, her shots of Burst Fire pierce dealing % damage to enemies after the first and an additional magic damage On-Hit to the first target struck. Hitting an enemy with an Attack reduces this Ability's cooldown by seconds. Critical strikes reduce the cooldown by seconds instead.

## R - Lightning Crash

Coverage: partial

Description signature: 90e0ac984c609315625cb4557558b2f5bfdb69c3a98db943c2be8380dc246051

- championDetail: 7cd1027a42d1f7724ad1ade9a9b9516be939646cf84ed05f4effef30b11c7437
- championBin: fae04f527c7cb1bb2ba99ab6f7bf3d39163133a3e49bb5ad1e88bed77ed639b8

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

### Lightning Crash Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Lightning Crash Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-stat-modifier
- Reason: The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

Zeri discharges a nova of electricity, dealing magic damage to nearby enemies. If she hits an enemy champion, Zeri gains % Attack Speed and % Move Speed for seconds. Hitting an enemy champion with an Attack or Ability extends this ability's duration and adds a stack of Overcharge for seconds. Critical strikes add 2 additional stacks. Each stack grants % Move Speed. During this time, Burst Fire becomes a faster triple shot that chains physical damage to nearby enemies.
