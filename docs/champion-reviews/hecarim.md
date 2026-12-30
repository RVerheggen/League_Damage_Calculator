# Hecarim combat review

Patch: 16.24

## P - Warpath

Coverage: modeled

Description signature: bc2583ca9564a2bac05dac5f8e57938002efc0b9501ff2ed1b6b86b33ad27da8

- championDetail: 4c2894577f55e078a4b486fc72316ab38a7e66af2aad9ad8298fb784da0965be
- championBin: ee4779cdbec2ccdabe5e037df9a4f72be011dc58cefc67604578653f6a346d69

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Warpath Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

(100% bonus move speed) x (0.12 to 0.24 by level)

## Q - Rampage

Coverage: modeled

Description signature: 3d8c4ce7486f6e56ce9759bec0625df288c14b82d254302a57f25230372dc6d2

- championDetail: 4c2894577f55e078a4b486fc72316ab38a7e66af2aad9ad8298fb784da0965be
- championBin: ee4779cdbec2ccdabe5e037df9a4f72be011dc58cefc67604578653f6a346d69

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Rampage Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Rampage Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

Q is ready 0.75 seconds sooner per hit

## W - Spirit of Dread

Coverage: modeled

Description signature: b6ab8e62bcbbc0e17f5f796fcef7e3682dbfb9f550cfe91b6ee2d1a257f346f3

- championDetail: 4c2894577f55e078a4b486fc72316ab38a7e66af2aad9ad8298fb784da0965be
- championBin: ee4779cdbec2ccdabe5e037df9a4f72be011dc58cefc67604578653f6a346d69

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Spirit of Dread" on the champion. All values come from the patch data.

### Spirit of Dread Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Spirit of Dread Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Spirit of Dread" on the champion. All values come from the patch data.

5 / 10 / 15 / 20 / 25

### Spirit of Dread Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Spirit of Dread" on the champion. All values come from the patch data.

5 / 10 / 15 / 20 / 25

## E - Devastating Charge

Coverage: partial

Description signature: 1c9b918c32b5acc65444f0aa0b0b6675b989e323355c0599b04e5af839058c55

- championDetail: 4c2894577f55e078a4b486fc72316ab38a7e66af2aad9ad8298fb784da0965be
- championBin: ee4779cdbec2ccdabe5e037df9a4f72be011dc58cefc67604578653f6a346d69

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: It is not certain whether this damage replaces the attack or is added to it. Here it is added when the ability is used. Also open: the exact moment of the empowered attack.

### Devastating Charge Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Devastating Charge Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:120:E:review-required
- Reason: Not included yet: It is not certain whether this damage replaces the attack or is added to it. Here it is added when the ability is used. Also open: the exact moment of the empowered attack.

It is not certain whether this damage replaces the attack or is added to it. Here it is added when the ability is used. Also open: the exact moment of the empowered attack.

## R - Onslaught of Shadows

Coverage: modeled

Description signature: 852f7df401bd54ded0abc642d609ffef46de6a8266c4331b013bd60b874751ec

- championDetail: 4c2894577f55e078a4b486fc72316ab38a7e66af2aad9ad8298fb784da0965be
- championBin: ee4779cdbec2ccdabe5e037df9a4f72be011dc58cefc67604578653f6a346d69

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Onslaught of Shadows Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
