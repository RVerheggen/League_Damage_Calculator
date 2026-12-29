# K'Sante combat review

Patch: 16.24

## P - Dauntless Instinct

Coverage: modeled

Description signature: 353c658ddc82af41185408d6a23a471b46611d028df5bd0eee04b125c421decf

- championDetail: 310c2897908204c0ca4095e80acc04f37d55bf0ea70de8d45663dae2fb190ab2
- championBin: 2f32d1c6ae7237edfb51ea2a5afb87768fa7cf790fcd73ed665335ea71189012

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "All Out" on a combo step. All values come from the patch data.

### Dauntless Instinct

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: mark-and-consume
- Reason: All values come from the patch data.

12 + (1% to 2% by level) target max health

### Dauntless Instinct - All Out

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: Set "All Out" on a combo step. All values come from the patch data.

(1% + 1% per 100 bonus armor + 1% per 100 bonus magic resist) target max health

## Q - Ntofo Strikes

Coverage: partial

Description signature: 4223fbf71d1794a8d7bb93a44b438ad74a95fc2cad3e8cbf08ff1d5750d0713d

- championDetail: 310c2897908204c0ca4095e80acc04f37d55bf0ea70de8d45663dae2fb190ab2
- championBin: 2f32d1c6ae7237edfb51ea2a5afb87768fa7cf790fcd73ed665335ea71189012

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

### Ntofo Strikes Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Ntofo Strikes Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: cooldown-modifier
- Reason: The full patch description is retained and assigned to the cooldown-modifier family, but a complete reviewed binding has not been compiled yet.

K'Sante slams his weapon, dealing physical damage and Slowing enemies by % for s. If he hits, he gains a stack of Ntofo Strikes for seconds. At 2 stacks, he instead fires a shockwave that Stuns and Pulls enemies for second. All Out: Cooldown is reduced by %.

## W - Path Maker

Coverage: partial

Description signature: 604b65fa1d6e38bc70c76de63f29857e9febe035d5f888e4a153f547c7e3908b

- championDetail: 310c2897908204c0ca4095e80acc04f37d55bf0ea70de8d45663dae2fb190ab2
- championBin: 2f32d1c6ae7237edfb51ea2a5afb87768fa7cf790fcd73ed665335ea71189012

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: The bonus true damage during All Out is not included. Also open: cooldown changes.

### Path Maker Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Path Maker Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:897:W:review-required
- Reason: Not included yet: The bonus true damage during All Out is not included. Also open: cooldown changes.

The bonus true damage during All Out is not included. Also open: cooldown changes.

## E - Footwork

Coverage: unsupported

Description signature: 6dd048439905c082a56690b2fcf124b1ccdbcb076c63f3857dbdb26d9702d285

- championDetail: 310c2897908204c0ca4095e80acc04f37d55bf0ea70de8d45663dae2fb190ab2
- championBin: 2f32d1c6ae7237edfb51ea2a5afb87768fa7cf790fcd73ed665335ea71189012

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Footwork Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

K'Sante dashes, gaining Shield for seconds. If dashing to an ally, the distance of the dash is significantly increased and the ally is also Shielded. All Out: Cooldown is decreased by % and dash speed is increased.

## R - All Out

Coverage: partial

Description signature: 2c7d8a33d8962fee77b6438ac9a1e7903bfbfb1e3b48f1819fd584e94e6e4ecd

- championDetail: 310c2897908204c0ca4095e80acc04f37d55bf0ea70de8d45663dae2fb190ab2
- championBin: 2f32d1c6ae7237edfb51ea2a5afb87768fa7cf790fcd73ed665335ea71189012

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: changes to armor or magic resist, attack speed or attack damage gained.

### All Out Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### All Out Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:897:R:review-required
- Reason: Not included yet: Also open: changes to armor or magic resist, attack speed or attack damage gained.

Also open: changes to armor or magic resist, attack speed or attack damage gained.
