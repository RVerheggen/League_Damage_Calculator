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

Coverage: modeled

Description signature: beec3f5983cd294f5af20ed84c50cd63b99fe172293f219193b13f3989ff4d53

- championDetail: de5d1d5010e87b6f2a0dadde416eacdd483d2548a4a14271e6b8aa95bc83683c
- championBin: e1b41f038162a38a7441711ef683b7b94d6f823d4ffdff3a28996a83eb8c218f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Piercing Darkness Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Piercing Darkness Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

Q is ready 1 seconds sooner

## W - Last Embrace

Coverage: modeled

Description signature: 3c320b8dd0724cfe1d1e35d0795e4a1271bf4387a7addd7a22fe7de2bcb13980

- championDetail: de5d1d5010e87b6f2a0dadde416eacdd483d2548a4a14271e6b8aa95bc83683c
- championBin: e1b41f038162a38a7441711ef683b7b94d6f823d4ffdff3a28996a83eb8c218f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Last Embrace Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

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

Coverage: modeled

Description signature: 36d67b4bcfce9139aa79a48519f0bdc9575385d76efae90c70e910911f534995

- championDetail: de5d1d5010e87b6f2a0dadde416eacdd483d2548a4a14271e6b8aa95bc83683c
- championBin: e1b41f038162a38a7441711ef683b7b94d6f823d4ffdff3a28996a83eb8c218f

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Dawning Shadow" on the champion. All values come from the patch data.

### Dawning Shadow Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Dawning Shadow Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Dawning Shadow" on the champion. All values come from the patch data.

120 / 160 / 200 / 240 / 280 + 50% AP + 1.5 per stack
