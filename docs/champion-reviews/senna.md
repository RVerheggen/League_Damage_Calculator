# Senna combat review

Patch: 16.24

## P - Absolution

Coverage: modeled

Description signature: e7b644f983b9430e532e71952c528eb4960d54f0c7a7c71a7a7d2f2ef918462b

- championDetail: de5d1d5010e87b6f2a0dadde416eacdd483d2548a4a14271e6b8aa95bc83683c
- championBin: e1b41f038162a38a7441711ef683b7b94d6f823d4ffdff3a28996a83eb8c218f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data. All values come from the patch data. All values come from the patch data. All values come from the patch data.

### Absolution Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

0.75 per stack

### Absolution Critical strike chance

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

whole steps of 0.5% per stack

### Absolution Critical strike damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

-20%

### Absolution - Relic Cannon

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

20% total AD

### Absolution - Mist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

(1% to 10% by level) target current health

## Q - Piercing Darkness

Coverage: partial

Description signature: beec3f5983cd294f5af20ed84c50cd63b99fe172293f219193b13f3989ff4d53

- championDetail: de5d1d5010e87b6f2a0dadde416eacdd483d2548a4a14271e6b8aa95bc83683c
- championBin: e1b41f038162a38a7441711ef683b7b94d6f823d4ffdff3a28996a83eb8c218f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

### Piercing Darkness Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Piercing Darkness Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: cooldown-modifier
- Reason: The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

Senna shoots a bolt of piercing shadow through an ally or enemy, dealing physical damage to enemies and Slowing them by for second(s). Restores Health to allied champions. Attacks reduce this Ability's Cooldown by second.

## W - Last Embrace

Coverage: partial

Description signature: 3c320b8dd0724cfe1d1e35d0795e4a1271bf4387a7addd7a22fe7de2bcb13980

- championDetail: de5d1d5010e87b6f2a0dadde416eacdd483d2548a4a14271e6b8aa95bc83683c
- championBin: e1b41f038162a38a7441711ef683b7b94d6f823d4ffdff3a28996a83eb8c218f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

### Last Embrace Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Last Embrace Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: scheduled-damage
- Reason: The full patch description is retained and assigned to the scheduled-damage family, but a complete reviewed binding has not been compiled yet.

Senna sends forth the Black Mist, dealing physical damage to the first enemy hit. After a second delay the target and other nearby enemies are Rooted for second(s).

## E - Curse of the Black Mist

Coverage: out-of-scope

Description signature: 39a4e2c7fcb316c5240549f5922bfa2560a24f8781933a86cb184921c2aec5c5

- championDetail: de5d1d5010e87b6f2a0dadde416eacdd483d2548a4a14271e6b8aa95bc83683c
- championBin: e1b41f038162a38a7441711ef683b7b94d6f823d4ffdff3a28996a83eb8c218f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Curse of the Black Mist

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Senna dissolves into a cloud of Black Mist for seconds, becoming a Wraith. Allied champions who enter the Mist are Camouflaged and become Wraiths when they leave. Wraiths gain Move Speed, are Unselectable, and hide their identities as long as no enemy champions are nearby.

## R - Dawning Shadow

Coverage: partial

Description signature: 36d67b4bcfce9139aa79a48519f0bdc9575385d76efae90c70e910911f534995

- championDetail: de5d1d5010e87b6f2a0dadde416eacdd483d2548a4a14271e6b8aa95bc83683c
- championBin: e1b41f038162a38a7441711ef683b7b94d6f823d4ffdff3a28996a83eb8c218f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Dawning Shadow Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Dawning Shadow Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Senna fires a beam of light that deals physical damage to all enemy champions hit. Allied champions hit in a wider area receive Shield for seconds.
