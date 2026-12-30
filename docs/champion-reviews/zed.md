# Zed combat review

Patch: 16.24

## P - Contempt for the Weak

Coverage: modeled

Description signature: c6c958eb7bf4ecfced7eca73c2da89cce0feec233c712f87aacb00535c14c2d4

- championDetail: 62c23d30babcab28a96e68a2a4ae43ade5ad511852cf7e75ebbf7c6466e724bf
- championBin: 1f5fe200a7f140d45369628a394bf5e6d802af5a18f3c5bcc9dcd86ed902bc5e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Contempt for the Weak

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

(5% to 10% by level) target max health

## Q - Razor Shuriken

Coverage: modeled

Description signature: 852cfa55330549e954d56bdf5c43f4c81557cd0205b014f54fb3150eb61b5760

- championDetail: 62c23d30babcab28a96e68a2a4ae43ade5ad511852cf7e75ebbf7c6466e724bf
- championBin: 1f5fe200a7f140d45369628a394bf5e6d802af5a18f3c5bcc9dcd86ed902bc5e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Razor Shuriken Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Living Shadow

Coverage: out-of-scope

Description signature: e8b912a981bfd044bbfe6b51e7bc7664187ef1551814542078a02be5ee992710

- championDetail: 62c23d30babcab28a96e68a2a4ae43ade5ad511852cf7e75ebbf7c6466e724bf
- championBin: 1f5fe200a7f140d45369628a394bf5e6d802af5a18f3c5bcc9dcd86ed902bc5e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Living Shadow

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Passive: Zed gains Energy whenever he and his Shadows strike an enemy with the same Ability. Active: Zed's Shadow dashes forward, remaining in place for seconds. Recasting this Ability will cause Zed to switch positions with this Shadow.

## E - Shadow Slash

Coverage: modeled

Description signature: 1b04c971f30c9c3982b701e2944b1ef9e9ba07276ef35f7eb5fa1f370b15fc22

- championDetail: 62c23d30babcab28a96e68a2a4ae43ade5ad511852cf7e75ebbf7c6466e724bf
- championBin: 1f5fe200a7f140d45369628a394bf5e6d802af5a18f3c5bcc9dcd86ed902bc5e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Shadow Slash Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Shadow Slash Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

W is ready 3 seconds sooner

## R - Death Mark

Coverage: partial

Description signature: eb8b9303b1feb15d7931e68a4a3bd9971a242389b31de77fe75f7d4086727dfa

- championDetail: 62c23d30babcab28a96e68a2a4ae43ade5ad511852cf7e75ebbf7c6466e724bf
- championBin: 1f5fe200a7f140d45369628a394bf5e6d802af5a18f3c5bcc9dcd86ed902bc5e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: The share of the damage dealt during the mark that it repeats is not included. Its own damage counts right away instead of at the end of the mark.

### Death Mark Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Death Mark Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:238:R:review-required
- Reason: Not included yet: The share of the damage dealt during the mark that it repeats is not included. Its own damage counts right away instead of at the end of the mark.

The share of the damage dealt during the mark that it repeats is not included. Its own damage counts right away instead of at the end of the mark.
