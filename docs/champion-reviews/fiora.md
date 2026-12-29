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

Coverage: partial

Description signature: 7fb476c8a0f39e1b09690de8568e946459739f21813a2edffbafc11f4c0589e9

- championDetail: 805f31878b47dde0eb550d85d14113fb72aa873d73c1613b465e2772250bb00f
- championBin: d3e9edbbdea11c65acf03831f7b474471134f62e305b8bdef0071f7358eebf9e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

### Lunge Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Lunge Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: cooldown-modifier
- Reason: The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

Fiora lunges in a direction and stabs the closest enemy, ward, or structure, dealing physical damage. The strike will prioritize Vitals and enemies it will kill. If Fiora strikes an enemy, this Ability's Cooldown is reduced by %.

## W - Riposte

Coverage: partial

Description signature: da5cc844897b4442821ab1ab41210bdbf67bd30075f1e43b7ab0449c660ea934

- championDetail: 805f31878b47dde0eb550d85d14113fb72aa873d73c1613b465e2772250bb00f
- championBin: d3e9edbbdea11c65acf03831f7b474471134f62e305b8bdef0071f7358eebf9e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

### Riposte Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Riposte Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-stat-modifier
- Reason: The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

Fiora parries all incoming damage, disables, and negative effects for seconds, then stabs. The stab deals magic damage to the first champion hit and Slows Move Speed by % and Attack Speed by % for seconds. If Fiora parries an Immobilizing effect, the stabbed enemy is Stunned rather than Slowed.

## E - Bladework

Coverage: unsupported

Description signature: f92dd03e511b2774fe5ac8c4c5dc673cf57c6b215cf2ce308c3cf7bc70c1d8cf

- championDetail: 805f31878b47dde0eb550d85d14113fb72aa873d73c1613b465e2772250bb00f
- championBin: d3e9edbbdea11c65acf03831f7b474471134f62e305b8bdef0071f7358eebf9e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The next two attacks have distinct first and second outcomes. The source is assigned to the limited-attack-state family, but a complete reviewed binding has not been compiled yet.

### Bladework Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: limited-attack-state
- Reason: The next two attacks have distinct first and second outcomes. The source is assigned to the limited-attack-state family, but a complete reviewed binding has not been compiled yet.

Fiora gains % Attack Speed for her next two Attacks. The first Attack Slows by % for second. The second Attack always critically strikes for % damage.

## R - Grand Challenge

Coverage: unsupported

Description signature: dd0f9d357511d7053663bdd0cf2320a44cf3f2eb331035412c02ea3af8987c6e

- championDetail: 805f31878b47dde0eb550d85d14113fb72aa873d73c1613b465e2772250bb00f
- championBin: d3e9edbbdea11c65acf03831f7b474471134f62e305b8bdef0071f7358eebf9e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

### Grand Challenge Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: scheduled-damage
- Reason: The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

Passive: Duelist's Dance Move Speed bonus is increased to %. Active: Fiora reveals all four Vitals on a champion for a max of max Health true damage and gains Duelist's Dance's Move Speed bonus while near the target. If Fiora strikes all four Vitals within seconds or if the target dies after she has hit at least one, Fiora restores Health per second to surrounding allied champions for seconds.
