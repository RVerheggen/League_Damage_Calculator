# Viktor combat review

Patch: 16.24

## P - Glorious Evolution

Coverage: out-of-scope

Description signature: c20cd982c8b1c8ad9df2e9fe747a6940a9c144eb532eda9c3bc5bc44f7ca149a

- championDetail: 4c769fa8327fb6f1cb0b7589df4666964e515050a56f7b9dd9db1a9fe1021682
- championBin: 08ced6db39844006931b2c48174129a6fae0864e09d0d7cc282c0481ac7ee0eb

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Glorious Evolution

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

The stronger abilities are chosen on the ability itself.

## Q - Siphon Power

Coverage: partial

Description signature: 736a6871cd77405590b9d1fc88f80ae0e04d89e8229b4f951b89085a82ea34b8

- championDetail: 4c769fa8327fb6f1cb0b7589df4666964e515050a56f7b9dd9db1a9fe1021682
- championBin: 08ced6db39844006931b2c48174129a6fae0864e09d0d7cc282c0481ac7ee0eb

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: It is not certain whether the empowered attack can critically strike. It is counted without. All values come from the patch data. Set "Siphon Power" on the champion. All values come from the patch data. Set "Siphon Power Upgraded" on the champion. All values come from the patch data.

### Siphon Power Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Siphon Power Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:112:Q:review-required
- Reason: Not included yet: It is not certain whether the empowered attack can critically strike. It is counted without.

It is not certain whether the empowered attack can critically strike. It is counted without.

### Siphon Power

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

20 / 45 / 70 / 95 / 120 + 50% AP + 100% total AD

### Siphon Power Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Siphon Power" on the champion. All values come from the patch data.

30 to 130 by level + 20% AP

### Siphon Power Upgraded Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Siphon Power Upgraded" on the champion. All values come from the patch data.

48 to 208 by level + 32% AP

## W - Gravity Field

Coverage: out-of-scope

Description signature: 2ab393e651b66726b4da1a351b8dbc935d5869b8a0349878e1f4a6edd9927cc0

- championDetail: 4c769fa8327fb6f1cb0b7589df4666964e515050a56f7b9dd9db1a9fe1021682
- championBin: 08ced6db39844006931b2c48174129a6fae0864e09d0d7cc282c0481ac7ee0eb

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Gravity Field

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Viktor deploys a gravitational imprisonment device for seconds, Slowing enemies inside it by %. Enemies who remain within its radius for 1.25 seconds are Stunned for seconds. Upgraded Passive: Viktor's Abilities Slow by % for 1 second.

## E - Hextech Ray

Coverage: modeled

Description signature: 1e24be1b07cad930126e01334ac91d4867e67ac5791fc43e3720705416f71996

- championDetail: 4c769fa8327fb6f1cb0b7589df4666964e515050a56f7b9dd9db1a9fe1021682
- championBin: 08ced6db39844006931b2c48174129a6fae0864e09d0d7cc282c0481ac7ee0eb

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Hextech Ray Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Arcane Storm

Coverage: modeled

Description signature: d37c1f7500669633a04d45f0e90a53223e175ea03a8496c8b96e45ee899685a8

- championDetail: 4c769fa8327fb6f1cb0b7589df4666964e515050a56f7b9dd9db1a9fe1021682
- championBin: 08ced6db39844006931b2c48174129a6fae0864e09d0d7cc282c0481ac7ee0eb

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Arcane Storm Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
