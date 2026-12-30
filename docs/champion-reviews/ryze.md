# Ryze combat review

Patch: 16.24

## P - Arcane Mastery

Coverage: modeled

Description signature: d9f5c1cf3a0704040ac67ae12add4834382688d22a13feaf06f775a807665ba8

- championDetail: aa2f208ba9f90a8480d7b5f16c968632f1cd0a7f5a7e43324143b7926942f52c
- championBin: 6eb779fbe419c6eec58da436a341883d61870168da3e570f95707a1a3b80e2da

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Arcane Mastery Mana

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

10% per 100 AP

## Q - Overload

Coverage: modeled

Description signature: e461135739e8d230ddde5e035585bcca706385dc3387a0e966da40e0693c4556

- championDetail: aa2f208ba9f90a8480d7b5f16c968632f1cd0a7f5a7e43324143b7926942f52c
- championBin: 6eb779fbe419c6eec58da436a341883d61870168da3e570f95707a1a3b80e2da

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Target has Flux" on a combo step. All values come from the patch data. All values come from the patch data.

### Overload Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Flux

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Target has Flux" on a combo step. All values come from the patch data.

more damage to a target marked by Spell Flux, by the rank of Realm Warp

### Flux Damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: All values come from the patch data.

the extra share of the damage of this ability

### Overload Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

Q is ready again after W or E

## W - Rune Prison

Coverage: modeled

Description signature: e12baf734cbe5c00ceb4daa74ce3bd0f8e5ce7eb905849d30753151cb12a68fa

- championDetail: aa2f208ba9f90a8480d7b5f16c968632f1cd0a7f5a7e43324143b7926942f52c
- championBin: 6eb779fbe419c6eec58da436a341883d61870168da3e570f95707a1a3b80e2da

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Rune Prison Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Spell Flux

Coverage: modeled

Description signature: 6d24921c2ff2d55b8d19fe72d94691fea3ab4edaebee186548b320574be9a620

- championDetail: aa2f208ba9f90a8480d7b5f16c968632f1cd0a7f5a7e43324143b7926942f52c
- championBin: 6eb779fbe419c6eec58da436a341883d61870168da3e570f95707a1a3b80e2da

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Spell Flux Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Realm Warp

Coverage: out-of-scope

Description signature: 3f3bfe03262d5e27c938a9e9b72a1bdbd4b956bdb6420199ae3ed1b2451f48d0

- championDetail: aa2f208ba9f90a8480d7b5f16c968632f1cd0a7f5a7e43324143b7926942f52c
- championBin: 6eb779fbe419c6eec58da436a341883d61870168da3e570f95707a1a3b80e2da

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Realm Warp

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Passive: Overload damage bonus against targets with Flux increased to %. Active: Ryze opens a portal to another location. After seconds, all allies near the portal are teleported to that location.
