# Vi combat review

Patch: 16.24

## P - Blast Shield

Coverage: out-of-scope

Description signature: 158914b7d1d7ff821102e0f8ca90eceee10a9f3ca575ef66faf17bbc6efa5596

- championDetail: 7175a482c100e59b847518430226131cac53f83f9b3120426198fd8f1996e906
- championBin: 9216aaa22032f18b068e0b65254bceb2ef6914ae895ab4bbc8721d9042640dff

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Blast Shield

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The shield protects the champion who is attacking, and the target does not hit back.

## Q - Vault Breaker

Coverage: modeled

Description signature: 6894ebea53b807f683d4789ff1ce0e97472f97af834d588c669ca498f136862d

- championDetail: 7175a482c100e59b847518430226131cac53f83f9b3120426198fd8f1996e906
- championBin: 9216aaa22032f18b068e0b65254bceb2ef6914ae895ab4bbc8721d9042640dff

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Vault Breaker Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Denting Blows

Coverage: modeled

Description signature: b90a729efbcefc752d302f4a0783242b8d5d7d38d38af8380ff3428e4f44f100

- championDetail: 7175a482c100e59b847518430226131cac53f83f9b3120426198fd8f1996e906
- championBin: 9216aaa22032f18b068e0b65254bceb2ef6914ae895ab4bbc8721d9042640dff

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Denting Blows

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

(4 / 5 / 6 / 7 / 8% + 3.5% per 100 bonus AD) target max health

### Denting Blows Armor Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

20%

### Denting Blows Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

30 / 35 / 40 / 45 / 50%

## E - Relentless Force

Coverage: partial

Description signature: 9e77c00844a6f7cd6f1cbe3e6a8564766ab34e6c7f9db3ea4c7da53358e97ea0

- championDetail: 7175a482c100e59b847518430226131cac53f83f9b3120426198fd8f1996e906
- championBin: 9216aaa22032f18b068e0b65254bceb2ef6914ae895ab4bbc8721d9042640dff

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Not included yet: It is not certain how much a critical strike adds to its extra damage. It is counted without.

### Relentless Force

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

10 / 35 / 60 / 85 / 110 + 10% total AD + 100% AP

### Relentless Force Other Effects

- Relevance: both
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:254:E:review-required
- Reason: Not included yet: It is not certain how much a critical strike adds to its extra damage. It is counted without.

It is not certain how much a critical strike adds to its extra damage. It is counted without.

## R - Cease and Desist

Coverage: modeled

Description signature: 006ec68b84472769434a57fe6480ced158c379c66690d0b961f29363bf9cf3ee

- championDetail: 7175a482c100e59b847518430226131cac53f83f9b3120426198fd8f1996e906
- championBin: 9216aaa22032f18b068e0b65254bceb2ef6914ae895ab4bbc8721d9042640dff

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Cease and Desist Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
