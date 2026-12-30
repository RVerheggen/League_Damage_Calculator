# Alistar combat review

Patch: 16.24

## P - Triumphant Roar

Coverage: out-of-scope

Description signature: d8c42af5acc8f9ad7f827bac32931969d5242baa82957391186d38fd8a6f7f94

- championDetail: ccc9e4cf60f1baa65d51d78fdb82ff7e0b1377e4132470a999bf728be0dfdf82
- championBin: 53892fbad8cc2211ce46b07d87a248e92ea32c9f4b10a050f67f04d65eba8425

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Triumphant Roar

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only restores health or mana.

## Q - Pulverize

Coverage: modeled

Description signature: bc06d190129fd05b0c0da4e2221100c982e72753c263ae6ffa06ebef80d9daad

- championDetail: ccc9e4cf60f1baa65d51d78fdb82ff7e0b1377e4132470a999bf728be0dfdf82
- championBin: 53892fbad8cc2211ce46b07d87a248e92ea32c9f4b10a050f67f04d65eba8425

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Pulverize Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Headbutt

Coverage: modeled

Description signature: 5fba06c96948b6bdeba208f8f55b273e0f4bbde42ba9b51a7eb135f0cd93230b

- championDetail: ccc9e4cf60f1baa65d51d78fdb82ff7e0b1377e4132470a999bf728be0dfdf82
- championBin: 53892fbad8cc2211ce46b07d87a248e92ea32c9f4b10a050f67f04d65eba8425

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Headbutt Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Trample

Coverage: modeled

Description signature: 1a2d92641939cab1ee168f939fb3b0ae10a2dbe3bf54f1dc79da8ca7f330a191

- championDetail: ccc9e4cf60f1baa65d51d78fdb82ff7e0b1377e4132470a999bf728be0dfdf82
- championBin: 53892fbad8cc2211ce46b07d87a248e92ea32c9f4b10a050f67f04d65eba8425

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Trample Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Trample

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

20 to 275 by level

## R - Unbreakable Will

Coverage: modeled

Description signature: a51c2c880626c3de9be444d94a49b1668f274a12d87c8beac0f5ccd5b0ee0fb2

- championDetail: ccc9e4cf60f1baa65d51d78fdb82ff7e0b1377e4132470a999bf728be0dfdf82
- championBin: 53892fbad8cc2211ce46b07d87a248e92ea32c9f4b10a050f67f04d65eba8425

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Unbreakable Will" on the champion. All values come from the patch data.

### Unbreakable Will

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Unbreakable Will" on the champion. All values come from the patch data.

55 / 65 / 75 / 85 / 95% less damage
