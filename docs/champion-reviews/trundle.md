# Trundle combat review

Patch: 16.24

## P - King's Tribute

Coverage: out-of-scope

Description signature: 5586cee7df692ae9a91a5d0f1dc389edc3fe33c3847f6be73a6ab87f117d9174

- championDetail: 268be3e771c670a1e755ca697d49f1ce0d42dafdbc7b41ad581321becf7db8c4
- championBin: bb0fcf3e8bbcb37b56816b1b1b04686d471eb02547fd663dcefa179823271e0c

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### King's Tribute

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only restores health or mana.

## Q - Chomp

Coverage: modeled

Description signature: ec173ce797aaacae3ddb2810e65013f9e4ddaaafffef0c2bd050003c5f3b2cf4

- championDetail: 268be3e771c670a1e755ca697d49f1ce0d42dafdbc7b41ad581321becf7db8c4
- championBin: bb0fcf3e8bbcb37b56816b1b1b04686d471eb02547fd663dcefa179823271e0c

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Set "Chomp" on the champion. All values come from the patch data.

### Chomp Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

20 / 25 / 30 / 35 / 40

### Chomp

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: limited-attack-state
- Reason: All values come from the patch data.

10 / 30 / 50 / 70 / 90 + 15 / 25 / 35 / 45 / 55% total AD

### Chomp Attack damage

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Chomp" on the champion. All values come from the patch data.

-10 / -12.5 / -15 / -17.5 / -20

## W - Frozen Domain

Coverage: out-of-scope

Description signature: 332ae68fb9774764e6678053385135be5489862e69691242eb1382156c49b80a

- championDetail: 268be3e771c670a1e755ca697d49f1ce0d42dafdbc7b41ad581321becf7db8c4
- championBin: bb0fcf3e8bbcb37b56816b1b1b04686d471eb02547fd663dcefa179823271e0c

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Frozen Domain

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Trundle freezes an area for seconds. While inside he gains % Move Speed, % Attack Speed, and % increased healing.

## E - Pillar of Ice

Coverage: out-of-scope

Description signature: 5249d6694cded407b40a4f16a94813641538eecb8dc8a85811c263340fac36b9

- championDetail: 268be3e771c670a1e755ca697d49f1ce0d42dafdbc7b41ad581321becf7db8c4
- championBin: bb0fcf3e8bbcb37b56816b1b1b04686d471eb02547fd663dcefa179823271e0c

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Pillar of Ice

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Trundle creates an icy pillar for seconds, briefly Knocking Back enemies directly over it and Slowing nearby enemies by %.

## R - Subjugate

Coverage: modeled

Description signature: 16387f207c9eb87c6260bc3c63e4f7a11bb8a83fb41c36e115788b04efd2304d

- championDetail: 268be3e771c670a1e755ca697d49f1ce0d42dafdbc7b41ad581321becf7db8c4
- championBin: bb0fcf3e8bbcb37b56816b1b1b04686d471eb02547fd663dcefa179823271e0c

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Subjugate" on the champion. All values come from the patch data.

### Subjugate Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Subjugate Theft

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: resistance-modifier
- Reason: Set "Subjugate" on the champion. All values come from the patch data.

a share of the target's armor and magic resist, half at once and the rest over the drain
