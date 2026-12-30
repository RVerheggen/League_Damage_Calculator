# Pantheon combat review

Patch: 16.24

## P - Mortal Will

Coverage: modeled

Description signature: 54c28397ffbfe4392dd6f3e13328e8f68615d127b26db1ba2b8ca930ef884ec6

- championDetail: 07b025a8194cf39843e29fb1ac604307321485f4f8f15711e7ec7822d7b64817
- championBin: 9ce82a3a35b11cf21df196971523596d54ad9b2e956d215eab78bd53b93f17d5

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Turn on "Aegis Assault With Mortal Will" for the armor and magic resist of the empowered version.

### Mortal Will

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

every five attacks or abilities empower the next basic ability. Comet Spear deals more damage, and Shield Vault makes the next attack strike three times

### Mortal Will

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Turn on "Aegis Assault With Mortal Will" for the armor and magic resist of the empowered version.

Turn on "Aegis Assault With Mortal Will" for the armor and magic resist of the empowered version.

## Q - Comet Spear

Coverage: modeled

Description signature: ef03d00e958df42e0049182c7ae0b50c6f984cebb2ef3b7918f2b64149e2691b

- championDetail: 07b025a8194cf39843e29fb1ac604307321485f4f8f15711e7ec7822d7b64817
- championBin: 9ce82a3a35b11cf21df196971523596d54ad9b2e956d215eab78bd53b93f17d5

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Comet Spear Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Comet Spear Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

Q is ready 60% of the cooldown sooner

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

Coverage: modeled

Description signature: 46ff1695fbb23200527dc64cab49e78472f8aae75320e0d5edd0b7b646c58922

- championDetail: 07b025a8194cf39843e29fb1ac604307321485f4f8f15711e7ec7822d7b64817
- championBin: 9ce82a3a35b11cf21df196971523596d54ad9b2e956d215eab78bd53b93f17d5

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Aegis Assault" on the champion. All values come from the patch data. Set "Aegis Assault With Mortal Will" on the champion. All values come from the patch data.

### Aegis Assault Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Aegis Assault

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Aegis Assault" on the champion. All values come from the patch data.

100% less damage

### Aegis Assault Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Aegis Assault With Mortal Will" on the champion. All values come from the patch data.

5 to 30 by level + 2.5% bonus health

### Aegis Assault Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Aegis Assault With Mortal Will" on the champion. All values come from the patch data.

5 to 30 by level + 2.5% bonus health

## R - Grand Starfall

Coverage: modeled

Description signature: 0e5e90ad516c81a65000058688f5c2b131409be1dbace233a00273d4a4219e51

- championDetail: 07b025a8194cf39843e29fb1ac604307321485f4f8f15711e7ec7822d7b64817
- championBin: 9ce82a3a35b11cf21df196971523596d54ad9b2e956d215eab78bd53b93f17d5

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data. Landing readies Mortal Will for the next basic ability.

### Grand Starfall Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Grand Starfall Armor penetration

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

10 / 20 / 30 / 40 / 50%

### Grand Starfall

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Landing readies Mortal Will for the next basic ability.

Landing readies Mortal Will for the next basic ability.
