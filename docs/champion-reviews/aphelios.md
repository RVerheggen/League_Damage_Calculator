# Aphelios combat review

Patch: 16.24

## P - The Hitman and the Seer

Coverage: modeled

Description signature: 4a9d59e9fce912e86b81dc6d0ff4710fb868606e161139f1f2a6c1b76ed2b3d1

- championDetail: e222ffd1b1f83969248c2467f28e9da2ca01db284be34a42709ba2f8d5b1c6bd
- championBin: 0d7e2e83a4c7f9c557514d932458aea12a86b402001e1d99e9830417cd34b765

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data. All values come from the patch data. Set "Infernum" on a combo step. All values come from the patch data. Set "Calibrum mark" on a combo step. All values come from the patch data. All values come from the patch data. This does not change the damage of a combo.

### The Hitman and the Seer Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

4 per ranks ad

### The Hitman and the Seer Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

9% per ranks as

### The Hitman and the Seer Lethality

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

4.5 per ranks lethality

### The Hitman and the Seer - Infernum

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "Infernum" on a combo step. All values come from the patch data.

10% total AD

### The Hitman and the Seer - Calibrum Mark

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "Calibrum mark" on a combo step. All values come from the patch data.

15 + 15% bonus AD

### The Hitman and the Seer - Crescendum

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

extra damage per returning chakram, where each further one deals less

### The Hitman and the Seer

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

Severum heals and Gravitum slows, and their attacks deal normal damage.

## Q - Weapon Abilites

Coverage: partial

Description signature: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855

- championDetail: e222ffd1b1f83969248c2467f28e9da2ca01db284be34a42709ba2f8d5b1c6bd
- championBin: 0d7e2e83a4c7f9c557514d932458aea12a86b402001e1d99e9830417cd34b765

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Attacks with the off-hand weapon that follow are added as separate attacks, and the on-hit effects of Onslaught are not included.

### Weapon Abilites Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Weapon Abilites Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:523:Q:review-required
- Reason: Not included yet: Attacks with the off-hand weapon that follow are added as separate attacks, and the on-hit effects of Onslaught are not included.

Attacks with the off-hand weapon that follow are added as separate attacks, and the on-hit effects of Onslaught are not included.

## W - Phase

Coverage: out-of-scope

Description signature: 897069b11f67783ea0fd73d4d6a50b94196d5fcfcf2d0883683916e777f5a085

- championDetail: e222ffd1b1f83969248c2467f28e9da2ca01db284be34a42709ba2f8d5b1c6bd
- championBin: 0d7e2e83a4c7f9c557514d932458aea12a86b402001e1d99e9830417cd34b765

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Phase

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Swap main-hand and off-hand weapons, equipping Gravitum.

## E - Weapon Queue System

Coverage: out-of-scope

Description signature: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855

- championDetail: e222ffd1b1f83969248c2467f28e9da2ca01db284be34a42709ba2f8d5b1c6bd
- championBin: 0d7e2e83a4c7f9c557514d932458aea12a86b402001e1d99e9830417cd34b765

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

It only shows which weapon comes next.

### Weapon Queue System

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only shows which weapon comes next.

## R - Moonlight Vigil

Coverage: partial

Description signature: 657b0b126683a598a246825751f5a9d70e94f6dd6f7584b93f0495d27ec06e0f

- championDetail: e222ffd1b1f83969248c2467f28e9da2ca01db284be34a42709ba2f8d5b1c6bd
- championBin: 0d7e2e83a4c7f9c557514d932458aea12a86b402001e1d99e9830417cd34b765

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Moonlight Vigil Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Moonlight Vigil Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Aphelios fires a concentrated blast of moonlight that explodes when it hits a champion, dealing physical damage to surrounding enemies. Then, Aphelios attacks all champions hit with his main-hand weapon. {{ Spell_ApheliosR_WeaponMod_ }}
