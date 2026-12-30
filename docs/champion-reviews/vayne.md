# Vayne combat review

Patch: 16.24

## P - Night Hunter

Coverage: out-of-scope

Description signature: aec91321f64ca736df2f50e971c8e2028f2c976917bd6e34dfa603e132584cce

- championDetail: 0a207eea1e132745c276cfe517e442e6c0390634414c705bfe31b4e92407bb33
- championBin: 61de21db34e7ec0a696e7be061de3d45adf8880c3cfee87b323845234c1c5331

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Move speed does not change the damage of a combo.

### Night Hunter Movement

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: Move speed does not change the damage of a combo.

Move speed does not change the damage of a combo.

## Q - Tumble

Coverage: modeled

Description signature: 86951d26661bd77d1a6946a415d1f0e2f56bbce0d7be778611ba956b29ef0e98

- championDetail: 0a207eea1e132745c276cfe517e442e6c0390634414c705bfe31b4e92407bb33
- championBin: 61de21db34e7ec0a696e7be061de3d45adf8880c3cfee87b323845234c1c5331

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The next basic attack within three seconds deals the bonus damage.

### Tumble Next Attack

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: arm-next-hit
- Reason: Compiled by the generic arm-next-hit template.

A three-second single-use empowered attack that survives misses and cannot critically strike.

Formula bindings: VayneQ.AttackDamageRatio, VayneQ.APRatio

Value bindings: VayneQ.BuffDuration

## W - Silver Bolts

Coverage: modeled

Description signature: 9b34954220a5922299025a882c8a16c4196eb54b860af14ecab2322325bd396d

- championDetail: 0a207eea1e132745c276cfe517e442e6c0390634414c705bfe31b4e92407bb33
- championBin: 61de21db34e7ec0a696e7be061de3d45adf8880c3cfee87b323845234c1c5331

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every third hit on the same target deals the true damage.

### Silver Bolts

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: Every third hit on the same target deals the damage.

Basic attacks and Condemn add an expiring per-target stack. At three stacks, all stacks are consumed for true damage.

Formula bindings: VayneW.SilverBoltsDamage

Value bindings: VayneW.StackDuration, VayneW.MaxStacks

## E - Condemn

Coverage: modeled

Description signature: b94e11992b7c3116a4a84d85321ab5a0e9d5fdcd742c6aacd2de5bfc7e80911c

- championDetail: 0a207eea1e132745c276cfe517e442e6c0390634414c705bfe31b4e92407bb33
- championBin: 61de21db34e7ec0a696e7be061de3d45adf8880c3cfee87b323845234c1c5331

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The damage, the extra damage against a wall and the Silver Bolts stack are included.

### Condemn

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The primary packet is generic and the terrain child packet is declarative.

Physical damage applies one Silver Bolts stack. Terrain collision adds a separate bonus packet.

Formula bindings: VayneE.TotalDamage

## R - Final Hour

Coverage: modeled

Description signature: 1952b9c2455039d8461300a77109f51d1c23326962dd64faa0bf557bc24c61a4

- championDetail: 0a207eea1e132745c276cfe517e442e6c0390634414c705bfe31b4e92407bb33
- championBin: 61de21db34e7ec0a696e7be061de3d45adf8880c3cfee87b323845234c1c5331

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The attack damage and the shorter Tumble cooldown are included while Final Hour lasts.

### Final Hour Attack Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Compiled as timed state and a dynamic stat modifier.

Grants rank-based attack damage for 8 / 10 / 12 seconds.

### Tumble Cooldown

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: Compiled as a conditional remaining-cooldown modifier.

Tumble cooldown is reduced while Final Hour is active.

### Movement And Invisibility

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: Movement and visibility are outside scope.

Movement speed and invisibility do not alter supported damage state.
