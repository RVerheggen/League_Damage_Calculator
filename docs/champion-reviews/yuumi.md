# Yuumi combat review

Patch: 16.24

## P - Feline Friendship

Coverage: out-of-scope

Description signature: 4d897c90671c022ff5fb10a8d7ae7917d97af4c86a3edbd7f250ac40951a361f

- championDetail: c49830352dc2f2a159833711b42a3d896842519c0df10525cda19819ec884cf7
- championBin: d3aa73491f9e9006b4e1dcf58d93a1a78f7ffc80afeabddc5ea31789bd2bc606

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Feline Friendship

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only restores health or mana.

## Q - Prowling Projectile

Coverage: modeled

Description signature: 6bf95b13e2eed5564757865d30f866c1d062295547c255b390e486a80dafd463

- championDetail: c49830352dc2f2a159833711b42a3d896842519c0df10525cda19819ec884cf7
- championBin: d3aa73491f9e9006b4e1dcf58d93a1a78f7ffc80afeabddc5ea31789bd2bc606

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. The bonus damage on attacks is for an ally.

### Prowling Projectile Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Prowling Projectile

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The bonus damage on attacks is for an ally.

## W - You and Me!

Coverage: out-of-scope

Description signature: d541ee3ca14f06cd3fb96fc9b5bb861744c40ef8ca392757f62dbe9d6a156543

- championDetail: c49830352dc2f2a159833711b42a3d896842519c0df10525cda19819ec884cf7
- championBin: d3aa73491f9e9006b4e1dcf58d93a1a78f7ffc80afeabddc5ea31789bd2bc606

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

It only attaches to an ally, who gets the benefits.

### You and Me!

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only attaches to an ally, who gets the benefits.

## E - Zoomies

Coverage: modeled

Description signature: ce33103957f257b8c6f9db982b45edf38d844d61b3bc0215fb895095657587d8

- championDetail: c49830352dc2f2a159833711b42a3d896842519c0df10525cda19819ec884cf7
- championBin: d3aa73491f9e9006b4e1dcf58d93a1a78f7ffc80afeabddc5ea31789bd2bc606

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Zoomies" on the champion. All values come from the patch data.

### Zoomies Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

25 / 27.5 / 30 / 32.5 / 35% + 8% per 100 AP

### Zoomies Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Zoomies" on the champion. All values come from the patch data.

65 / 90 / 115 / 140 / 165 + 40% AP

## R - Final Chapter

Coverage: modeled

Description signature: 64cf3a03b754f33b569fbbcb55644172e967ddce28bc51081a6f8d18d728134a

- championDetail: c49830352dc2f2a159833711b42a3d896842519c0df10525cda19819ec884cf7
- championBin: d3aa73491f9e9006b4e1dcf58d93a1a78f7ffc80afeabddc5ea31789bd2bc606

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. The healing and the shield are for allies.

### Final Chapter Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Final Chapter

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The healing and the shield are for allies.
