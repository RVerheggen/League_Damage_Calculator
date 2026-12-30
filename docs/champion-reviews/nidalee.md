# Nidalee combat review

Patch: 16.24

## P - Prowl

Coverage: out-of-scope

Description signature: 4a15200b9fa6a5651776d44286d0e2429eb39fdbc3c99720ad65c26b8d0daf32

- championDetail: 2f2fcf5d92cca858c449ffb4c4bac0cbec187a25b26ad9c70d2e2407eabd3cac
- championBin: 7b8429142bf5d9c870fde1b63704eb34a578f93e749095c6d89712f88afd6a4f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Prowl

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only changes move speed or range.

## Q - Javelin Toss / Takedown

Coverage: modeled

Description signature: 217d5c787205221fbdcc4af80d184656052b93668464706dd70240368210c73c

- championDetail: 2f2fcf5d92cca858c449ffb4c4bac0cbec187a25b26ad9c70d2e2407eabd3cac
- championBin: 7b8429142bf5d9c870fde1b63704eb34a578f93e749095c6d89712f88afd6a4f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Javelin Toss / Takedown Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Target Hunted

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

Takedown deals more damage

### Javelin Toss / Takedown - Takedown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

(5 / 30 / 55 / 80 + 75% total AD + 40% AP to (5 / 30 / 55 / 80 + 75% total AD + 40% AP) x 2 / 2.25 / 2.5 / 2.75 / 3 by target missing health) x (max(1, number of stacks)) + (critical strike multiplier - 1) x 100% total AD

### Target Hunted Over

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

the bonus ends with the attack

## W - Bushwhack / Pounce

Coverage: modeled

Description signature: 6fec5f87fda00a1d7b48b52aff091614864cbf06f3881ccd08ba876084300a71

- championDetail: 2f2fcf5d92cca858c449ffb4c4bac0cbec187a25b26ad9c70d2e2407eabd3cac
- championBin: 7b8429142bf5d9c870fde1b63704eb34a578f93e749095c6d89712f88afd6a4f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Bushwhack / Pounce Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Primal Surge / Swipe

Coverage: out-of-scope

Description signature: 0f7016f5cfdcc824516ae9e64b5f51fcafdd7f82fc5e7aacc62487263c98cac3

- championDetail: 2f2fcf5d92cca858c449ffb4c4bac0cbec187a25b26ad9c70d2e2407eabd3cac
- championBin: 7b8429142bf5d9c870fde1b63704eb34a578f93e749095c6d89712f88afd6a4f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Primal Surge / Swipe

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Human Form: Nidalee restores Health increased up to based on missing Health and grants them % Attack Speed for seconds.

## R - Aspect Of The Cougar

Coverage: modeled

Description signature: d66ca58be08cdf44ad5a6ecfb281fcbef6652964e5d99a8ba1cdcb0a983136b8

- championDetail: 2f2fcf5d92cca858c449ffb4c4bac0cbec187a25b26ad9c70d2e2407eabd3cac
- championBin: 7b8429142bf5d9c870fde1b63704eb34a578f93e749095c6d89712f88afd6a4f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. It only changes form.

### Aspect Of The Cougar Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

R is ready again after a hit with Q or W

### Aspect Of The Cougar

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only changes form.
