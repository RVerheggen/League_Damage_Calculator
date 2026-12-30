# Udyr combat review

Patch: 16.24

## P - Bridge Between

Coverage: modeled

Description signature: 0baa17f177914a2cbf5eb2123cf5e623097798a42612d7ee9065e00e6fe2ed66

- championDetail: 9d919c08f164edb7c333e141fa81dfc20e7442b0d3cc258f9239f2e3a75cd980
- championBin: 6d599a7e6bf5cdf5b2d7756bbd4ae3bd1b2ec5a95917a5e126cc2e0bd1baf479

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Bridge Between attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: arm-next-hit
- Reason: All values come from the patch data.

30%

## Q - Wilding Claw

Coverage: modeled

Description signature: 0fa34d94efa5b886fc3629dbeb6969ed2f74d924b7eebf3a24ae60d26d362cf5

- championDetail: 9d919c08f164edb7c333e141fa81dfc20e7442b0d3cc258f9239f2e3a75cd980
- championBin: 6d599a7e6bf5cdf5b2d7756bbd4ae3bd1b2ec5a95917a5e126cc2e0bd1baf479

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Wilding Claw Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

20 / 32 / 44 / 56 / 68%

### Wilding Claw Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

20 / 32 / 44 / 56 / 68% + 20% to 70% by level

### Wilding Claw - On-Hit

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

6 / 12 / 18 / 24 / 30 + 20% bonus AD + 1 / 1.2 / 1.4 / 1.6 / 1.8% bonus health

### Wilding Claw - Next Attacks

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

(3 / 4 / 5 / 6 / 7% + 3.5% per 100 bonus AD) target max health

### Wilding Claw - Awakened Attacks

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

(3 / 4 / 5 / 6 / 7% + 2% to 4% by level + 5% per 100 bonus AD + 0.1% per 100 bonus health) target max health

### Wilding Claw - Lightning

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

(3.6% per 100 AP + 9% to 18% by level) target max health

## W - Iron Mantle

Coverage: modeled

Description signature: 0433cbb220c3bf17ab2c5bffc7af1bbb419f4d71de83942247da7bb55876ef59

- championDetail: 9d919c08f164edb7c333e141fa81dfc20e7442b0d3cc258f9239f2e3a75cd980
- championBin: 6d599a7e6bf5cdf5b2d7756bbd4ae3bd1b2ec5a95917a5e126cc2e0bd1baf479

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Iron Mantle" on the champion. All values come from the patch data. Set "Iron Mantle Awakened" on the champion. All values come from the patch data.

### Iron Mantle Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Iron Mantle" on the champion. All values come from the patch data.

45 / 65 / 85 / 105 / 125 + 2 / 2.3 / 2.6 / 2.9 / 3.2% total health + 40% AP + 50% bonus AD

### Iron Mantle Awakened Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Iron Mantle Awakened" on the champion. All values come from the patch data.

20 to 150 by level + 45 / 65 / 85 / 105 / 125 + 65% AP + 8% total health + 100% bonus AD

## E - Blazing Stampede

Coverage: out-of-scope

Description signature: 055560a3d2e2d1f493db8d7518c7413fd01c27823f347a078d57fc5f0efe86f4

- championDetail: 9d919c08f164edb7c333e141fa81dfc20e7442b0d3cc258f9239f2e3a75cd980
- championBin: 6d599a7e6bf5cdf5b2d7756bbd4ae3bd1b2ec5a95917a5e126cc2e0bd1baf479

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

It only stuns, moves and protects against crowd control.

### Blazing Stampede

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only stuns, moves and protects against crowd control.

## R - Wingborne Storm

Coverage: modeled

Description signature: 21b96866ea58ae3f9301375dad7fbaa08578f1fb0be2e53ab4dec4943ede7317

- championDetail: 9d919c08f164edb7c333e141fa81dfc20e7442b0d3cc258f9239f2e3a75cd980
- championBin: 6d599a7e6bf5cdf5b2d7756bbd4ae3bd1b2ec5a95917a5e126cc2e0bd1baf479

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Wingborne Storm Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Wingborne Storm - Pulse

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

10 to 40 by level + 35% AP
