# Ahri combat review

Patch: 16.24

## P - Essence Theft

Coverage: out-of-scope

Description signature: 415e744aa96c166a19638f3f043a02654da511373f08d4ac582f499b57b20536

- championDetail: c0fdce0fef253eaea789cd08d712f84338eeecb233a08731ad2bec40126f26ac
- championBin: 14aab97b0d1f11b3073d2221c6e3ba0704892a40a7193867b8783fcac1b5e4ba

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Essence Theft

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

After killing 9 minions or monsters, Ahri heals. After taking down an enemy champion, Ahri heals for a greater amount.

## Q - Orb of Deception

Coverage: modeled

Description signature: 04fcaff27f1a3a675d09d45ff4af123a6790d18cd7ea39e3930322c2fcadee08

- championDetail: c0fdce0fef253eaea789cd08d712f84338eeecb233a08731ad2bec40126f26ac
- championBin: 14aab97b0d1f11b3073d2221c6e3ba0704892a40a7193867b8783fcac1b5e4ba

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Orb of Deception Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Fox-Fire

Coverage: modeled

Description signature: 5455bd8275a09f48d67287b648d11edef7f35a04073cf2807a6826bf68f712d2

- championDetail: c0fdce0fef253eaea789cd08d712f84338eeecb233a08731ad2bec40126f26ac
- championBin: 14aab97b0d1f11b3073d2221c6e3ba0704892a40a7193867b8783fcac1b5e4ba

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Fox-Fire Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Charm

Coverage: partial

Description signature: e565886d91f21a61b12d9313c2131c156545f64339383338b2bc9b5a580ef680

- championDetail: c0fdce0fef253eaea789cd08d712f84338eeecb233a08731ad2bec40126f26ac
- championBin: 14aab97b0d1f11b3073d2221c6e3ba0704892a40a7193867b8783fcac1b5e4ba

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Charm Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Charm Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Ahri blows a kiss that Charms the first enemy hit for seconds and deals magic damage.

## R - Spirit Rush

Coverage: modeled

Description signature: f45bd084a16208b148c7f47fda4626732a78fa3247761cff486976d9126d5d65

- championDetail: c0fdce0fef253eaea789cd08d712f84338eeecb233a08731ad2bec40126f26ac
- championBin: 14aab97b0d1f11b3073d2221c6e3ba0704892a40a7193867b8783fcac1b5e4ba

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Spirit Rush Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
