# Blitzcrank combat review

Patch: 16.24

## P - Mana Barrier

Coverage: modeled

Description signature: c32e77338800868cc1a4ecb62b815990935e384a77a0d321caca23ea5ae3787e

- championDetail: 14c18fa454a10c675fcf1ece19498cff4ca146f92285fe5cd35636d2d69b8838
- championBin: aaeae9ec9fb72a8020ea159e0e563528c504f7ac2972614b0a35c8a0a222c66a

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Mana Barrier Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: All values come from the patch data.

35% total mana

## Q - Rocket Grab

Coverage: modeled

Description signature: 83820f64dc6df5ed5395c6e7ab64ccdd826916a84584b3df6dbca14697dbac55

- championDetail: 14c18fa454a10c675fcf1ece19498cff4ca146f92285fe5cd35636d2d69b8838
- championBin: aaeae9ec9fb72a8020ea159e0e563528c504f7ac2972614b0a35c8a0a222c66a

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Rocket Grab Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Overdrive

Coverage: out-of-scope

Description signature: c1298c82b79496006f0d899c538ee62ad56009fdc6737e918c4a2801f4d0c794

- championDetail: 14c18fa454a10c675fcf1ece19498cff4ca146f92285fe5cd35636d2d69b8838
- championBin: aaeae9ec9fb72a8020ea159e0e563528c504f7ac2972614b0a35c8a0a222c66a

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Overdrive

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Blitzcrank supercharges themself, gaining % decaying Move Speed and % Attack Speed for seconds. Afterwards, Blitzcrank is Slowed by % for seconds.

## E - Power Fist

Coverage: modeled

Description signature: ed408bf3d16b056b9b147ac77039791e8cda4e619c0ac59a8a61569db09551fc

- championDetail: 14c18fa454a10c675fcf1ece19498cff4ca146f92285fe5cd35636d2d69b8838
- championBin: aaeae9ec9fb72a8020ea159e0e563528c504f7ac2972614b0a35c8a0a222c66a

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Power Fist is compiled as a timed single-use empowered attack.

### Power Fist

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: arm-next-hit
- Reason: Compiled by the reusable arm-next-hit template.

Arms the next qualifying hit for 5 seconds.

## R - Static Field

Coverage: modeled

Description signature: 8a4330b67488d3a07d72418277b00071a20e52778514dac5b67192b10789f323

- championDetail: 14c18fa454a10c675fcf1ece19498cff4ca146f92285fe5cd35636d2d69b8838
- championBin: aaeae9ec9fb72a8020ea159e0e563528c504f7ac2972614b0a35c8a0a222c66a

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Static Field Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Static Field Passive

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: scheduled-damage
- Reason: All values come from the patch data.

50 / 100 / 150 / 200 / 250 + 30 / 40 / 50 / 60 / 70% AP + 2% total mana a moment after each attack while the ability is ready. The cast destroys shields
