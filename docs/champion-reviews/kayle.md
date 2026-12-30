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

Every hit of this ability can be chosen. Not included yet: It is not certain whether the lower resistance already counts for this hit. It counts after it. All values come from the patch data.

### Radiant Blast Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Radiant Blast Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:10:Q:review-required
- Reason: Not included yet: It is not certain whether the lower resistance already counts for this hit. It counts after it.

It is not certain whether the lower resistance already counts for this hit. It counts after it.

### Radiant Blast Armor Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

15%

### Radiant Blast Magic Resist Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

15%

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

Coverage: modeled

Description signature: ff7163baf9e5aec7467ba5600675cc510a0f19f57d7b56e092a7d4fde87a42eb

- championDetail: 60c773f97b209c2c38806dc276b83ad496c5d7970bdd35fc08a07fbaa13b4530
- championBin: ecfc2d5add856f4e5f1596c81625518d3e54e389e0c2b28b8cbea46e463c6953

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Starfire Spellblade - Passive

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

15 / 20 / 25 / 30 / 35 + 20% AP + 10% bonus AD

### Starfire Spellblade

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

(8 / 8.5 / 9 / 9.5 / 10% + 1.5% per 100 AP) target missing health

## R - Divine Judgment

Coverage: modeled

Description signature: 6c83652342cdd13e97ae257395c2065fa8b6fec4af3b087e4cfd710004a19cb5

- championDetail: 60c773f97b209c2c38806dc276b83ad496c5d7970bdd35fc08a07fbaa13b4530
- championBin: ecfc2d5add856f4e5f1596c81625518d3e54e389e0c2b28b8cbea46e463c6953

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Divine Judgment" on the champion. All values come from the patch data.

### Divine Judgment Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Divine Judgment Protection

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Divine Judgment" on the champion. All values come from the patch data.

takes no damage for 2.5 seconds
