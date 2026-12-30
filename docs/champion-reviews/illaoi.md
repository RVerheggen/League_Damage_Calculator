# Illaoi combat review

Patch: 16.24

## P - Prophet of an Elder God

Coverage: modeled

Description signature: 0a1c6b09e0f5449f7e0209a50df80b292fddd9aa7a988ff98f2fc0d56b84899a

- championDetail: 4e9746e04db858f1b17dd2752c76d30e4380b3272d32111c554ac9f0e86bfef3
- championBin: f0d80a438e786df4ef62e2235eec92f7e48f96c093ab2e82c23d0b84ee4006a2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Prophet of an Elder God - Tentacles

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

damage of Tentacle Smash per slam, where slams after the first deal less

## Q - Tentacle Smash

Coverage: modeled

Description signature: 65e259655ad35384eb49304a41f7936fe21d2981b0f5e1f6d2fe0c0a5c8dd474

- championDetail: 4e9746e04db858f1b17dd2752c76d30e4380b3272d32111c554ac9f0e86bfef3
- championBin: f0d80a438e786df4ef62e2235eec92f7e48f96c093ab2e82c23d0b84ee4006a2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Tentacle Smash Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Harsh Lesson

Coverage: modeled

Description signature: b5e9f26715ffa495153fe4b7346fb79a519f9b47e359b7394831a2d2e9e954b1

- championDetail: 4e9746e04db858f1b17dd2752c76d30e4380b3272d32111c554ac9f0e86bfef3
- championBin: f0d80a438e786df4ef62e2235eec92f7e48f96c093ab2e82c23d0b84ee4006a2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set the number of Tentacle slams on the attack that follows.

### Harsh Lesson

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

max(20 / 30 / 40 / 50 / 60, (3 / 3.5 / 4 / 4.5 / 5% + 3.5% per 100 total AD) target max health)

### Harsh Lesson

- Relevance: both
- Disposition: custom
- Coverage: modeled
- Template or handler: none
- Reason: Set the number of Tentacle slams on the attack that follows.

Set the number of Tentacle slams on the attack that follows.

## E - Test of Spirit

Coverage: out-of-scope

Description signature: 86d29563f27d036774d7cbdec231230711e1c784554d19c38e656f2400dfc5c1

- championDetail: 4e9746e04db858f1b17dd2752c76d30e4380b3272d32111c554ac9f0e86bfef3
- championBin: f0d80a438e786df4ef62e2235eec92f7e48f96c093ab2e82c23d0b84ee4006a2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Test of Spirit

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Illaoi pulls the spirit from an enemy champion for seconds. The spirit can be damaged like a champion, with of that damage echoing to its owner. If the spirit dies or the target leaves its range, the target becomes marked for seconds and is Slowed by % for seconds. Marked enemies spawn Tentacles if possible. Tentacles will automatically Slam at spirits and marked enemies once every seconds.

## R - Leap of Faith

Coverage: modeled

Description signature: ea26b15313b66b82fb21392621db5e8724b76aa74134fbd9b798ac3893fd84cb

- championDetail: 4e9746e04db858f1b17dd2752c76d30e4380b3272d32111c554ac9f0e86bfef3
- championBin: f0d80a438e786df4ef62e2235eec92f7e48f96c093ab2e82c23d0b84ee4006a2

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Leap of Faith Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Leap of Faith Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

W has a short fixed cooldown after Leap of Faith
