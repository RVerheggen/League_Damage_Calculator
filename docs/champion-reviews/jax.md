# Jax combat review

Patch: 16.24

## P - Relentless Assault

Coverage: modeled

Description signature: 8096ca40d2973ae2146f15473fd43d5c2bef3efe07fe14b0f4cec6b3b9bf89da

- championDetail: 407090f2302ccd1cf06e6699aa2dfa5c8336558dcb1aaf3f5f28973fddfa2b49
- championBin: e061b6e345ec3432b69ee86ccc2e5452bd87d51ba4c14f50fcd868b50a1e9b20

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Relentless Assault Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

5% to 12.5% by level per stack, up to 8

## Q - Leap Strike

Coverage: modeled

Description signature: 8b6d1bd4089a46791943c6c337842b060ca273c3d87dd99f8f73505b41f180fe

- championDetail: 407090f2302ccd1cf06e6699aa2dfa5c8336558dcb1aaf3f5f28973fddfa2b49
- championBin: e061b6e345ec3432b69ee86ccc2e5452bd87d51ba4c14f50fcd868b50a1e9b20

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Leap Strike Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Empower

Coverage: modeled

Description signature: 20f2bb77c7b700a39394b066678c408664bfb97fadfdbf8d973c53ee66728382

- championDetail: 407090f2302ccd1cf06e6699aa2dfa5c8336558dcb1aaf3f5f28973fddfa2b49
- championBin: e061b6e345ec3432b69ee86ccc2e5452bd87d51ba4c14f50fcd868b50a1e9b20

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Empower is compiled as a timed single-use empowered attack.

### Empower

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: arm-next-hit
- Reason: Compiled by the reusable arm-next-hit template.

Arms the next qualifying hit for 10 seconds.

## E - Counter Strike

Coverage: modeled

Description signature: 2a4ba93a3872182f966e2bba39743eab1758b80030fb3ccf7a307d4c7ec1da92

- championDetail: 407090f2302ccd1cf06e6699aa2dfa5c8336558dcb1aaf3f5f28973fddfa2b49
- championBin: e061b6e345ec3432b69ee86ccc2e5452bd87d51ba4c14f50fcd868b50a1e9b20

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Counter Strike" on the champion. All values come from the patch data. Set "Counter Strike Against Areas" on the champion. All values come from the patch data.

### Counter Strike Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Counter Strike Dodge

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Counter Strike" on the champion. All values come from the patch data.

attacks deal no damage

### Counter Strike

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Counter Strike Against Areas" on the champion. All values come from the patch data.

25% less damage

## R - Grandmaster-at-Arms

Coverage: modeled

Description signature: 356c7cdfaf721225c1c03a5c7bc5d1b1197e51e477c903ee532163c60d8e634f

- championDetail: 407090f2302ccd1cf06e6699aa2dfa5c8336558dcb1aaf3f5f28973fddfa2b49
- championBin: e061b6e345ec3432b69ee86ccc2e5452bd87d51ba4c14f50fcd868b50a1e9b20

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data. Set "Grandmaster-at-Arms" on the champion. All values come from the patch data.

### Grandmaster-at-Arms Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Grandmaster-at-Arms Active

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

every second attack counts instead of every third

### Grandmaster-at-Arms

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

75 / 130 / 185 / 240 / 295 + 60% AP

### Grandmaster-at-Arms - Active

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

75 / 130 / 185 / 240 / 295 + 60% AP

### Grandmaster-at-Arms Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Grandmaster-at-Arms" on the champion. All values come from the patch data.

45 / 60 / 75 / 90 / 105 + 40% bonus AD

### Grandmaster-at-Arms Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Grandmaster-at-Arms" on the champion. All values come from the patch data.

27 / 36 / 45 / 54 / 63 + 24% bonus AD
