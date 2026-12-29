# Pantheon combat review

Patch: 16.24

## P - Mortal Will

Coverage: modeled

Description signature: 54c28397ffbfe4392dd6f3e13328e8f68615d127b26db1ba2b8ca930ef884ec6

- championDetail: 07b025a8194cf39843e29fb1ac604307321485f4f8f15711e7ec7822d7b64817
- championBin: 9ce82a3a35b11cf21df196971523596d54ad9b2e956d215eab78bd53b93f17d5

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. This does not change the damage of a combo.

### Mortal Will

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

every five attacks or abilities empower the next basic ability. Comet Spear deals more damage, and Shield Vault makes the next attack strike three times

### Mortal Will

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The empowered Aegis Assault only gives Pantheon armor, magic resist and move speed.

## Q - Comet Spear

Coverage: partial

Description signature: ef03d00e958df42e0049182c7ae0b50c6f984cebb2ef3b7918f2b64149e2691b

- championDetail: 07b025a8194cf39843e29fb1ac604307321485f4f8f15711e7ec7822d7b64817
- championBin: 9ce82a3a35b11cf21df196971523596d54ad9b2e956d215eab78bd53b93f17d5

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: cooldown changes.

### Comet Spear Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Comet Spear Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:80:Q:review-required
- Reason: Not included yet: Also open: cooldown changes.

Also open: cooldown changes.

## W - Shield Vault

Coverage: modeled

Description signature: dbcad7244abf6b74a357a21c222424607fa77fa1e1e3d9ed7cffd6c13f3a297c

- championDetail: 07b025a8194cf39843e29fb1ac604307321485f4f8f15711e7ec7822d7b64817
- championBin: 9ce82a3a35b11cf21df196971523596d54ad9b2e956d215eab78bd53b93f17d5

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Shield Vault Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Aegis Assault

Coverage: partial

Description signature: 46ff1695fbb23200527dc64cab49e78472f8aae75320e0d5edd0b7b646c58922

- championDetail: 07b025a8194cf39843e29fb1ac604307321485f4f8f15711e7ec7822d7b64817
- championBin: 9ce82a3a35b11cf21df196971523596d54ad9b2e956d215eab78bd53b93f17d5

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: changes to armor or magic resist, the shield.

### Aegis Assault Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Aegis Assault Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:80:E:review-required
- Reason: Not included yet: Also open: changes to armor or magic resist, the shield.

Also open: changes to armor or magic resist, the shield.

## R - Grand Starfall

Coverage: partial

Description signature: 0e5e90ad516c81a65000058688f5c2b131409be1dbace233a00273d4a4219e51

- championDetail: 07b025a8194cf39843e29fb1ac604307321485f4f8f15711e7ec7822d7b64817
- championBin: 9ce82a3a35b11cf21df196971523596d54ad9b2e956d215eab78bd53b93f17d5

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: its passive part, changes to armor or magic resist.

### Grand Starfall Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Grand Starfall Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:80:R:review-required
- Reason: Not included yet: Also open: its passive part, changes to armor or magic resist.

Also open: its passive part, changes to armor or magic resist.
