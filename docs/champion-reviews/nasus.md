# Nasus combat review

Patch: 16.24

## P - Soul Eater

Coverage: out-of-scope

Description signature: 99c5d24b4add3aa80b86b61a70d4a71d9450dd034957594dffeaf1f7c636ffb8

- championDetail: f1014d26980cef1cef89170171e573290be782d7197ab6801bbf02b56fd9bcb4
- championBin: 568189bbffbead59336a90cc7be61cfdb59205ceafdca4dc0c2476b4b5a70663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Soul Eater

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only restores health or mana.

## Q - Siphoning Strike

Coverage: modeled

Description signature: 6478f9fa80a16a16e28e7146faf520c25606a9086702852d5b57b32ef68802bc

- championDetail: f1014d26980cef1cef89170171e573290be782d7197ab6801bbf02b56fd9bcb4
- championBin: 568189bbffbead59336a90cc7be61cfdb59205ceafdca4dc0c2476b4b5a70663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Siphoning Strike

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

30 / 50 / 70 / 90 / 110 + number of stacks + (critical strike multiplier - 1) x 30 / 50 / 70 / 90 / 110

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

Coverage: modeled

Description signature: 2faf081b8647e76a17745a78e1bbc3826f83d824cf24f8b12ad8a66e5514cf42

- championDetail: f1014d26980cef1cef89170171e573290be782d7197ab6801bbf02b56fd9bcb4
- championBin: 568189bbffbead59336a90cc7be61cfdb59205ceafdca4dc0c2476b4b5a70663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Spirit Fire Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Spirit Fire Armor Reduction

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: All values come from the patch data.

30 / 35 / 40 / 45 / 50%

## R - Fury of the Sands

Coverage: modeled

Description signature: fa38a2a78a0f01e997185c3c32d2e1c019590c37e47c886eeebd5cdf24ff766e

- championDetail: f1014d26980cef1cef89170171e573290be782d7197ab6801bbf02b56fd9bcb4
- championBin: 568189bbffbead59336a90cc7be61cfdb59205ceafdca4dc0c2476b4b5a70663

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data. Set "Fury of the Sands" on the champion. All values come from the patch data.

### Fury of the Sands Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Fury of the Sands Active

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

the shorter Siphoning Strike cooldown and the extra health

### Fury of the Sands Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

Q is ready 50% of the cooldown sooner

### Fury of the Sands Max health

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

300 / 450 / 600 / 750 / 900

### Fury of the Sands Max health

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Fury of the Sands" on the champion. All values come from the patch data.

300 / 450 / 600 / 750 / 900

### Fury of the Sands Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Fury of the Sands" on the champion. All values come from the patch data.

40 / 55 / 70 / 85 / 100

### Fury of the Sands Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Fury of the Sands" on the champion. All values come from the patch data.

40 / 55 / 70 / 85 / 100
