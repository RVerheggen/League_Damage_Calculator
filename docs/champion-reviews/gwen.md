# Gwen combat review

Patch: 16.24

## P - A Thousand Cuts

Coverage: modeled

Description signature: 06a092b79785a7af2c9dc69548f8cb9ced3464e40b26b1a1a8be77ecf83a8a8d

- championDetail: e92ff0ff4d5e4c0a23beb126b0b49493cf36bbfa116d9d3bac381eaf312b9a5d
- championBin: 51f8db6d7fde5277f72c33067ad17f158beaf9f865911f3bbd2e8610b9fb1a68

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### A Thousand Cuts

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(1% + 0.6% per 100 AP) target max health

## Q - Snip Snip!

Coverage: modeled

Description signature: 33658a397c9e4a4cee02c2501172f232ec8a0b9d8abd3fe4852f0134bd943899

- championDetail: e92ff0ff4d5e4c0a23beb126b0b49493cf36bbfa116d9d3bac381eaf312b9a5d
- championBin: 51f8db6d7fde5277f72c33067ad17f158beaf9f865911f3bbd2e8610b9fb1a68

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Snip Snip! Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Snip Snip! - A Thousand Cuts

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(1 + 0.6% AP) x (number of snips + 1) x 100% target max health x 0.01

## W - Hallowed Mist

Coverage: modeled

Description signature: 69e7c630ed21c2ef030f92869d52f5588eb8b90104d0eb302b12d24c68d88ce0

- championDetail: e92ff0ff4d5e4c0a23beb126b0b49493cf36bbfa116d9d3bac381eaf312b9a5d
- championBin: 51f8db6d7fde5277f72c33067ad17f158beaf9f865911f3bbd2e8610b9fb1a68

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Hallowed Mist" on the champion. All values come from the patch data.

### Hallowed Mist Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Hallowed Mist" on the champion. All values come from the patch data.

22 / 24 / 26 / 28 / 30 + 7% AP

### Hallowed Mist Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Hallowed Mist" on the champion. All values come from the patch data.

22 / 24 / 26 / 28 / 30 + 7% AP

## E - Skip 'n Slash

Coverage: modeled

Description signature: ae74346634f9440cb03c1cb67976a0d49e5d8329d359a59c77de210626467e6a

- championDetail: e92ff0ff4d5e4c0a23beb126b0b49493cf36bbfa116d9d3bac381eaf312b9a5d
- championBin: 51f8db6d7fde5277f72c33067ad17f158beaf9f865911f3bbd2e8610b9fb1a68

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Skip 'n Slash applies its four-second attack-speed and magic on-hit buffs, and the first successful attack refunds the patch-ranked share of E's total cooldown. Dash, range, and attack-timer reset behavior are outside manually timed damage.

### Skip 'n Slash On-Hit

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: timed-on-hit
- Reason: Compiled by the reusable timed-on-hit template.

Successful basic attacks during the four-second buff add 15 plus 20% AP magic damage.

Formula bindings: GwenE.OnHitDamage

Value bindings: GwenE.BuffDuration

### Skip 'n Slash Attack Speed

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Compiled as a dynamic timed stat modifier.

Casting E grants rank-based attack speed for four seconds.

Formula bindings: GwenE.BonusAttackSpeed

### Skip 'n Slash Cooldown Refund

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: Compiled as a one-use cooldown operation.

The first successful basic attack during the buff reduces E's remaining cooldown by a rank-based share of its total cooldown.

Value bindings: GwenE.CDRefund

### Dash, Range, And Attack Reset

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: Movement, range, and attack-timer automation do not change a manually timed successful hit.

E dashes, resets the basic-attack timer, and grants attack range.

## R - Needlework

Coverage: modeled

Description signature: 081694781294595f2aefcd578f838ccaaedb4e20cce10ba2b1964c205df8ac07

- championDetail: e92ff0ff4d5e4c0a23beb126b0b49493cf36bbfa116d9d3bac381eaf312b9a5d
- championBin: 51f8db6d7fde5277f72c33067ad17f158beaf9f865911f3bbd2e8610b9fb1a68

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Needlework Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Needlework - A Thousand Cuts

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(1% + 0.6% per 100 AP) target max health

### Needlework - A Thousand Cuts

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(3% + 1.8% per 100 AP) target max health

### Needlework - A Thousand Cuts

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

(5% + 3% per 100 AP) target max health
