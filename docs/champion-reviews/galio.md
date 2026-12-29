# Galio combat review

Patch: 16.24

## P - Colossal Smash

Coverage: unsupported

Description signature: b639c69af1afd51fca0481d3f2b443c4edda004141f2bf563920839da8256de4

- championDetail: db7130108302716d9e554319bcaa95ec10ae93ffb21a6fa4269f268ea7243ec7
- championBin: 0ecfce1cf9edf207d241ee0aa714a106880532daa9375ea7227d3617c844402b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Colossal Smash Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Every few seconds, Galio's next basic attack deals bonus magic damage in an area.

## Q - Winds of War

Coverage: modeled

Description signature: a1404cf680e284b140561a20fd3adabc7ce520106d588861337e892756378e39

- championDetail: db7130108302716d9e554319bcaa95ec10ae93ffb21a6fa4269f268ea7243ec7
- championBin: 0ecfce1cf9edf207d241ee0aa714a106880532daa9375ea7227d3617c844402b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Winds of War Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Shield of Durand

Coverage: partial

Description signature: ece2f953c029ea58f6dea54f35fb323c656163e9ffa927c63d8ddee8cc1af412

- championDetail: db7130108302716d9e554319bcaa95ec10ae93ffb21a6fa4269f268ea7243ec7
- championBin: 0ecfce1cf9edf207d241ee0aa714a106880532daa9375ea7227d3617c844402b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: its passive part, the shield.

### Shield of Durand Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Shield of Durand Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:3:W:review-required
- Reason: Not included yet: Also open: its passive part, the shield.

Also open: its passive part, the shield.

## E - Justice Punch

Coverage: partial

Description signature: e0aa544c8f306c129ecc8df0914cd8dfcaa2c712b6d8fcec377a1c740338b8a0

- championDetail: db7130108302716d9e554319bcaa95ec10ae93ffb21a6fa4269f268ea7243ec7
- championBin: 0ecfce1cf9edf207d241ee0aa714a106880532daa9375ea7227d3617c844402b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Justice Punch Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Justice Punch Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Galio lunges forward with a mighty blow, Knocking Up for seconds and dealing magic damage to the first champion hit. Other enemies in the way take magic damage. Galio's dash stops on hitting terrain.

## R - Hero's Entrance

Coverage: partial

Description signature: de0bfd57f571af12d427bdfd8b4b404ce4e8360e99aa69d6988299382d1edead

- championDetail: db7130108302716d9e554319bcaa95ec10ae93ffb21a6fa4269f268ea7243ec7
- championBin: 0ecfce1cf9edf207d241ee0aa714a106880532daa9375ea7227d3617c844402b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Hero's Entrance Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Hero's Entrance Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Galio designates an allied champion's position as his landing spot, granting all allied champions in the area Shield of Durand's passive Shield for seconds. Galio then flies to his landing zone. When Galio lands, he Knocks Up for seconds and deals magic damage.
