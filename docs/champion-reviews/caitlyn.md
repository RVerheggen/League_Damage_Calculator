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

Coverage: modeled

Description signature: c21142aacc843c6064ed37110a5108c93a384312a64fa955f18fc15a3052f2ff

- championDetail: 340032e29d6f6c5d3b2d99655f2cae1ad89a2c506152a2da0cc009f182aa3074
- championBin: df1ccf3f839cd7ec7e54cf593dc5e3555e10b66d8f0d9a7995b7ef5683786ef9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Piltover Peacemaker Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Yordle Snap Trap

Coverage: modeled

Description signature: b71477c1c0c477db9bf8aa8a853bfa348d87ac7a36387aac6baf8602d9e45e2d

- championDetail: 340032e29d6f6c5d3b2d99655f2cae1ad89a2c506152a2da0cc009f182aa3074
- championBin: df1ccf3f839cd7ec7e54cf593dc5e3555e10b66d8f0d9a7995b7ef5683786ef9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Turn on "Trapped target" on the attack that follows.

### Yordle Snap Trap

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Turn on "Trapped target" on the attack that follows.

Turn on "Trapped target" on the attack that follows.

## E - 90 Caliber Net

Coverage: modeled

Description signature: 538bc784ecc75e3924a633eeb3bbaea88de420cf4ba2bdea98909c2c89ac119a

- championDetail: 340032e29d6f6c5d3b2d99655f2cae1ad89a2c506152a2da0cc009f182aa3074
- championBin: df1ccf3f839cd7ec7e54cf593dc5e3555e10b66d8f0d9a7995b7ef5683786ef9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### 90 Caliber Net Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Ace in the Hole

Coverage: modeled

Description signature: 81dda8cb7de324a4ef88736f22f3359f8e7160222e5d4fe69f129497cdb28ddc

- championDetail: 340032e29d6f6c5d3b2d99655f2cae1ad89a2c506152a2da0cc009f182aa3074
- championBin: df1ccf3f839cd7ec7e54cf593dc5e3555e10b66d8f0d9a7995b7ef5683786ef9

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Ace in the Hole Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
