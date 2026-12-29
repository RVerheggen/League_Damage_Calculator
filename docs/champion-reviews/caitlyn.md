# Caitlyn combat review

Patch: 16.24

## P - Headshot

Coverage: modeled

Description signature: cf08b4a79015b878cf31683eed38674a6af5ee7d998a25e71858bc25a3230964

- championDetail: 340032e29d6f6c5d3b2d99655f2cae1ad89a2c506152a2da0cc009f182aa3074
- championBin: df1ccf3f839cd7ec7e54cf593dc5e3555e10b66d8f0d9a7995b7ef5683786ef9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Netted target" on a combo step. All values come from the patch data. Set "Trapped target" on a combo step. All values come from the patch data.

### Headshot

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

(0.6 to 0.8 by level + (100% total critical damage - 1) x 100% total critical chance x 0.8) x 100% total AD

### Headshot - Net Headshot

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "Netted target" on a combo step. All values come from the patch data.

(0.6 to 0.8 by level + (100% total critical damage - 1) x 100% total critical chance x 0.8) x 100% total AD

### Headshot - Trap Headshot

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "Trapped target" on a combo step. All values come from the patch data.

(0.6 to 0.8 by level + (100% total critical damage - 1) x 100% total critical chance x 0.8) x 100% total AD + 35 / 80 / 125 / 170 / 215 + 30% bonus AD

## Q - Piltover Peacemaker

Coverage: partial

Description signature: c21142aacc843c6064ed37110a5108c93a384312a64fa955f18fc15a3052f2ff

- championDetail: 340032e29d6f6c5d3b2d99655f2cae1ad89a2c506152a2da0cc009f182aa3074
- championBin: df1ccf3f839cd7ec7e54cf593dc5e3555e10b66d8f0d9a7995b7ef5683786ef9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Piltover Peacemaker Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Piltover Peacemaker Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Caitlyn revs her rifle to fire a piercing shot dealing physical damage. After the bolt strikes the first target, it opens into a wider shot that deals physical damage. Enemies revealed by Yordle Snap Trap always take full damage.

## W - Yordle Snap Trap

Coverage: partial

Description signature: b71477c1c0c477db9bf8aa8a853bfa348d87ac7a36387aac6baf8602d9e45e2d

- championDetail: 340032e29d6f6c5d3b2d99655f2cae1ad89a2c506152a2da0cc009f182aa3074
- championBin: df1ccf3f839cd7ec7e54cf593dc5e3555e10b66d8f0d9a7995b7ef5683786ef9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Yordle Snap Trap Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Yordle Snap Trap Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Caitlyn sets a trap that Roots the first champion that steps on it for seconds and granting True Sight of them for 3 seconds. Traps last for seconds, and traps may be active at once. This Ability has charges ( second refresh). Targets rooted by this Ability take an additional physical damage from Headshot.

## E - 90 Caliber Net

Coverage: partial

Description signature: 538bc784ecc75e3924a633eeb3bbaea88de420cf4ba2bdea98909c2c89ac119a

- championDetail: 340032e29d6f6c5d3b2d99655f2cae1ad89a2c506152a2da0cc009f182aa3074
- championBin: df1ccf3f839cd7ec7e54cf593dc5e3555e10b66d8f0d9a7995b7ef5683786ef9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### 90 Caliber Net Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### 90 Caliber Net Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Caitlyn fires a net, pushing her backwards. The net Slows the first target hit by % for second and deals magic damage.

## R - Ace in the Hole

Coverage: partial

Description signature: 81dda8cb7de324a4ef88736f22f3359f8e7160222e5d4fe69f129497cdb28ddc

- championDetail: 340032e29d6f6c5d3b2d99655f2cae1ad89a2c506152a2da0cc009f182aa3074
- championBin: df1ccf3f839cd7ec7e54cf593dc5e3555e10b66d8f0d9a7995b7ef5683786ef9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Ace in the Hole Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Ace in the Hole Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Caitlyn takes a moment to channel and line up the perfect shot, then she fires, dealing physical damage, but other enemy champions can intercept it. This Ability grants True Sight of the target during the channel. Damage scales with Caitlyn's Critical Strike chance and Critical Strike Damage.
