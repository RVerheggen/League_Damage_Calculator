# Volibear combat review

Patch: 16.24

## P - The Relentless Storm

Coverage: unsupported

Description signature: 543acd7a44f41f8b4deacd954cf3c2acb8d4320ca540f3db10f4b03bec98c069

- championDetail: fcd32f7aac22137335503ee6f25635bf75eb411574da94fe1c1e4178e25b2ab1
- championBin: a538c1ac683172ead20a84a150def0a2b6ffa141bd801f605d43c1cf1f81c279

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

### The Relentless Storm Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-stat-modifier
- Reason: The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

Volibear's Attacks and abilities grant Attack Speed, and eventually cause his Attacks to deal bonus magic damage to nearby enemies.

## Q - Thundering Smash

Coverage: partial

Description signature: b73611e6df893a95aa2690f8257c6608a253d8acaae04989ac476620f041a747

- championDetail: fcd32f7aac22137335503ee6f25635bf75eb411574da94fe1c1e4178e25b2ab1
- championBin: a538c1ac683172ead20a84a150def0a2b6ffa141bd801f605d43c1cf1f81c279

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Thundering Smash Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Thundering Smash Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Volibear gains Move Speed, doubled to towards enemy champions for the next seconds. While active, Volibear's next Attack deals physical damage and Stuns the target for second. Volibear becomes enraged if an enemy Immobilizes him before he Stuns a target, ending the Ability early but refreshing its Cooldown.

## W - Frenzied Maul

Coverage: modeled

Description signature: d3320307de2a6a99bb6556b5a538463a796286a8f3a02e63989d7630b3faf88b

- championDetail: fcd32f7aac22137335503ee6f25635bf75eb411574da94fe1c1e4178e25b2ab1
- championBin: a538c1ac683172ead20a84a150def0a2b6ffa141bd801f605d43c1cf1f81c279

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Frenzied Maul Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Sky Splitter

Coverage: partial

Description signature: fd6ab836c2c02672f6f47a442d85184cc5ee4d5cdf89ed356ad486b44972c99a

- championDetail: fcd32f7aac22137335503ee6f25635bf75eb411574da94fe1c1e4178e25b2ab1
- championBin: a538c1ac683172ead20a84a150def0a2b6ffa141bd801f605d43c1cf1f81c279

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the shield.

### Sky Splitter Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Sky Splitter Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:106:E:review-required
- Reason: Not included yet: Also open: the shield.

Also open: the shield.

## R - Stormbringer

Coverage: modeled

Description signature: c07ec1e3a8ae45e1a77346908ea9ba7df49c266b90ca9f41a2ece36c81e18870

- championDetail: fcd32f7aac22137335503ee6f25635bf75eb411574da94fe1c1e4178e25b2ab1
- championBin: a538c1ac683172ead20a84a150def0a2b6ffa141bd801f605d43c1cf1f81c279

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Stormbringer Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
