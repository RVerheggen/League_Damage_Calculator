# Morgana combat review

Patch: 16.24

## P - Soul Siphon

Coverage: out-of-scope

Description signature: 04a1cafc1df43e9678afae1c24da3edee5d89bf8bf81c72247630a489edb3c6e

- championDetail: 02fc532347817355c7052ee658f0437e6b24d780af93fcfd7272630eaf7e2b11
- championBin: bce24c1500a45f69b9ea823d50af74a686c8614c740a5bb8bb7d8469ce79917b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Soul Siphon

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only restores health or mana.

## Q - Dark Binding

Coverage: modeled

Description signature: 8721e113c883f21fdcf505627202a556f5d2d7e63637b2c68f57b67b8451ec57

- championDetail: 02fc532347817355c7052ee658f0437e6b24d780af93fcfd7272630eaf7e2b11
- championBin: bce24c1500a45f69b9ea823d50af74a686c8614c740a5bb8bb7d8469ce79917b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Dark Binding Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Tormented Shadow

Coverage: modeled

Description signature: f7faba7ecbc4c6e86f84f6069698c36930b8393949c7977d10292908fc121aa7

- championDetail: 02fc532347817355c7052ee658f0437e6b24d780af93fcfd7272630eaf7e2b11
- championBin: bce24c1500a45f69b9ea823d50af74a686c8614c740a5bb8bb7d8469ce79917b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Tormented Shadow Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Tormented Shadow Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

W is ready 5% of the cooldown sooner per hit

### Tormented Shadow Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

W is ready 5% of the cooldown sooner

## E - Black Shield

Coverage: modeled

Description signature: 1fabe84016aa06ca088a59cf37038a6aeb7945be0e85b71e8412598125967a7c

- championDetail: 02fc532347817355c7052ee658f0437e6b24d780af93fcfd7272630eaf7e2b11
- championBin: bce24c1500a45f69b9ea823d50af74a686c8614c740a5bb8bb7d8469ce79917b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Black Shield" on the champion. All values come from the patch data.

### Black Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Black Shield" on the champion. All values come from the patch data.

100 / 155 / 210 / 265 / 320 + 70% AP

## R - Soul Shackles

Coverage: modeled

Description signature: f292d5681663a8c7181c9942f804b552d1ee085471e01c7cdae68a9642b7b0fa

- championDetail: 02fc532347817355c7052ee658f0437e6b24d780af93fcfd7272630eaf7e2b11
- championBin: bce24c1500a45f69b9ea823d50af74a686c8614c740a5bb8bb7d8469ce79917b

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Soul Shackles Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
