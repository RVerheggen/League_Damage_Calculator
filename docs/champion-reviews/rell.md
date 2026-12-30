# Rell combat review

Patch: 16.24

## P - Break the Mold

Coverage: modeled

Description signature: 327d0a4201a6ac4a4d8eeabcaa5567bd755a0f8e45651291d3c5468f8c783313

- championDetail: 02a5c9f42f1d67cf1f1b7a9ee6883f05edd517f9bf997f46acdd11f6188ef140
- championBin: 26eb2800d9e69d98326c2da8ebcb6e3dc6a2a456ead3f198951f6cef80fdadfd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data. All values come from the patch data.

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

### Break the Mold Gained Resistances

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

Rell keeps what the steal takes

## Q - Shattering Strike

Coverage: partial

Description signature: e69222cb198647ee45f2deea8d1da5493fc2a0167f7043e45e7ebe2eebda3250

- championDetail: 02a5c9f42f1d67cf1f1b7a9ee6883f05edd517f9bf997f46acdd11f6188ef140
- championBin: 26eb2800d9e69d98326c2da8ebcb6e3dc6a2a456ead3f198951f6cef80fdadfd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: It destroys shields before it deals damage. That is not included.

### Shattering Strike Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Shattering Strike Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:526:Q:review-required
- Reason: Not included yet: It destroys shields before it deals damage. That is not included.

It destroys shields before it deals damage. That is not included.

## W - Ferromancy: Crash Down

Coverage: modeled

Description signature: eefb4b9739c2e30c2dafc80c9cea36e6a29abc5159165b03298684e21a8a3b60

- championDetail: 02a5c9f42f1d67cf1f1b7a9ee6883f05edd517f9bf997f46acdd11f6188ef140
- championBin: 26eb2800d9e69d98326c2da8ebcb6e3dc6a2a456ead3f198951f6cef80fdadfd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data. Set "Ferromancy: Crash Down" on the champion. All values come from the patch data.

### Ferromancy: Crash Down Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Ferromancy

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

Crash Down - Mount Up: 10 / 25 / 40 / 55 / 70 + 40% AP

### Ferromancy

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

Crash Down Attack speed: 20%

### Armored Form

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

starts with Crash Down and ends with Mount Up

### Ferromancy

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Ferromancy: Crash Down" on the champion. All values come from the patch data.

Crash Down Shield: 20 / 40 / 60 / 80 / 100 + 11% total health

### Ferromancy

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Ferromancy: Crash Down" on the champion. All values come from the patch data.

Crash Down Armor: 15%

### Ferromancy

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Ferromancy: Crash Down" on the champion. All values come from the patch data.

Crash Down Magic resist: 15%

## E - Full Tilt

Coverage: modeled

Description signature: 02ca596d7b75d10f60269dac0abc2b4b0a3629ffcdd3708d2257fe2c0d0e3372

- championDetail: 02a5c9f42f1d67cf1f1b7a9ee6883f05edd517f9bf997f46acdd11f6188ef140
- championBin: 26eb2800d9e69d98326c2da8ebcb6e3dc6a2a456ead3f198951f6cef80fdadfd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Full Tilt

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

(5 / 5.5 / 6 / 6.5 / 7% + 3% per 100 AP) target max health

## R - Magnet Storm

Coverage: modeled

Description signature: d2ad1427885dc7738071dc91419dd5589fbe3f36131a8119726f85b543f9ce99

- championDetail: 02a5c9f42f1d67cf1f1b7a9ee6883f05edd517f9bf997f46acdd11f6188ef140
- championBin: 26eb2800d9e69d98326c2da8ebcb6e3dc6a2a456ead3f198951f6cef80fdadfd

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Magnet Storm Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
