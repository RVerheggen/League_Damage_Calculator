# Fiora combat review

Patch: 16.24

## P - Duelist's Dance

Coverage: modeled

Description signature: dacd6d21e59ad274ea4cf8829a2ebd65c8945ebd5756fb159328e60de12260d8

- championDetail: 805f31878b47dde0eb550d85d14113fb72aa873d73c1613b465e2772250bb00f
- championBin: d3e9edbbdea11c65acf03831f7b474471134f62e305b8bdef0071f7358eebf9e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Hits a vital" on a combo step. All values come from the patch data.

### Duelist's Dance - Vital

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "Hits a vital" on a combo step. All values come from the patch data.

(3% + 4% per 100 bonus AD) target max health

## Q - Lunge

Coverage: modeled

Description signature: 7fb476c8a0f39e1b09690de8568e946459739f21813a2edffbafc11f4c0589e9

- championDetail: 805f31878b47dde0eb550d85d14113fb72aa873d73c1613b465e2772250bb00f
- championBin: d3e9edbbdea11c65acf03831f7b474471134f62e305b8bdef0071f7358eebf9e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Lunge Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Lunge Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

Q is ready sooner after a hit

## W - Riposte

Coverage: modeled

Description signature: da5cc844897b4442821ab1ab41210bdbf67bd30075f1e43b7ab0449c660ea934

- championDetail: 805f31878b47dde0eb550d85d14113fb72aa873d73c1613b465e2772250bb00f
- championBin: d3e9edbbdea11c65acf03831f7b474471134f62e305b8bdef0071f7358eebf9e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Riposte" on the champion. All values come from the patch data. Set "Riposte Hit" on the champion. All values come from the patch data.

### Riposte Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Riposte Protection

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Riposte" on the champion. All values come from the patch data.

takes no damage for 0.75 seconds

### Riposte Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Riposte Hit" on the champion. All values come from the patch data.

-25%

## E - Bladework

Coverage: modeled

Description signature: f92dd03e511b2774fe5ac8c4c5dc673cf57c6b215cf2ce308c3cf7bc70c1d8cf

- championDetail: 805f31878b47dde0eb550d85d14113fb72aa873d73c1613b465e2772250bb00f
- championBin: d3e9edbbdea11c65acf03831f7b474471134f62e305b8bdef0071f7358eebf9e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Bladework - First Attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

100% total AD

### Bladework - Second Attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

160 / 170 / 180 / 190 / 200% total AD. Bladework - Second Attack attack speed: 50 / 60 / 70 / 80 / 90%

## R - Grand Challenge

Coverage: modeled

Description signature: dd0f9d357511d7053663bdd0cf2320a44cf3f2eb331035412c02ea3af8987c6e

- championDetail: 805f31878b47dde0eb550d85d14113fb72aa873d73c1613b465e2772250bb00f
- championBin: d3e9edbbdea11c65acf03831f7b474471134f62e305b8bdef0071f7358eebf9e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Turn on "Hits a vital" for every hit on one of the four Vitals.

### Grand Challenge

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Turn on "Hits a vital" for every hit on one of the four Vitals.

Turn on "Hits a vital" for every hit on one of the four Vitals.
