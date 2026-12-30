# Diana combat review

Patch: 16.24

## P - Moonsilver Blade

Coverage: modeled

Description signature: 2a361c6c76b45d051d5b9757b0d2874d695bbca8515b73e1ace4e30cc7eeaf30

- championDetail: a22319e17fe7db1657d8d3aef0c10413d1742e45d7df08b885f8eeee4c8490ba
- championBin: 03e31566f50f4e30552c20fed5d07cfa2b11e3308bcaa210f0845f830ae4db27

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Moonsilver Blade uses generic timed attack stacks, threshold damage, and after-cast attack-speed state.

### Moonsilver Blade Cleave

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: Compiled by the generic stacking-proc template.

Every third successful basic attack consumes the expiring counter and adds level-scaled magic damage.

Formula bindings: DianaPassive.CleaveDamage

### Moonsilver Blade Attack Speed

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Compiled as permanent and timed additive attack-speed modifiers.

Diana has level-scaled bonus attack speed. Casting an ability triples it for five seconds.

Formula bindings: DianaPassive.BonusAS, DianaPassive.EmpoweredAS

### Monster Multiplier

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The supported target is a champion.

The cleave deals increased damage to monsters.

## Q - Crescent Strike

Coverage: modeled

Description signature: ec47b8a607c937df634b9fc5a553c0579779f8d7a3250e20af14ae87b5474d8c

- championDetail: a22319e17fe7db1657d8d3aef0c10413d1742e45d7df08b885f8eeee4c8490ba
- championBin: 03e31566f50f4e30552c20fed5d07cfa2b11e3308bcaa210f0845f830ae4db27

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Crescent Strike Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Pale Cascade

Coverage: modeled

Description signature: 3d0ff9545bbf4b8e6ecdd466ea7d1872b10bff5780ab66fd922bf313aebee6b4

- championDetail: a22319e17fe7db1657d8d3aef0c10413d1742e45d7df08b885f8eeee4c8490ba
- championBin: 03e31566f50f4e30552c20fed5d07cfa2b11e3308bcaa210f0845f830ae4db27

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Pale Cascade" on the champion. All values come from the patch data. Set "Pale Cascade Second Shield" on the champion. All values come from the patch data.

### Pale Cascade Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Pale Cascade Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Pale Cascade" on the champion. All values come from the patch data.

45 / 60 / 75 / 90 / 105 + 30% AP + 14% bonus health

### Pale Cascade Second Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Pale Cascade Second Shield" on the champion. All values come from the patch data.

45 / 60 / 75 / 90 / 105 + 30% AP + 14% bonus health

## E - Lunar Rush

Coverage: modeled

Description signature: 8f168c95d5bf8b57139dfb0b1e43729c63e7e97c0b5b218f24cc4aeba35604bb

- championDetail: a22319e17fe7db1657d8d3aef0c10413d1742e45d7df08b885f8eeee4c8490ba
- championBin: 03e31566f50f4e30552c20fed5d07cfa2b11e3308bcaa210f0845f830ae4db27

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Lunar Rush Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Lunar Rush Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

E is ready again when it hits a marked target

## R - Moonfall

Coverage: modeled

Description signature: b25c2d2935bb58e34955d1b366d1f0e9fc0cebef43d8ca96d71f50ea6f63a740

- championDetail: a22319e17fe7db1657d8d3aef0c10413d1742e45d7df08b885f8eeee4c8490ba
- championBin: 03e31566f50f4e30552c20fed5d07cfa2b11e3308bcaa210f0845f830ae4db27

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Moonfall Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
