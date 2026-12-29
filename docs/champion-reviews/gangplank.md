# Gangplank combat review

Patch: 16.24

## P - Trial by Fire

Coverage: out-of-scope

Description signature: 384555e46ef58dfeda5a8664793ed2241e3e87e47eaf22940ae0619245ed5476

- championDetail: 91625988c43a881ca80b81eb1c9031f2df8e0bf38d23e7e501bfc93094110ac0
- championBin: 315d82c75f96975edc7bddf9f4afeabb3a4d03656b18972f710a69a4c7ba5189

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Trial by Fire

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Every few seconds, Gangplank's melee strike will set his opponent on fire.

## Q - Parrrley

Coverage: partial

Description signature: b7cd32ddc583ed4bdbb037241554f263f89f8999349b4a17c2d5f71a6b04d50c

- championDetail: 91625988c43a881ca80b81eb1c9031f2df8e0bf38d23e7e501bfc93094110ac0
- championBin: 315d82c75f96975edc7bddf9f4afeabb3a4d03656b18972f710a69a4c7ba5189

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Parrrley Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Parrrley Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Gangplank fires a bullet dealing physical damage. If this kills the target, Gangplank gains an additional Gold and Silver Serpents. Gangplank can spend Silver Serpents in the shop to upgrade Cannon Barrage.

## W - Remove Scurvy

Coverage: out-of-scope

Description signature: 8e834337a4297422c31453bef60764511ef938b2fbadf63588d226c5207bd151

- championDetail: 91625988c43a881ca80b81eb1c9031f2df8e0bf38d23e7e501bfc93094110ac0
- championBin: 315d82c75f96975edc7bddf9f4afeabb3a4d03656b18972f710a69a4c7ba5189

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Remove Scurvy

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Gangplank consumes a large amount of citrus fruit, removing all Disabling effects and restoring plus % missing Health.

## E - Powder Keg

Coverage: unsupported

Description signature: 75b0c1436bc5a023ccb1a3fde88a4ba2f2ef27c64965dd0bf73e1841a74cb4b7

- championDetail: 91625988c43a881ca80b81eb1c9031f2df8e0bf38d23e7e501bfc93094110ac0
- championBin: 315d82c75f96975edc7bddf9f4afeabb3a4d03656b18972f710a69a4c7ba5189

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

### Powder Keg Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: stacking-proc
- Reason: The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

Gangplank places a powder keg that can be attacked by Gangplank and enemy champions for seconds. When an enemy destroys it, the keg is defused. When Gangplank destroys it, it explodes, Slowing by % for seconds and dealing the Attack's damage, ignoring % Armor. Champions take an additional physical damage. Keg health decays every seconds. Keg explosions detonate other kegs with overlapping blast zones, but don't deal damage to the same target more than once. Keg explosions triggered by Parrrley will grant the bonus gold for targets killed.

## R - Cannon Barrage

Coverage: partial

Description signature: 9fcd00393595550b166d7f8b041e3315f0e645342aeda35b1eba3e95389d71df

- championDetail: 91625988c43a881ca80b81eb1c9031f2df8e0bf38d23e7e501bfc93094110ac0
- championBin: 315d82c75f96975edc7bddf9f4afeabb3a4d03656b18972f710a69a4c7ba5189

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

### Cannon Barrage Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Cannon Barrage Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: scheduled-damage
- Reason: The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

Gangplank signals his ship to fire waves of cannonballs anywhere on the map over seconds. Each wave Slows by % for seconds and deals magic damage. Maximum damage: This Ability can be upgraded in the shop via Parrrley. Fire at Will: Fires 6 additional waves of cannonballs. Death's Daughter: Fires a Mega-Cannonball that deals true damage and Slows by % for second. Raise Morale: Allies inside Cannon Barrage gain % Move Speed for seconds.
