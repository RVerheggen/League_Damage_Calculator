# LeBlanc combat review

Patch: 16.24

## P - Mirror Image

Coverage: unsupported

Description signature: acd767be3085db9dda5b40462997d786efe75151bb832d298f54ddf110a0a549

- championDetail: fd17b12d72ab231de74dca618c0b4f5f4574ad98bddf890da7324461e264b43f
- championBin: bde6e20e947077439edc6082e7d4b9d8904af7fab7a8e706f5be8411be748a35

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Mirror Image Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

When LeBlanc drops below 40% Health, she becomes invisible for 1 second and creates a Mirror Image that deals no damage and lasts for up to 8 seconds.

## Q - Sigil of Malice

Coverage: partial

Description signature: 6986d4cb42f691410068c9c7c17938755ec246d0a1f8806957d27c16c6056c61

- championDetail: fd17b12d72ab231de74dca618c0b4f5f4574ad98bddf890da7324461e264b43f
- championBin: bde6e20e947077439edc6082e7d4b9d8904af7fab7a8e706f5be8411be748a35

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the kill threshold or kill bonus, cooldown changes.

### Sigil of Malice Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Sigil of Malice Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:7:Q:review-required
- Reason: Not included yet: Also open: the kill threshold or kill bonus, cooldown changes.

Also open: the kill threshold or kill bonus, cooldown changes.

## W - Distortion

Coverage: partial

Description signature: b50dd8264b7ad7bd1bdc9a3c2eed0af0a09bfc8a7420d55da9f7517f15944744

- championDetail: fd17b12d72ab231de74dca618c0b4f5f4574ad98bddf890da7324461e264b43f
- championBin: bde6e20e947077439edc6082e7d4b9d8904af7fab7a8e706f5be8411be748a35

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Distortion Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Distortion Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

LeBlanc dashes then deals magic damage to nearby enemies. For seconds after dashing, LeBlanc can Recast. Recast: LeBlanc returns to her starting location.

## E - Ethereal Chains

Coverage: modeled

Description signature: ab20702a29d7bfdad3a2f6a95127d4baf09ce14e84c7e63760274bc130abc502

- championDetail: fd17b12d72ab231de74dca618c0b4f5f4574ad98bddf890da7324461e264b43f
- championBin: bde6e20e947077439edc6082e7d4b9d8904af7fab7a8e706f5be8411be748a35

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Ethereal Chains Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Mimic

Coverage: modeled

Description signature: 83f18851d52690ea8766cc8da0cb7e0f9f2b09a8462347f694155b453a636082

- championDetail: fd17b12d72ab231de74dca618c0b4f5f4574ad98bddf890da7324461e264b43f
- championBin: bde6e20e947077439edc6082e7d4b9d8904af7fab7a8e706f5be8411be748a35

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Mimic Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
