# Zyra combat review

Patch: 16.24

## P - Garden of Thorns

Coverage: modeled

Description signature: 2ef79942ad9300e157f9eb69b0deed9e50a3461c818a523a82d038c1367cd746

- championDetail: fffa452ccf76bf07ea5b9eab6c8071e955927f592cdb37ad7266add8cef13bd0
- championBin: 44de75055c571d64f7209f6cb08ef6320ba5b354ca30910616f8fcd89d6aacd2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Plants" on the champion. All values come from the patch data.

### Plants

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: automatic-attack-sequence
- Reason: Set "Plants" on the champion. All values come from the patch data.

15 to 75 by level + 20% AP per hit, attacking on their own

## Q - Deadly Spines

Coverage: modeled

Description signature: fc21366b2e951d7055088b24456d41c8cc4dc8ee245c69df75ef63c673e1e1f9

- championDetail: fffa452ccf76bf07ea5b9eab6c8071e955927f592cdb37ad7266add8cef13bd0
- championBin: 44de75055c571d64f7209f6cb08ef6320ba5b354ca30910616f8fcd89d6aacd2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Deadly Spines Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Rampant Growth

Coverage: out-of-scope

Description signature: 4eb60991d86ea4af1622fd27d6c17dfdca4eddb04f1489faa09e4eff25d1c9ac

- championDetail: fffa452ccf76bf07ea5b9eab6c8071e955927f592cdb37ad7266add8cef13bd0
- championBin: 44de75055c571d64f7209f6cb08ef6320ba5b354ca30910616f8fcd89d6aacd2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Rampant Growth

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Zyra plants a Seed that lasts seconds. These Seeds grant True Sight of enemy champions that step on them for seconds, but are still destroyed. This Ability has 2 charges with a second recharge time. Killing an enemy minion or monster reduces the recharge time by %. Champion takedowns reduce the recharge time by % instead.

## E - Grasping Roots

Coverage: modeled

Description signature: bb1cd008caea61d3e64ca3b5efa488b96ac6d48adf290002c148c23fd455ae99

- championDetail: fffa452ccf76bf07ea5b9eab6c8071e955927f592cdb37ad7266add8cef13bd0
- championBin: 44de75055c571d64f7209f6cb08ef6320ba5b354ca30910616f8fcd89d6aacd2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Grasping Roots Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Stranglethorns

Coverage: partial

Description signature: 70a52b05883ad43e034a9d0436de64f2acc21994c7ad5bc7893aaae4066fc303

- championDetail: fffa452ccf76bf07ea5b9eab6c8071e955927f592cdb37ad7266add8cef13bd0
- championBin: 44de75055c571d64f7209f6cb08ef6320ba5b354ca30910616f8fcd89d6aacd2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: The bonus damage of plants inside the thicket is not included.

### Stranglethorns Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Stranglethorns Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:143:R:review-required
- Reason: Not included yet: The bonus damage of plants inside the thicket is not included.

The bonus damage of plants inside the thicket is not included.
