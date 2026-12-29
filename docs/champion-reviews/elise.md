# Elise combat review

Patch: 16.24

## P - Spider Queen

Coverage: unsupported

Description signature: ea6005e622c416704d6cbb7bd132116dbad7bee4fb1696e58a24501fec73123c

- championDetail: 45b8b6b68aca01badebf9ada02dd62022120a84a975132606a45ca154efe96cc
- championBin: d46da9d15cb5af24a37ab2c56a6d4f07536bc532d7b0635656574ac9f1125db7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Spider Queen Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Human Form: When Elise's abilities hit an enemy, she gains a dormant Spiderling. Spider Form: Basic attacks deal bonus magic damage and restore health to Elise.

## Q - Neurotoxin / Venomous Bite

Coverage: partial

Description signature: 48312da58e6526b8c42b415b8b9efc0a0fdb0261b90fcea1f8d8ad5ddf8ebfc8

- championDetail: 45b8b6b68aca01badebf9ada02dd62022120a84a975132606a45ca154efe96cc
- championBin: d46da9d15cb5af24a37ab2c56a6d4f07536bc532d7b0635656574ac9f1125db7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Neurotoxin / Venomous Bite Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Neurotoxin / Venomous Bite Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Human Form: Elise injects neurotoxin, dealing plus current Health magic damage.

## W - Volatile Spiderling / Skittering Frenzy

Coverage: partial

Description signature: d2136e9b2fbda4acd4c5c5b5a0cf76fd3e01a689a9b7a3c7a543508726f9255e

- championDetail: 45b8b6b68aca01badebf9ada02dd62022120a84a975132606a45ca154efe96cc
- championBin: d46da9d15cb5af24a37ab2c56a6d4f07536bc532d7b0635656574ac9f1125db7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

### Volatile Spiderling / Skittering Frenzy Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Volatile Spiderling / Skittering Frenzy Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: scheduled-damage
- Reason: The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

Human Form: Elise summons an explosive spider that moves to a location and explodes when it nears an enemy or after 3 seconds. The spider deals magic damage.

## E - Cocoon / Rappel

Coverage: out-of-scope

Description signature: f0535f20e4428b0c6c2ace9c32d2cdb8354727b3039c3116d3665c23516c88ec

- championDetail: 45b8b6b68aca01badebf9ada02dd62022120a84a975132606a45ca154efe96cc
- championBin: d46da9d15cb5af24a37ab2c56a6d4f07536bc532d7b0635656574ac9f1125db7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Cocoon / Rappel

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Human Form: Elise fires a cocoon, Stunning and revealing the first enemy hit for seconds.

## R - Spider Form

Coverage: out-of-scope

Description signature: a634e76f61b532efc965c1ddfc27f37cc501ced920b1a0e52d9151e3d21e7388

- championDetail: 45b8b6b68aca01badebf9ada02dd62022120a84a975132606a45ca154efe96cc
- championBin: d46da9d15cb5af24a37ab2c56a6d4f07536bc532d7b0635656574ac9f1125db7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Spider Form

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Human Form: Elise transforms into a menacing spider, becoming melee, gaining access to Spider Form Abilities and summons all dormant Spiderlings.
