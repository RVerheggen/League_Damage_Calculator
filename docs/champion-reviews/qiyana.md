# Qiyana combat review

Patch: 16.24

## P - Royal Privilege

Coverage: modeled

Description signature: aa9b31a818836cc86d9d9a9de775e6ebca0ed835e21d621e2826288925751dd3

- championDetail: e0d621b3b3f28a784f0357ce0e6712d676334ac97128685d8f87716d92f7f5ef
- championBin: 5b38920d0071b75bce95eee38969c713e1fc13b90e73661b036519a473cf377e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Took a new element since" on a combo step. All values come from the patch data.

### Royal Privilege

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: Set "Took a new element since" on a combo step. All values come from the patch data.

15 to 83 by level + 25% bonus AD + 30% AP

## Q - Elemental Wrath / Edge of Ixtal

Coverage: modeled

Description signature: 349ad08823fe26321e6f6b6889ee171f1f418802ed663dc31170dae07cb1740b

- championDetail: e0d621b3b3f28a784f0357ce0e6712d676334ac97128685d8f87716d92f7f5ef
- championBin: 5b38920d0071b75bce95eee38969c713e1fc13b90e73661b036519a473cf377e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Elemental Wrath / Edge of Ixtal Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Terrashape

Coverage: modeled

Description signature: 94600730a8ac2a6652c078e522fbb83fd2b5167c4b480fa28550b64592e880b9

- championDetail: e0d621b3b3f28a784f0357ce0e6712d676334ac97128685d8f87716d92f7f5ef
- championBin: 5b38920d0071b75bce95eee38969c713e1fc13b90e73661b036519a473cf377e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Enchanted weapon" on the champion. All values come from the patch data.

### Terrashape

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-on-hit
- Reason: Set "Enchanted weapon" on the champion. All values come from the patch data.

8 / 16 / 24 / 32 / 40 + 45% AP + 20% bonus AD magic damage on attacks and basic abilities with an enchanted weapon, and bonus attack speed

## E - Audacity

Coverage: partial

Description signature: 6a2aba25cbd810d789b64cf528087b95a984b429220d48121dd1a57b3322ee0a

- championDetail: e0d621b3b3f28a784f0357ce0e6712d676334ac97128685d8f87716d92f7f5ef
- championBin: 5b38920d0071b75bce95eee38969c713e1fc13b90e73661b036519a473cf377e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Audacity Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Audacity Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Qiyana dashes through an enemy and deals physical damage to them.

## R - Supreme Display of Talent

Coverage: modeled

Description signature: c3549355862eba59331ee81c0a73c4cffc31d528a8b60c1b50772965176893a1

- championDetail: e0d621b3b3f28a784f0357ce0e6712d676334ac97128685d8f87716d92f7f5ef
- championBin: 5b38920d0071b75bce95eee38969c713e1fc13b90e73661b036519a473cf377e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Supreme Display of Talent Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
