# Orianna combat review

Patch: 16.24

## P - Clockwork Windup

Coverage: unsupported

Description signature: 04524022b2ec594dbda058e2dcb5697261de8e00d21a98dd7bdf2a27d438965e

- championDetail: e332eba7759cb335363053de50d3dabb302b38d1306a0ba6e641904e1cf207e7
- championBin: 6aaa75defc664695fbcd452d78606fa1141866f9cbc42df0566be838c7846e17

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Clockwork Windup Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Orianna's Attacks deal additional magic damage. This damage increases the more Orianna Attacks the same target.

## Q - Command: Attack

Coverage: partial

Description signature: fb4d7ddf7494ac28cc8f0ddc79226de23882dbb724c06a001bc9669f4097e8c8

- championDetail: e332eba7759cb335363053de50d3dabb302b38d1306a0ba6e641904e1cf207e7
- championBin: 6aaa75defc664695fbcd452d78606fa1141866f9cbc42df0566be838c7846e17

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Command: Attack Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Command: Attack Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Orianna commands her Ball to move to an area, dealing magic damage to enemies it passes through and nearby enemies at the destination. Damage is reduced to magic damage for enemies after the first hit.

## W - Command: Dissonance

Coverage: partial

Description signature: b2e4fc4f21a481d79ebef7d15d94941153891818358416c82fcf81a91df94cae

- championDetail: e332eba7759cb335363053de50d3dabb302b38d1306a0ba6e641904e1cf207e7
- championBin: 6aaa75defc664695fbcd452d78606fa1141866f9cbc42df0566be838c7846e17

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

### Command: Dissonance Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Command: Dissonance Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: scheduled-damage
- Reason: The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

Orianna commands her Ball to release an electric pulse, dealing magic damage to surrounding enemies. The pulse leaves behind an energy field for seconds, Slowing enemies by % and granting allies % Move Speed, decaying over seconds.

## E - Command: Protect

Coverage: partial

Description signature: 28ec426695994394ff90d6a1fc9c3f5bdbdebba3134812a9f63227fb03988f42

- championDetail: e332eba7759cb335363053de50d3dabb302b38d1306a0ba6e641904e1cf207e7
- championBin: 6aaa75defc664695fbcd452d78606fa1141866f9cbc42df0566be838c7846e17

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Command: Protect Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Command: Protect Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Passive: The Ball adds Armor and Magic Resist to the allied champion it is attached to. Active: Orianna commands her Ball to attach to an allied champion, granting them Shield for seconds. Enemies the Ball passes through take magic damage.

## R - Command: Shockwave

Coverage: partial

Description signature: 5731e8d4a23a3311f41e04f363b72875047c1ecf49256487c87d00b5c493c4b6

- championDetail: e332eba7759cb335363053de50d3dabb302b38d1306a0ba6e641904e1cf207e7
- championBin: 6aaa75defc664695fbcd452d78606fa1141866f9cbc42df0566be838c7846e17

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Command: Shockwave Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Command: Shockwave Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Orianna commands her Ball to unleash a shockwave, dealing magic damage to nearby enemies and Knocking them in the direction of the Ball.
