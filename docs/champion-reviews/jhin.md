# Jhin combat review

Patch: 16.24

## P - Whisper

Coverage: modeled

Description signature: 624aeb0fd075d1a6dabc563cf823e7440310b5ea1669377c294aa941e8649224

- championDetail: 4e2a52329ef36d08d9153f16e836918711f25cbf2d6919ccc08872e6b6d3a0b8
- championBin: 80a59ac91082d2740397f9a111a284c8c6c11a046c1493f4491d50b349cff47f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data. All values come from the patch data.

### Whisper Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

4% to 44% by level + 35% per 100% total critical chance + 30% per 100% bonus attack speed

### Whisper Critical strike damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

-25%

### Whisper - Final Shot replaces the attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: attack-cycle
- Reason: All values come from the patch data.

(100% total critical damage) x 100% total AD + (15% to 25% by level) target missing health physical

## Q - Dancing Grenade

Coverage: partial

Description signature: 422c8259b61bdb3aa1bfa295c4080abf5b87edbff6dabe3ff1c00d7b7403bd4b

- championDetail: 4e2a52329ef36d08d9153f16e836918711f25cbf2d6919ccc08872e6b6d3a0b8
- championBin: 80a59ac91082d2740397f9a111a284c8c6c11a046c1493f4491d50b349cff47f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Dancing Grenade Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Dancing Grenade Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Jhin launches a cartridge that deals physical damage before bouncing to a nearby enemy that has not been hit yet. The cartridge can hit a maximum of times. Enemies that die shortly after being hit increase the damage of subsequent hits by %.

## W - Deadly Flourish

Coverage: partial

Description signature: 94716d24d18f84f8eea40683a6721c4bb42cce57e11c639ec0fbdad0f85c5ae2

- championDetail: 4e2a52329ef36d08d9153f16e836918711f25cbf2d6919ccc08872e6b6d3a0b8
- championBin: 80a59ac91082d2740397f9a111a284c8c6c11a046c1493f4491d50b349cff47f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Deadly Flourish Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Deadly Flourish Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Jhin fires a long range shot dealing physical damage to the first champion hit and other enemies along the way. If this skill strikes a champion that has been damaged by an allied champion within the last seconds, it will Root them for seconds and grant Jhin Whisper's Move Speed.

## E - Captive Audience

Coverage: partial

Description signature: 89ef4373f3f9dbc334ce6c82fe766e3af7769e44839790e4aedf18692ad9b26a

- championDetail: 4e2a52329ef36d08d9153f16e836918711f25cbf2d6919ccc08872e6b6d3a0b8
- championBin: 80a59ac91082d2740397f9a111a284c8c6c11a046c1493f4491d50b349cff47f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

### Captive Audience Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Captive Audience Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: stacking-proc
- Reason: The full patch description is retained and assigned to the stacking-proc family, but a complete reviewed binding has not been compiled yet.

Passive: Champions Jhin kills will create and detonate a Lotus Trap at their location. Active: Jhin places an invisible Lotus Trap for minutes that creates a zone that Slows by % when stepped on by an enemy. After seconds, the trap detonates, dealing magic damage. This ability has 2 charges ( second refresh).

## R - Curtain Call

Coverage: partial

Description signature: 08ab07bc077ff537e8c14cba3a2a2fb63a7fa11e50de255096b15aef702633ea

- championDetail: 4e2a52329ef36d08d9153f16e836918711f25cbf2d6919ccc08872e6b6d3a0b8
- championBin: 80a59ac91082d2740397f9a111a284c8c6c11a046c1493f4491d50b349cff47f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: critical strikes.

### Curtain Call Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Curtain Call Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:202:R:review-required
- Reason: Not included yet: Also open: critical strikes.

Also open: critical strikes.
