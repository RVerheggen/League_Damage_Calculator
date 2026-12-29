# Nasus combat review

Patch: 16.24

## P - Soul Eater

Coverage: out-of-scope

Description signature: 99c5d24b4add3aa80b86b61a70d4a71d9450dd034957594dffeaf1f7c636ffb8

- championDetail: f1014d26980cef1cef89170171e573290be782d7197ab6801bbf02b56fd9bcb4
- championBin: 568189bbffbead59336a90cc7be61cfdb59205ceafdca4dc0c2476b4b5a70663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Soul Eater

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Nasus drains his foe's spiritual energy, giving him bonus Life Steal.

## Q - Siphoning Strike

Coverage: partial

Description signature: 6478f9fa80a16a16e28e7146faf520c25606a9086702852d5b57b32ef68802bc

- championDetail: f1014d26980cef1cef89170171e573290be782d7197ab6801bbf02b56fd9bcb4
- championBin: 568189bbffbead59336a90cc7be61cfdb59205ceafdca4dc0c2476b4b5a70663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Siphoning Strike Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Siphoning Strike Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Nasus' next Attack deals physical damage. Killing an enemy with this Attack permanently increases its damage by , increased to against champions, large minions and large jungle monsters.

## W - Wither

Coverage: out-of-scope

Description signature: e01b0fc2614f2ca51811089d57ce0b8bc821a60b130ace29bd4321c148bb3799

- championDetail: f1014d26980cef1cef89170171e573290be782d7197ab6801bbf02b56fd9bcb4
- championBin: 568189bbffbead59336a90cc7be61cfdb59205ceafdca4dc0c2476b4b5a70663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Wither

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Nasus ages a champion, Slowing them by %, increasing to % over seconds. Their Attack Speed is also reduced by % of the Slow.

## E - Spirit Fire

Coverage: partial

Description signature: 2faf081b8647e76a17745a78e1bbc3826f83d824cf24f8b12ad8a66e5514cf42

- championDetail: f1014d26980cef1cef89170171e573290be782d7197ab6801bbf02b56fd9bcb4
- championBin: 568189bbffbead59336a90cc7be61cfdb59205ceafdca4dc0c2476b4b5a70663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: changes to armor or magic resist.

### Spirit Fire Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Spirit Fire Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:75:E:review-required
- Reason: Not included yet: Also open: changes to armor or magic resist.

Also open: changes to armor or magic resist.

## R - Fury of the Sands

Coverage: partial

Description signature: fa38a2a78a0f01e997185c3c32d2e1c019590c37e47c886eeebd5cdf24ff766e

- championDetail: f1014d26980cef1cef89170171e573290be782d7197ab6801bbf02b56fd9bcb4
- championBin: 568189bbffbead59336a90cc7be61cfdb59205ceafdca4dc0c2476b4b5a70663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: changes to armor or magic resist, cooldown changes.

### Fury of the Sands Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Fury of the Sands Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:75:R:review-required
- Reason: Not included yet: Also open: changes to armor or magic resist, cooldown changes.

Also open: changes to armor or magic resist, cooldown changes.
