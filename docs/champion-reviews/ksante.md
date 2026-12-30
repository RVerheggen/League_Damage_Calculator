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

Every hit of this ability can be chosen. Not included yet: The cooldown also gets shorter with armor and magic resist. That is not included. All values come from the patch data.

### Ntofo Strikes Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Ntofo Strikes Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:897:Q:review-required
- Reason: Not included yet: The cooldown also gets shorter with armor and magic resist. That is not included.

The cooldown also gets shorter with armor and magic resist. That is not included.

### Ntofo Strikes Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

Q has a shorter cooldown during All Out

## W - Path Maker

Coverage: modeled

Description signature: 604b65fa1d6e38bc70c76de63f29857e9febe035d5f888e4a153f547c7e3908b

- championDetail: 310c2897908204c0ca4095e80acc04f37d55bf0ea70de8d45663dae2fb190ab2
- championBin: 2f32d1c6ae7237edfb51ea2a5afb87768fa7cf790fcd73ed665335ea71189012

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Path Maker" on the champion. All values come from the patch data. Set "Path Maker During All Out" on the champion. All values come from the patch data.

### Path Maker Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Path Maker

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Path Maker" on the champion. All values come from the patch data.

25% less damage

### Path Maker

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Path Maker During All Out" on the champion. All values come from the patch data.

70% less damage

## E - Footwork

Coverage: modeled

Description signature: 6dd048439905c082a56690b2fcf124b1ccdbcb076c63f3857dbdb26d9702d285

- championDetail: 310c2897908204c0ca4095e80acc04f37d55bf0ea70de8d45663dae2fb190ab2
- championBin: 2f32d1c6ae7237edfb51ea2a5afb87768fa7cf790fcd73ed665335ea71189012

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Footwork" on the champion. All values come from the patch data.

### Footwork Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Footwork" on the champion. All values come from the patch data.

70 / 112.5 / 155 / 197.5 / 240 + 13.5% bonus health

## R - All Out

Coverage: modeled

Description signature: 2c7d8a33d8962fee77b6438ac9a1e7903bfbfb1e3b48f1819fd584e94e6e4ecd

- championDetail: 310c2897908204c0ca4095e80acc04f37d55bf0ea70de8d45663dae2fb190ab2
- championBin: 2f32d1c6ae7237edfb51ea2a5afb87768fa7cf790fcd73ed665335ea71189012

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data. Set "All Out" on the champion. All values come from the patch data.

### All Out Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### All Out Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

40 / 60 / 80 / 100 / 120%

### All Out Bonus armor penetration

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

50%

### All Out Path Maker

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

ready again

### All Out Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "All Out" on the champion. All values come from the patch data.

-85% bonus armor

### All Out Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "All Out" on the champion. All values come from the patch data.

-85% bonus magic resist

### All Out Health limit

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "All Out" on the champion. All values come from the patch data.

100% - 35%
