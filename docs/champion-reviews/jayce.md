# Jayce combat review

Patch: 16.24

## P - Hextech Capacitor

Coverage: out-of-scope

Description signature: cfe4e986c7b1368ae1e0ecce4dd3bc1388d33f09a3ce5c8db9a3a5bcfebaa61b

- championDetail: 5dba7ebd519608605b99c654e15cf4b2028dcf1bcd84dd738be7819e48f26bbd
- championBin: a0e43165c6a27024e2286a14685cf953a8c331320f866861e1cb2fd8fa17cf51

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Hextech Capacitor

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only changes move speed or range.

## Q - To the Skies! / Shock Blast

Coverage: modeled

Description signature: bfe42e9a60d940b24a8f5922944a817a1d35e4173f151c6f3cb4abba71b5c8df

- championDetail: 5dba7ebd519608605b99c654e15cf4b2028dcf1bcd84dd738be7819e48f26bbd
- championBin: a0e43165c6a27024e2286a14685cf953a8c331320f866861e1cb2fd8fa17cf51

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### To the Skies! / Shock Blast Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Lightning Field / Hyper Charge

Coverage: modeled

Description signature: af2ae609f49f6d8a784ed04021cf62eb8994a228c1abaa0f7e4548290bba8263

- championDetail: 5dba7ebd519608605b99c654e15cf4b2028dcf1bcd84dd738be7819e48f26bbd
- championBin: a0e43165c6a27024e2286a14685cf953a8c331320f866861e1cb2fd8fa17cf51

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Lightning Field / Hyper Charge Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Lightning Field / Hyper Charge - Hyper Charge

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

70 / 78 / 86 / 94 / 102% total AD. Lightning Field / Hyper Charge - Hyper Charge attack speed: 360%

## E - Thundering Blow / Acceleration Gate

Coverage: modeled

Description signature: a54a4983d8d011b534d082f65d66464191fc766dc16c6568a969c3b7ab47f7ec

- championDetail: 5dba7ebd519608605b99c654e15cf4b2028dcf1bcd84dd738be7819e48f26bbd
- championBin: a0e43165c6a27024e2286a14685cf953a8c331320f866861e1cb2fd8fa17cf51

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Thundering Blow / Acceleration Gate Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Mercury Cannon / Mercury Hammer

Coverage: partial

Description signature: 870753385b26f5a0c4f23c81f440aa1fc8d9d155b290458ace47d03c71e2c3e0

- championDetail: 5dba7ebd519608605b99c654e15cf4b2028dcf1bcd84dd738be7819e48f26bbd
- championBin: a0e43165c6a27024e2286a14685cf953a8c331320f866861e1cb2fd8fa17cf51

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: It is not certain whether the lower resistances of Cannon Stance already count for the attack that causes them. They count after it. All values come from the patch data. Set "Hammer Stance" on the champion. All values come from the patch data.

### Mercury Cannon / Mercury Hammer Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Mercury Cannon / Mercury Hammer Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:126:R:review-required
- Reason: Not included yet: It is not certain whether the lower resistances of Cannon Stance already count for the attack that causes them. They count after it.

It is not certain whether the lower resistances of Cannon Stance already count for the attack that causes them. They count after it.

### Mercury Cannon / Mercury Hammer Resistance Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

the next attack in Cannon Stance lowers armor and magic resist

### Mercury Cannon / Mercury Hammer - Hammer Stance

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

25 to 130 by level + 30% bonus AD

### Mercury Cannon / Mercury Hammer Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Hammer Stance" on the champion. All values come from the patch data.

5 to 26 by level + 7.5% bonus AD

### Mercury Cannon / Mercury Hammer Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Hammer Stance" on the champion. All values come from the patch data.

5 to 26 by level + 7.5% bonus AD
