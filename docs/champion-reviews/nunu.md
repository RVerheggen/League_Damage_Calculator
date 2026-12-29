# Nunu & Willump combat review

Patch: 16.24

## P - Call of the Freljord

Coverage: unsupported

Description signature: 875d498245367c032f4e915d460de7d84d527d0cec40cb2100c9179f8b7c4e7c

- championDetail: 3309d76ef8f98d8499b677a5f619a6e165bcf1025307f33ee1e485b74b8dade6
- championBin: 2198bc579c124d423bd7cb78804625308947816fcaba946f96d03d1368505684

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The temporary Call buff changes attack speed and repeated basic-attack damage. The source is assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Call of the Freljord Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The temporary Call buff changes attack speed and repeated basic-attack damage. The source is assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Nunu increases the attack speed and Move Speed of Willump and a nearby ally, and causes Willump's basic attacks to damage enemies around the target.

## Q - Consume

Coverage: partial

Description signature: 122afbd17a64e02e5ea2207f90b167a169d5ed5fce91f44bcbe73dd6994720ae

- championDetail: 3309d76ef8f98d8499b677a5f619a6e165bcf1025307f33ee1e485b74b8dade6
- championBin: 2198bc579c124d423bd7cb78804625308947816fcaba946f96d03d1368505684

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Consume Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Consume Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Nunu asks Willump to take a bite of an enemy, dealing true damage and restoring Health when used against a minion or jungle monster. Against a champion, it instead deals magic damage and restores Health. The healing is increased by % when Nunu and Willump are below % Health.

## W - Biggest Snowball Ever!

Coverage: modeled

Description signature: ed17c7a07dec025d346a753c2f075716cc6bd4d443dfa4b2cef13b2e49753d05

- championDetail: 3309d76ef8f98d8499b677a5f619a6e165bcf1025307f33ee1e485b74b8dade6
- championBin: 2198bc579c124d423bd7cb78804625308947816fcaba946f96d03d1368505684

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Biggest Snowball Ever! Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Snowball Barrage

Coverage: modeled

Description signature: 09a2c20e2382d3373a9855f13eea98bb02841fc654fb4d1a861d16199b039acf

- championDetail: 3309d76ef8f98d8499b677a5f619a6e165bcf1025307f33ee1e485b74b8dade6
- championBin: 2198bc579c124d423bd7cb78804625308947816fcaba946f96d03d1368505684

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Snowball Barrage Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Absolute Zero

Coverage: partial

Description signature: 51d8e27c114a71dada5a10f92ea37ae6bfd5e83da1bcf75bd2debddc57ca44af

- championDetail: 3309d76ef8f98d8499b677a5f619a6e165bcf1025307f33ee1e485b74b8dade6
- championBin: 2198bc579c124d423bd7cb78804625308947816fcaba946f96d03d1368505684

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the shield.

### Absolute Zero Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Absolute Zero Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:20:R:review-required
- Reason: Not included yet: Also open: the shield.

Also open: the shield.
