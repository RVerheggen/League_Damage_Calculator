# Kassadin combat review

Patch: 16.24

## P - Void Stone

Coverage: unsupported

Description signature: d036d507d3f17a4bbcd735ce26ba5422a0edd8b89400d9e7ea0f9eca30ec6428

- championDetail: 54b62152a040aa0d9fa9120c9b9024e13829dcc274280c26672c25618261ce88
- championBin: fc35309e0a1875c9e1b5278a8960f532fa73bdbdaa6eb0cc57b7939dd753e5da

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Void Stone Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Kassadin takes reduced magic damage and ignores unit collision.

## Q - Null Sphere

Coverage: partial

Description signature: 723d49d720762d10ba9a945eaf9bd2030ab75809249d7db62368e1bf88b78633

- championDetail: 54b62152a040aa0d9fa9120c9b9024e13829dcc274280c26672c25618261ce88
- championBin: fc35309e0a1875c9e1b5278a8960f532fa73bdbdaa6eb0cc57b7939dd753e5da

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

### Null Sphere Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Null Sphere Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: shield-with-lockout
- Reason: The full patch description is retained and assigned to the shield-with-lockout family, but a complete reviewed binding has not been compiled yet.

Kassadin fires an orb of void energy, dealing magic damage and interrupting channels. Kassadin also gains Magic Shield for 1.5 seconds.

## W - Nether Blade

Coverage: partial

Description signature: 59f269a6b96bb35331f52d943e19629dfbc361e775c2036685e7b8f77cc8c837

- championDetail: 54b62152a040aa0d9fa9120c9b9024e13829dcc274280c26672c25618261ce88
- championBin: fc35309e0a1875c9e1b5278a8960f532fa73bdbdaa6eb0cc57b7939dd753e5da

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: The bonus damage on every attack is not included. Also open: its passive part, the exact moment of the empowered attack.

### Nether Blade Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Nether Blade Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:38:W:review-required
- Reason: Not included yet: The bonus damage on every attack is not included. Also open: its passive part, the exact moment of the empowered attack.

The bonus damage on every attack is not included. Also open: its passive part, the exact moment of the empowered attack.

## E - Force Pulse

Coverage: partial

Description signature: d3af49a48675fd0cfd9b2670dc12830a75b49086d28dc72d926356a89bf69f4e

- championDetail: 54b62152a040aa0d9fa9120c9b9024e13829dcc274280c26672c25618261ce88
- championBin: fc35309e0a1875c9e1b5278a8960f532fa73bdbdaa6eb0cc57b7939dd753e5da

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

### Force Pulse Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Force Pulse Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: conditional-amplifier
- Reason: The full patch description is retained and assigned to the conditional-amplifier family, but a complete reviewed binding has not been compiled yet.

Passive: Force Pulse's Cooldown is reduced by second whenever any Ability is used near Kassadin. Active: Kassadin unleashes a void pulse, dealing magic damage and Slowing by % for second.

## R - Riftwalk

Coverage: modeled

Description signature: 4d79a66c749c7c69085beaecceffb11bc9ef80d9da4134bdda28c12385a03bf3

- championDetail: 54b62152a040aa0d9fa9120c9b9024e13829dcc274280c26672c25618261ce88
- championBin: fc35309e0a1875c9e1b5278a8960f532fa73bdbdaa6eb0cc57b7939dd753e5da

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Riftwalk Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
