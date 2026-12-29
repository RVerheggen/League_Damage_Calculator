# Yuumi combat review

Patch: 16.24

## P - Feline Friendship

Coverage: out-of-scope

Description signature: 4d897c90671c022ff5fb10a8d7ae7917d97af4c86a3edbd7f250ac40951a361f

- championDetail: c49830352dc2f2a159833711b42a3d896842519c0df10525cda19819ec884cf7
- championBin: d3aa73491f9e9006b4e1dcf58d93a1a78f7ffc80afeabddc5ea31789bd2bc606

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Feline Friendship

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Periodically, when Yuumi strikes a champion with an attack or ability, she restores health to herself and the next ally she Attaches to. While Attached, Yuumi generates a special bond with her allies. The ally with the strongest bond enhances Yuumi's abilities while she is Attached to them.

## Q - Prowling Projectile

Coverage: partial

Description signature: 6bf95b13e2eed5564757865d30f866c1d062295547c255b390e486a80dafd463

- championDetail: c49830352dc2f2a159833711b42a3d896842519c0df10525cda19819ec884cf7
- championBin: d3aa73491f9e9006b4e1dcf58d93a1a78f7ffc80afeabddc5ea31789bd2bc606

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: critical strikes.

### Prowling Projectile Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Prowling Projectile Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:350:Q:review-required
- Reason: Not included yet: Also open: critical strikes.

Also open: critical strikes.

## W - You and Me!

Coverage: unsupported

Description signature: d541ee3ca14f06cd3fb96fc9b5bb861744c40ef8ca392757f62dbe9d6a156543

- championDetail: c49830352dc2f2a159833711b42a3d896842519c0df10525cda19819ec884cf7
- championBin: d3aa73491f9e9006b4e1dcf58d93a1a78f7ffc80afeabddc5ea31789bd2bc606

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### You and Me! Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Passive: While on her Best Friend, Yuumi gains an additional % Heal & Shield Power and her ally also restores health On-Hit %i:OnHit%. Active: Yuumi dashes to an ally champion and Attaches to them. While Yuumi is Attached, she follows her partner's movement and is Untargetable except from towers. Immobilizing effects on Yuumi place this Ability on a second Cooldown.

## E - Zoomies

Coverage: unsupported

Description signature: ce33103957f257b8c6f9db982b45edf38d844d61b3bc0215fb895095657587d8

- championDetail: c49830352dc2f2a159833711b42a3d896842519c0df10525cda19819ec884cf7
- championBin: d3aa73491f9e9006b4e1dcf58d93a1a78f7ffc80afeabddc5ea31789bd2bc606

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Zoomies Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Yuumi shields herself, blocking damage and gains % Attack Speed for seconds. While the shield persists, the target also gains % Move Speed. If Yuumi is Attached, this Ability affects her ally instead and also restores Mana to them, increased by up to % based on the target's missing Mana.

## R - Final Chapter

Coverage: partial

Description signature: 64cf3a03b754f33b569fbbcb55644172e967ddce28bc51081a6f8d18d728134a

- championDetail: c49830352dc2f2a159833711b42a3d896842519c0df10525cda19819ec884cf7
- championBin: d3aa73491f9e9006b4e1dcf58d93a1a78f7ffc80afeabddc5ea31789bd2bc606

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the shield.

### Final Chapter Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Final Chapter Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:350:R:review-required
- Reason: Not included yet: Also open: the shield.

Also open: the shield.
