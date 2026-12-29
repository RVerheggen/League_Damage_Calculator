# Yone combat review

Patch: 16.24

## P - Way of the Hunter

Coverage: modeled

Description signature: 440fd5cf2d08a7e0664cfb14e327cc87d53faf99ba79460d616156278a02d8ad

- championDetail: 3647c68eacab9132273d6b85ea72fcf8e4b7ee17b3fe70af97fd34bcbad58a50
- championBin: b6395a744826c82be157693b96cab038f5884c1d481719ea9e7b1409ad87c11e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data. All values come from the patch data. All values come from the patch data.

### Way of the Hunter - Second Blade replaces the attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: attack-cycle
- Reason: All values come from the patch data.

50% total AD physical + 50% total AD magic

### Way of the Hunter Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

max(0, 10000% total critical chance - 50)

### Way of the Hunter Critical strike chance

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

100%

### Way of the Hunter Critical strike damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

-5%

## Q - Mortal Steel

Coverage: partial

Description signature: 4c02d1172227c6e2cc319ca930d02af3ab27b7923cae4c5f50c9861e56449fdc

- championDetail: 3647c68eacab9132273d6b85ea72fcf8e4b7ee17b3fe70af97fd34bcbad58a50
- championBin: b6395a744826c82be157693b96cab038f5884c1d481719ea9e7b1409ad87c11e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Mortal Steel Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Mortal Steel Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Yone thrusts forward, dealing physical damage. On hit, grants a stack for seconds. At 2 stacks, this ability causes Yone to dash forward with a wave of wind that Knocks Up for seconds and deals physical damage.

## W - Spirit Cleave

Coverage: partial

Description signature: 7cbfb88163cea01263f4a0cae5b9de12a61bb37b4d5b6c2d7e5fe719ddead8ae

- championDetail: 3647c68eacab9132273d6b85ea72fcf8e4b7ee17b3fe70af97fd34bcbad58a50
- championBin: b6395a744826c82be157693b96cab038f5884c1d481719ea9e7b1409ad87c11e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the shield.

### Spirit Cleave Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Spirit Cleave Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:777:W:review-required
- Reason: Not included yet: Also open: the shield.

Also open: the shield.

## E - Soul Unbound

Coverage: out-of-scope

Description signature: 73700a046209bb499005d1537e0d76ae94dadd5325a9560d6d50b3b863ef2cac

- championDetail: 3647c68eacab9132273d6b85ea72fcf8e4b7ee17b3fe70af97fd34bcbad58a50
- championBin: b6395a744826c82be157693b96cab038f5884c1d481719ea9e7b1409ad87c11e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Soul Unbound

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Yone enters a spirit form for seconds, leaving his body behind for the duration and gaining % to % ramping Move Speed. When the spirit form ends, Yone snaps back to his body and repeats % of all Attack and Ability damage he dealt to champions during this time. You may Recast this ability during spirit form. Recast: End spirit form early.

## R - Fate Sealed

Coverage: modeled

Description signature: 63c96ed87a977735a60cd4a10388d299876c854d5ba4b70d06f3f46a0506de7a

- championDetail: 3647c68eacab9132273d6b85ea72fcf8e4b7ee17b3fe70af97fd34bcbad58a50
- championBin: b6395a744826c82be157693b96cab038f5884c1d481719ea9e7b1409ad87c11e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Fate Sealed Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
