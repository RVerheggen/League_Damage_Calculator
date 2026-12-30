# Olaf combat review

Patch: 16.24

## P - Berserker Rage

Coverage: modeled

Description signature: 818ec71598af62843a63df43e3606446619687bf0dfaf814a9cb41b78eed9f43

- championDetail: 5bc268a33c84ea510859b48ec060fa292b233538ca258f11d2380605757e420d
- championBin: e9c60b142018bd1254835e71c18b0d14c703662cee093f0a2296b5ef609eaedd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Berserker Rage Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

(0.5 to 1 by level) x (min(1, 142.857% missing health share)) x 100%

## Q - Undertow

Coverage: partial

Description signature: 6a047d5fb1707c28b87068ec203bd68994f9226afe0b1554542f9061a87a628a

- championDetail: 5bc268a33c84ea510859b48ec060fa292b233538ca258f11d2380605757e420d
- championBin: e9c60b142018bd1254835e71c18b0d14c703662cee093f0a2296b5ef609eaedd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: It is not certain whether the lower resistance already counts for this hit. It counts after it. The shorter cooldown after picking up the axe is not included. All values come from the patch data.

### Undertow Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Undertow Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:2:Q:review-required
- Reason: Not included yet: It is not certain whether the lower resistance already counts for this hit. It counts after it. The shorter cooldown after picking up the axe is not included.

It is not certain whether the lower resistance already counts for this hit. It counts after it. The shorter cooldown after picking up the axe is not included.

### Undertow Armor Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

20%

## W - Tough It Out

Coverage: modeled

Description signature: 14bbd4b6b007cc71da30658dde3c6d68a0f019b7009ca8510088a1e3cdfdbe06

- championDetail: 5bc268a33c84ea510859b48ec060fa292b233538ca258f11d2380605757e420d
- championBin: e9c60b142018bd1254835e71c18b0d14c703662cee093f0a2296b5ef609eaedd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Tough It Out" on the champion. All values come from the patch data.

### Tough It Out Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

40 / 50 / 60 / 70 / 80%

### Tough It Out Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Tough It Out" on the champion. All values come from the patch data.

min(10 / 40 / 70 / 100 / 130 + 12.25% total health, 10 / 40 / 70 / 100 / 130 + (100% total health) x 100% missing health share x 0.175)

## E - Reckless Swing

Coverage: modeled

Description signature: 7c410994b019c34c7d8c701df73d628cb0c1146593713aa84719feae102090d1

- championDetail: 5bc268a33c84ea510859b48ec060fa292b233538ca258f11d2380605757e420d
- championBin: e9c60b142018bd1254835e71c18b0d14c703662cee093f0a2296b5ef609eaedd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Reckless Swing Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Reckless Swing Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

E is ready 1 seconds sooner

## R - Ragnarok

Coverage: modeled

Description signature: b93dda4b42daf366b13329dfca5ee7f0819b929596a14bdc52b86f44e3afa0c6

- championDetail: 5bc268a33c84ea510859b48ec060fa292b233538ca258f11d2380605757e420d
- championBin: e9c60b142018bd1254835e71c18b0d14c703662cee093f0a2296b5ef609eaedd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Ragnarok passive defenses, active attack damage, expiry, and extensions use generic state and stat operations.

### Ragnarok Passive

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Applied at scenario start from rank data.

An invested ultimate rank grants armor and magic resistance.

### Ragnarok Active

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Compiled as timed state, dynamic attack damage, and state extension.

The cast grants attack damage for three seconds and qualifying hits extend the active state.

### Crowd Control And Movement

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: Control immunity and movement are outside scope.

Crowd-control immunity and movement speed do not change the supported damage result.
