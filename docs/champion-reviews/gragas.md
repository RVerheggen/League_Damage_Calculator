# Gragas combat review

Patch: 16.24

## P - Happy Hour

Coverage: out-of-scope

Description signature: e5e9d9db71e509f7f78d92418c2bdefb0f270bfd66cdc8fcf63f3909426343ed

- championDetail: 50fe15b1664ec1926ebdeb054a73c428841cbd58faf2641f71cedb209908eda5
- championBin: 8b9cc41fa2e36fddb69eb6a4af9b52754d4b166595b26bff663baef0119cdcb2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Happy Hour

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only restores health or mana.

## Q - Barrel Roll

Coverage: modeled

Description signature: 574ecb7adc58d78033154cf47249d2025d7655ba8f950999474a0cf5f8508c4e

- championDetail: 50fe15b1664ec1926ebdeb054a73c428841cbd58faf2641f71cedb209908eda5
- championBin: 8b9cc41fa2e36fddb69eb6a4af9b52754d4b166595b26bff663baef0119cdcb2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Barrel Roll Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Drunken Rage

Coverage: modeled

Description signature: 4b70607f31d84481e16837d5651febc9bcec8dd369124d035a1b90e436463661

- championDetail: 50fe15b1664ec1926ebdeb054a73c428841cbd58faf2641f71cedb209908eda5
- championBin: 8b9cc41fa2e36fddb69eb6a4af9b52754d4b166595b26bff663baef0119cdcb2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Drunken Rage" on the champion. All values come from the patch data.

### Drunken Rage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

20 / 50 / 80 / 110 / 140 + 70% AP + 7% target max health

### Drunken Rage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Drunken Rage" on the champion. All values come from the patch data.

10 / 14 / 18 / 22 / 26% + 4% per 100 AP less damage

## E - Body Slam

Coverage: modeled

Description signature: 97b9f0b681c73a0e181ed1683841c27ea7b67d9feb7238e91117caf4ebf8a2c8

- championDetail: 50fe15b1664ec1926ebdeb054a73c428841cbd58faf2641f71cedb209908eda5
- championBin: 8b9cc41fa2e36fddb69eb6a4af9b52754d4b166595b26bff663baef0119cdcb2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Body Slam Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Body Slam Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

E is ready sooner after a hit

## R - Explosive Cask

Coverage: modeled

Description signature: 5f6331f32b8438b3f2e5b97729760255debbf9eaba51849747a46124d01deb63

- championDetail: 50fe15b1664ec1926ebdeb054a73c428841cbd58faf2641f71cedb209908eda5
- championBin: 8b9cc41fa2e36fddb69eb6a4af9b52754d4b166595b26bff663baef0119cdcb2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Explosive Cask Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
