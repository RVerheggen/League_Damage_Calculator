# Taric combat review

Patch: 16.24

## P - Bravado

Coverage: unsupported

Description signature: 94abffc61256af5d03e62ec20ea5ddd3b3b1da9f5d9b7296d4cb1c5a77df121a

- championDetail: 2558334ba936a44e9869769c80a3321bf0fc3005f82406335e17080b958adfc8
- championBin: 8e74437cd6ba9795280f17f2fccf2ae2d5be94afdf3fd89aa0cb932fd8ff8474

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

A spellcast empowers two attacks with damage, attack speed, and cooldown changes. The source is assigned to the limited-attack-state family, but a complete reviewed binding has not been compiled yet.

### Bravado Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: limited-attack-state
- Reason: A spellcast empowers two attacks with damage, attack speed, and cooldown changes. The source is assigned to the limited-attack-state family, but a complete reviewed binding has not been compiled yet.

Spellcasts empower Taric's next 2 basic attacks to deal bonus magic damage, reduce his spell cooldowns, and attack in quick succession.

## Q - Starlight's Touch

Coverage: out-of-scope

Description signature: 267b1bc7b730be0c94f802b101399a924e303174d87cb314323615ec00904243

- championDetail: 2558334ba936a44e9869769c80a3321bf0fc3005f82406335e17080b958adfc8
- championBin: 8e74437cd6ba9795280f17f2fccf2ae2d5be94afdf3fd89aa0cb932fd8ff8474

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Starlight's Touch

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Passive: Gain a stack (max ) every seconds and when hitting a Bravado Attack. Active: Consume all stacks to restore Health per stack to nearby ally champions ( at stacks).

## W - Bastion

Coverage: unsupported

Description signature: 86946ff7323fe94277531e3ffc9630bf08fe4ac371018e081f4c667ab3926e49

- championDetail: 2558334ba936a44e9869769c80a3321bf0fc3005f82406335e17080b958adfc8
- championBin: 8e74437cd6ba9795280f17f2fccf2ae2d5be94afdf3fd89aa0cb932fd8ff8474

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Bastion Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Passive: Taric gains Armor and forms a tether between him and the ally bound by this Ability. As long as they are near each other, the ally gains Armor and Taric casts all his Abilities from both himself and his linked ally. Active: Taric binds to an ally champion, granting a % max Health Shield for seconds.

## E - Dazzle

Coverage: modeled

Description signature: 61246229c26e303f16d4daceae6b53645a7032f61093bf5c9399ea8fa053b991

- championDetail: 2558334ba936a44e9869769c80a3321bf0fc3005f82406335e17080b958adfc8
- championBin: 8e74437cd6ba9795280f17f2fccf2ae2d5be94afdf3fd89aa0cb932fd8ff8474

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Dazzle is a direct damage formula built from the patch data. The structured formula combines AP and bonus armor.

### Dazzle

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Compiled as one structured formula for the generic direct-damage evaluator.

The structured formula combines AP and bonus armor.

## R - Cosmic Radiance

Coverage: out-of-scope

Description signature: a6502437784c9d654c49c7d8dc5778778948bea4e54587ec36796847dc102b46

- championDetail: 2558334ba936a44e9869769c80a3321bf0fc3005f82406335e17080b958adfc8
- championBin: 8e74437cd6ba9795280f17f2fccf2ae2d5be94afdf3fd89aa0cb932fd8ff8474

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Cosmic Radiance

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Taric calls down protection from the heavens. After seconds, nearby ally champions become invulnerable for seconds.
