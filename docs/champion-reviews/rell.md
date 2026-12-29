# Rell combat review

Patch: 16.24

## P - Break the Mold

Coverage: partial

Description signature: 327d0a4201a6ac4a4d8eeabcaa5567bd755a0f8e45651291d3c5468f8c783313

- championDetail: 02a5c9f42f1d67cf1f1b7a9ee6883f05edd517f9bf997f46acdd11f6188ef140
- championBin: 26eb2800d9e69d98326c2da8ebcb6e3dc6a2a456ead3f198951f6cef80fdadfd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data. Not included yet: The armor and magic resist Rell gains from the steal.

### Break the Mold

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

5% total armor + 5% total magic resist

### Break the Mold Steal

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

takes armor and magic resist with every hit

### Break the Mold Other Effects

- Relevance: both
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:526:P:review-required
- Reason: Not included yet: The armor and magic resist Rell gains from the steal.

The armor and magic resist Rell gains from the steal.

## Q - Shattering Strike

Coverage: partial

Description signature: e69222cb198647ee45f2deea8d1da5493fc2a0167f7043e45e7ebe2eebda3250

- championDetail: 02a5c9f42f1d67cf1f1b7a9ee6883f05edd517f9bf997f46acdd11f6188ef140
- championBin: 26eb2800d9e69d98326c2da8ebcb6e3dc6a2a456ead3f198951f6cef80fdadfd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Shattering Strike Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Shattering Strike Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Rell thrusts her lance, Stunning targets for seconds, destroying all Shields, and dealing magic damage.

## W - Ferromancy: Crash Down

Coverage: partial

Description signature: eefb4b9739c2e30c2dafc80c9cea36e6a29abc5159165b03298684e21a8a3b60

- championDetail: 02a5c9f42f1d67cf1f1b7a9ee6883f05edd517f9bf997f46acdd11f6188ef140
- championBin: 26eb2800d9e69d98326c2da8ebcb6e3dc6a2a456ead3f198951f6cef80fdadfd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Ferromancy: Crash Down Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Ferromancy: Crash Down Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Passive - Mounted Alacrity: Rell gains Move Speed while mounted. Active - Ferromancy: Crash Down: Rell leaps off her mount, Knocking Up enemies and dealing magic damage. Rell gains Shield, which lasts until she remounts. Rell then enters her armored form, gaining % increased Armor and Magic Resist, % Attack Speed and Attack Range. In this armored form, she can use Ferromancy: Mount Up.

## E - Full Tilt

Coverage: partial

Description signature: 02ca596d7b75d10f60269dac0abc2b4b0a3629ffcdd3708d2257fe2c0d0e3372

- championDetail: 02a5c9f42f1d67cf1f1b7a9ee6883f05edd517f9bf997f46acdd11f6188ef140
- championBin: 26eb2800d9e69d98326c2da8ebcb6e3dc6a2a456ead3f198951f6cef80fdadfd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the exact moment of the empowered attack.

### Full Tilt Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Full Tilt Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:526:E:review-required
- Reason: Not included yet: Also open: the exact moment of the empowered attack.

Also open: the exact moment of the empowered attack.

## R - Magnet Storm

Coverage: partial

Description signature: d2ad1427885dc7738071dc91419dd5589fbe3f36131a8119726f85b543f9ce99

- championDetail: 02a5c9f42f1d67cf1f1b7a9ee6883f05edd517f9bf997f46acdd11f6188ef140
- championBin: 26eb2800d9e69d98326c2da8ebcb6e3dc6a2a456ead3f198951f6cef80fdadfd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

### Magnet Storm Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Magnet Storm Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: scheduled-damage
- Reason: The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

Rell explodes in a magnetic fury, violently Pulling nearby enemies towards herself. Then Rell constantly Drags nearby enemies towards herself and deals magic damage over the next seconds.
