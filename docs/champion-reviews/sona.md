# Sona combat review

Patch: 16.24

## P - Power Chord

Coverage: modeled

Description signature: a8a7ae96a9a0166615527f3bf76058a3eaf180429deee64386733e5728fbf18a

- championDetail: aa55022bf8fe5473a5c99c59d3f3b40e48c8d946b39ed75dd3805ecfa6d60c38
- championBin: 7dd1b34568ede18099fa9899a59d96bd5a858acff1c61f78f3f5e3bb07313af0

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Power Chord

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

more damage on the attack after three basic abilities, and more again when Hymn of Valor was last

## Q - Hymn of Valor

Coverage: partial

Description signature: d3c1a10a97d21ac3398eb04a284a897236a9d128514ae0ed84b40950c981f46f

- championDetail: aa55022bf8fe5473a5c99c59d3f3b40e48c8d946b39ed75dd3805ecfa6d60c38
- championBin: 7dd1b34568ede18099fa9899a59d96bd5a858acff1c61f78f3f5e3bb07313af0

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

### Hymn of Valor Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Hymn of Valor Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: timed-on-hit
- Reason: The full patch description is retained and assigned to the timed-on-hit family, but a complete reviewed binding has not been compiled yet.

Sona deals magic damage to the nearest two enemies, prioritizing champions. She then begins a new Melody. Gain a stack of Accelerando for every champion you damage with this. Melody: Sona gains an aura for seconds, granting allied champions an additional magic damage %i:OnHit% on their next Attack within seconds. Power Chord - Staccato: Power Chord bonus damage ( total magic damage).

## W - Aria of Perseverance

Coverage: modeled

Description signature: 24c144b1cacdf510e9abb1a7dfa2ac90a1f5bb146344d851a29d67f7b58141f3

- championDetail: aa55022bf8fe5473a5c99c59d3f3b40e48c8d946b39ed75dd3805ecfa6d60c38
- championBin: 7dd1b34568ede18099fa9899a59d96bd5a858acff1c61f78f3f5e3bb07313af0

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Aria of Perseverance" on the champion. All values come from the patch data. Set "Diminuendo" on the champion. All values come from the patch data.

### Aria of Perseverance Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Aria of Perseverance" on the champion. All values come from the patch data.

25 / 45 / 65 / 85 / 105 + 25% AP

### Aria of Perseverance - Diminuendo physical

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Diminuendo" on the champion. All values come from the patch data.

25% + 4% per 100 AP less from physical damage

### Aria of Perseverance - Diminuendo magic

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: Set "Diminuendo" on the champion. All values come from the patch data.

25% + 4% per 100 AP less from magic damage

## E - Song of Celerity

Coverage: out-of-scope

Description signature: 11bec0c5c6abeda57dcb6ab27ad821022b3c40b0b96c14d4a1686d0b40117c09

- championDetail: aa55022bf8fe5473a5c99c59d3f3b40e48c8d946b39ed75dd3805ecfa6d60c38
- championBin: 7dd1b34568ede18099fa9899a59d96bd5a858acff1c61f78f3f5e3bb07313af0

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

It only changes move speed. The Power Chord damage belongs to the passive.

### Song of Celerity

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only changes move speed. The Power Chord damage belongs to the passive.

## R - Crescendo

Coverage: partial

Description signature: f2d1f320bac5fac61dbc9ac03de9c4cce3631661d9afc4e2ba4649fd693aec4b

- championDetail: aa55022bf8fe5473a5c99c59d3f3b40e48c8d946b39ed75dd3805ecfa6d60c38
- championBin: 7dd1b34568ede18099fa9899a59d96bd5a858acff1c61f78f3f5e3bb07313af0

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The generic direct-damage evaluator preserves the structured formula and complete rank arrays. The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

### Crescendo Primary Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: The generic direct-damage evaluator preserves the structured formula and complete rank arrays.

The structured primary CommunityDragon calculation is executable.

### Crescendo Remaining Combat Behavior

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: direct-damage
- Reason: The full patch description is retained and assigned to the direct-damage family, but a complete reviewed binding has not been compiled yet.

Sona strikes an irresistible chord, Stunning enemy for seconds and dealing magic damage.
