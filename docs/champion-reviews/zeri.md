# Zeri combat review

Patch: 16.24

## P - Living Battery

Coverage: modeled

Description signature: 3d333d851301092554e5da678e46aebd04cedace29fdc97fa4028ee13799a3ae

- championDetail: 7cd1027a42d1f7724ad1ade9a9b9516be939646cf84ed05f4effef30b11c7437
- championBin: fae04f527c7cb1bb2ba99ab6f7bf3d39163133a3e49bb5ad1e88bed77ed639b8

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Fully charged" on a combo step. All values come from the patch data. All values come from the patch data.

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

### Living Battery - Uncharged Kill

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

kills below 70 to 160 by level + 20% AP

## Q - Burst Fire

Coverage: modeled

Description signature: 673875e606a5f6f8e049abc6119f6e8fe879aaafe1f5c4f3b2b3f10e1876831a

- championDetail: 7cd1027a42d1f7724ad1ade9a9b9516be939646cf84ed05f4effef30b11c7437
- championBin: fae04f527c7cb1bb2ba99ab6f7bf3d39163133a3e49bb5ad1e88bed77ed639b8

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Burst Fire Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Burst Fire - Excess Attack Speed Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

max(0, 60 per 100% bonus attack speed + number of stacks - 80.832)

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

Coverage: modeled

Description signature: fe4379b92b3791f66b3dfb05787e06abdca7495d3f729e911cc256bbe99d6fd1

- championDetail: 7cd1027a42d1f7724ad1ade9a9b9516be939646cf84ed05f4effef30b11c7437
- championBin: fae04f527c7cb1bb2ba99ab6f7bf3d39163133a3e49bb5ad1e88bed77ed639b8

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Spark Surge - Lightning Rounds

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(22 / 24 / 26 / 28 / 30 + 20% AP) x (1 + (100% total critical damage - 1) x 100% total critical chance)

### Spark Surge Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

E is ready 0.5 seconds sooner

## R - Lightning Crash

Coverage: modeled

Description signature: 90e0ac984c609315625cb4557558b2f5bfdb69c3a98db943c2be8380dc246051

- championDetail: 7cd1027a42d1f7724ad1ade9a9b9516be939646cf84ed05f4effef30b11c7437
- championBin: fae04f527c7cb1bb2ba99ab6f7bf3d39163133a3e49bb5ad1e88bed77ed639b8

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Lightning Crash Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Lightning Crash Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

30%

### Lightning Crash Duration

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

abilities and fully charged attacks make it last longer
