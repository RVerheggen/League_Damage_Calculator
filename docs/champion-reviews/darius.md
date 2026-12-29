# Darius combat review

Patch: 16.24

## P - Hemorrhage

Coverage: unsupported

Description signature: a08988be67ef3b3856201a871be61885fc7022fe9f17d6a1e9b486f9c251e13f

- championDetail: a803f513c83f1d430cb804d222f50fa7b2db41fa2424c0bd643762a81c5a204c
- championBin: 06dd4d2d55669a48f7ff2b8e6325af9868c3a8d78886e5a7e475807937de52be

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

### Hemorrhage Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: stacking-proc
- Reason: The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

Darius' attacks and damaging abilities cause enemies to bleed for physical damage over 5 seconds, stacking up to 5 times. Darius enrages and gains massive Attack Damage when his target reaches max stacks.

## Q - Decimate

Coverage: modeled

Description signature: 3311f882663c3c1340b084887d0592ed0f965df0fff228907f094bb1a477706e

- championDetail: a803f513c83f1d430cb804d222f50fa7b2db41fa2424c0bd643762a81c5a204c
- championBin: 06dd4d2d55669a48f7ff2b8e6325af9868c3a8d78886e5a7e475807937de52be

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Decimate Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Crippling Strike

Coverage: modeled

Description signature: 0890b2b65718b9dd7e84e70b96c0b32eb199e5a2fbb6a1dab326acd18fd2acc1

- championDetail: a803f513c83f1d430cb804d222f50fa7b2db41fa2424c0bd643762a81c5a204c
- championBin: 06dd4d2d55669a48f7ff2b8e6325af9868c3a8d78886e5a7e475807937de52be

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Crippling Strike is compiled as a timed single-use empowered attack.

### Crippling Strike

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: arm-next-hit
- Reason: Compiled by the reusable arm-next-hit template.

Arms the next qualifying hit for 4 seconds.

## E - Apprehend

Coverage: unsupported

Description signature: 7a2b8e353ab77ad98c82ce67093650beeb47ba037bb95ed66c9f77597f79654b

- championDetail: a803f513c83f1d430cb804d222f50fa7b2db41fa2424c0bd643762a81c5a204c
- championBin: 06dd4d2d55669a48f7ff2b8e6325af9868c3a8d78886e5a7e475807937de52be

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

### Apprehend Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: resistance-modifier
- Reason: The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

Passive: Darius gains % Armor Penetration. Active: Darius hooks with his axe, Pulling, and Knocking Up and Slowing by % for second.

## R - Noxian Guillotine

Coverage: partial

Description signature: d2f0a162dc9384a97619ff00256a4ba8b30c6f8e706cafeb00bbf5d5f964d97f

- championDetail: a803f513c83f1d430cb804d222f50fa7b2db41fa2424c0bd643762a81c5a204c
- championBin: 06dd4d2d55669a48f7ff2b8e6325af9868c3a8d78886e5a7e475807937de52be

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the kill threshold or kill bonus, cooldown changes.

### Noxian Guillotine Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Noxian Guillotine Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:122:R:review-required
- Reason: Not included yet: Also open: the kill threshold or kill bonus, cooldown changes.

Also open: the kill threshold or kill bonus, cooldown changes.
