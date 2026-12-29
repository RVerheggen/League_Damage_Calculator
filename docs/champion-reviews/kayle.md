# Kayle combat review

Patch: 16.24

## P - Divine Ascent

Coverage: modeled

Description signature: 1ff2fae3b94d123b9968ee2aa181b85199848629891d26115aaf82e70450a7c0

- championDetail: 60c773f97b209c2c38806dc276b83ad496c5d7970bdd35fc08a07fbaa13b4530
- championBin: ecfc2d5add856f4e5f1596c81625518d3e54e389e0c2b28b8cbea46e463c6953

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data. All values come from the patch data.

### Divine Ascent - Fire Wave

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

20 to 41 by level + 25% AP + 10% bonus AD

### Divine Ascent - Transcendent Fire Wave

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

20 to 41 by level + 25% AP + 10% bonus AD

### Divine Ascent Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

6% per stack, up to 5

## Q - Radiant Blast

Coverage: partial

Description signature: 3f0ff1bb5da05c8d0a6cc8fd36c63f7c73179e1e14c8cd61ba0b2422db5ef364

- championDetail: 60c773f97b209c2c38806dc276b83ad496c5d7970bdd35fc08a07fbaa13b4530
- championBin: ecfc2d5add856f4e5f1596c81625518d3e54e389e0c2b28b8cbea46e463c6953

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

### Radiant Blast Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Radiant Blast Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: resistance-modifier
- Reason: The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

Kayle fires a celestial sword that stops on the first enemy hit, dealing magic damage, Slowing by % for seconds, and removing % Armor and Magic Resist for seconds from the target and enemies behind them.

## W - Celestial Blessing

Coverage: out-of-scope

Description signature: e600da107816128fa02fc73848ceb1307d86f46e6fcf8d66cfb449ba92bcff06

- championDetail: 60c773f97b209c2c38806dc276b83ad496c5d7970bdd35fc08a07fbaa13b4530
- championBin: ecfc2d5add856f4e5f1596c81625518d3e54e389e0c2b28b8cbea46e463c6953

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Celestial Blessing

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Kayle infuses herself and an allied champion with light, restoring Health and granting Move Speed for seconds.

## E - Starfire Spellblade

Coverage: partial

Description signature: ff7163baf9e5aec7467ba5600675cc510a0f19f57d7b56e092a7d4fde87a42eb

- championDetail: 60c773f97b209c2c38806dc276b83ad496c5d7970bdd35fc08a07fbaa13b4530
- championBin: ecfc2d5add856f4e5f1596c81625518d3e54e389e0c2b28b8cbea46e463c6953

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: The bonus damage on every attack is not included, and the empowered attack is counted when the ability is used. Also open: its passive part, the exact moment of the empowered attack.

### Starfire Spellblade Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Starfire Spellblade Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:10:E:review-required
- Reason: Not included yet: The bonus damage on every attack is not included, and the empowered attack is counted when the ability is used. Also open: its passive part, the exact moment of the empowered attack.

The bonus damage on every attack is not included, and the empowered attack is counted when the ability is used. Also open: its passive part, the exact moment of the empowered attack.

## R - Divine Judgment

Coverage: partial

Description signature: 6c83652342cdd13e97ae257395c2065fa8b6fec4af3b087e4cfd710004a19cb5

- championDetail: 60c773f97b209c2c38806dc276b83ad496c5d7970bdd35fc08a07fbaa13b4530
- championBin: ecfc2d5add856f4e5f1596c81625518d3e54e389e0c2b28b8cbea46e463c6953

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Divine Judgment Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Divine Judgment Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Kayle makes an allied champion Invulnerable for seconds and then purifies the area around them, dealing magic damage to nearby enemies.
