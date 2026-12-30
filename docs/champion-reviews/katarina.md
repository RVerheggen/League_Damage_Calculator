# Katarina combat review

Patch: 16.24

## P - Voracity

Coverage: modeled

Description signature: b022d04406fde585bf47e710c2a36ec1e88d6062985affc8cd2d0e33c86c1fc3

- championDetail: ff9a6b299e65110f95149014cd01a13a8e002d2df2dfb17799749abf2b9b19d2
- championBin: d7b3f80357f34a92a66e6d79542ee22588d7de731acb11b8b74a8a48e6f61502

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Picks up a dagger" on a combo step. All values come from the patch data.

### Voracity - Dagger

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "Picks up a dagger" on a combo step. All values come from the patch data.

68.185 to 240.015 by level + 60% bonus AD + (0.7 to 1 by level) x 100% AP

## Q - Bouncing Blade

Coverage: modeled

Description signature: 2734e916ca2b25916eb74dfa61d1ad11da4ca869b7fd832ee75006173a2af601

- championDetail: ff9a6b299e65110f95149014cd01a13a8e002d2df2dfb17799749abf2b9b19d2
- championBin: d7b3f80357f34a92a66e6d79542ee22588d7de731acb11b8b74a8a48e6f61502

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Bouncing Blade Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Preparation

Coverage: out-of-scope

Description signature: c5669d3d277251234185c3dbf64c13fe6f9861b358ae6b7609d6be8c2ee50c4e

- championDetail: ff9a6b299e65110f95149014cd01a13a8e002d2df2dfb17799749abf2b9b19d2
- championBin: d7b3f80357f34a92a66e6d79542ee22588d7de731acb11b8b74a8a48e6f61502

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Preparation

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Katarina tosses a Dagger into the air and gains % Move Speed decaying over seconds.

## E - Shunpo

Coverage: modeled

Description signature: b934b28fe299e3fcf556f0ca114c73e3f6dadbb3ec5e525f0364071142c3318a

- championDetail: ff9a6b299e65110f95149014cd01a13a8e002d2df2dfb17799749abf2b9b19d2
- championBin: d7b3f80357f34a92a66e6d79542ee22588d7de731acb11b8b74a8a48e6f61502

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Shunpo Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Shunpo Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

E is ready much sooner after picking up a dagger

## R - Death Lotus

Coverage: modeled

Description signature: 0750df0ae0fb632b98c84818e121e59b876a91f4811cc0172ee5c80f588aaf7f

- championDetail: ff9a6b299e65110f95149014cd01a13a8e002d2df2dfb17799749abf2b9b19d2
- championBin: d7b3f80357f34a92a66e6d79542ee22588d7de731acb11b8b74a8a48e6f61502

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Death Lotus Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Wounds

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

40% less healing for 3 seconds after every dagger
