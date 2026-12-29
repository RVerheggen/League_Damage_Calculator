# Zaahen combat review

Patch: 16.24

## P - Cultivation of War

Coverage: unsupported

Description signature: 6d0488f4054da9a738e518fef28f024720764704938fa68c3268fedfe8b972dc

- championDetail: 02ca2d08f0092b71bdf86a20c166d696fe477bc7c356937c7ed3e193bb717c93
- championBin: 28298c4854b9f2a8fa9be96946d6969b973d3284bdcd02d75a4d65c53b7491c7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

### Cultivation of War Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-stat-modifier
- Reason: The full patch description is retained and assigned to the timed-stat-modifier family, but a complete reviewed binding has not been compiled yet.

Zaahen's attacks and abilities against enemy champions grant him stacks of Determination, gaining bonus Attack Damage per stack. When filled with Determination, Zaahen gains increased Attack Damage and can revive.

## Q - The Darkin Glaive

Coverage: unsupported

Description signature: 8b91d207fc196a37a497e58a84a0248da9f0d94a0bf7befb6de3e9c101abd2cc

- championDetail: 02ca2d08f0092b71bdf86a20c166d696fe477bc7c356937c7ed3e193bb717c93
- championBin: 28298c4854b9f2a8fa9be96946d6969b973d3284bdcd02d75a4d65c53b7491c7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The first armed attack unlocks a distinct recast attack. The source is assigned to the recurring-attack-state family, but a complete reviewed binding has not been compiled yet.

### The Darkin Glaive Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: recurring-attack-state
- Reason: The first armed attack unlocks a distinct recast attack. The source is assigned to the recurring-attack-state family, but a complete reviewed binding has not been compiled yet.

Zaahen slashes twice on his next Attack, dealing bonus physical damage and restoring % of his max Health. Recast: Zaahen's next Attack deals bonus physical damage and Knocks the target Up for seconds.

## W - Dreaded Return

Coverage: modeled

Description signature: c9116eb968fce7aa29097cf79f9a5f26460d9c84a2d7bf9a87911fbe59273467

- championDetail: 02ca2d08f0092b71bdf86a20c166d696fe477bc7c356937c7ed3e193bb717c93
- championBin: 28298c4854b9f2a8fa9be96946d6969b973d3284bdcd02d75a4d65c53b7491c7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Dreaded Return Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Aureate Rush

Coverage: modeled

Description signature: 794ce4613ef7b6b819a2e12d0f42ca2a0a2d016ba9f3641dbb935aff48f00a0d

- championDetail: 02ca2d08f0092b71bdf86a20c166d696fe477bc7c356937c7ed3e193bb717c93
- championBin: 28298c4854b9f2a8fa9be96946d6969b973d3284bdcd02d75a4d65c53b7491c7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Aureate Rush Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Grim Deliverance

Coverage: partial

Description signature: 18078cfe8725324f1fcd9e8759b26700fde49bde99fc05f8143d80325fb020cd

- championDetail: 02ca2d08f0092b71bdf86a20c166d696fe477bc7c356937c7ed3e193bb717c93
- championBin: 28298c4854b9f2a8fa9be96946d6969b973d3284bdcd02d75a4d65c53b7491c7

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

### Grim Deliverance Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Grim Deliverance Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: resistance-modifier
- Reason: The full patch description is retained and assigned to the resistance-modifier family, but a complete reviewed binding has not been compiled yet.

Passive: Zaahen gains % %i:scaleAPen% Armor Penetration. Active: Zaahen rises, gaining % Damage Reduction while casting. Zaahen then stabs downward, dealing physical damage and restoring % of the damage dealt to enemy champions as Health.
