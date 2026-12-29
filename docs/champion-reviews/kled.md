# Kled combat review

Patch: 16.24

## P - Skaarl, the Cowardly Lizard

Coverage: modeled

Description signature: 7ccf9f1243bc47ecc599d68ca2b41375fb63dab46c99aa8a8bb2d22f20be2b5c

- championDetail: 3c75ba21421d0ca331d515199d2dbc29619be7245d5a403f9ee86e45a5e09964
- championBin: 5d70e8924a74a800f68220921d4fbffa3982970afbf1669dbcfe6723d02c4bbe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Set "Dismounted" on the champion. All values come from the patch data. Set "Dismounted" on the champion. All values come from the patch data. Set "Dismounted" on the champion. All values come from the patch data. All values come from the patch data.

### Skaarl, the Cowardly Lizard Armor

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Dismounted" on the champion. All values come from the patch data.

min(5.2 + 1.3% bonus health, 10 + 2.5% bonus health)

### Skaarl, the Cowardly Lizard Magic resist

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: Set "Dismounted" on the champion. All values come from the patch data.

min(5.2 + 1.3% bonus health, 10 + 2.5% bonus health)

### Skaarl, the Cowardly Lizard - On Foot replaces the attack

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: attack-cycle
- Reason: Set "Dismounted" on the champion. All values come from the patch data.

(1 - 0.15 to -3.7e-9 by level) x 100% total AD physical

### Skaarl

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: All values come from the patch data.

his health has to run out first, and damage beyond it is lost. Kled then fights on foot with more armor and magic resist

## Q - Bear Trap on a Rope

Coverage: modeled

Description signature: c00fc5e62ba3ba7df24c5ffdf1b97413c77070986883f9b514c274b209c63477

- championDetail: 3c75ba21421d0ca331d515199d2dbc29619be7245d5a403f9ee86e45a5e09964
- championBin: 5d70e8924a74a800f68220921d4fbffa3982970afbf1669dbcfe6723d02c4bbe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Bear Trap on a Rope Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Violent Tendencies

Coverage: unsupported

Description signature: 51df318310e6b187127c3fbc775a30c9a64bab8fe1d71d415ad5a2dda14c6753

- championDetail: 3c75ba21421d0ca331d515199d2dbc29619be7245d5a403f9ee86e45a5e09964
- championBin: 5d70e8924a74a800f68220921d4fbffa3982970afbf1669dbcfe6723d02c4bbe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Violent Tendencies is mapped to the automatic-attack-sequence family. It activates on the first qualifying attack when off cooldown, affects four attacks or four seconds, and gives the fourth attack separate damage and cooldown behavior. That automatic activation shape is not compiled yet.

### Violent Tendencies Sequence

- Relevance: attacker
- Disposition: template
- Coverage: unsupported
- Template or handler: automatic-attack-sequence
- Reason: The generic runtime still needs automatic cooldown-ready activation before this passive sequence can compile.

The first qualifying attack while W is ready automatically starts a four-attack or four-second attack-speed sequence. The fourth hit adds flat and maximum-health physical damage.

Formula bindings: KledW.PercentDamage

Value bindings: KledW.WCooldown, KledW.AttackSpeed, KledW.ActiveDuration, KledW.BaseFlatDamage, KledW.ChampCooldownRefund

### Violent Tendencies Monster Cap

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The supported target is a champion.

The fourth-hit maximum-health damage is capped against monsters.

## E - Jousting

Coverage: modeled

Description signature: c62cfd6a331b4ac0db95ce1aeb84cf940389d52645206c6077b99175e835a7a6

- championDetail: 3c75ba21421d0ca331d515199d2dbc29619be7245d5a403f9ee86e45a5e09964
- championBin: 5d70e8924a74a800f68220921d4fbffa3982970afbf1669dbcfe6723d02c4bbe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Jousting Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Chaaaaaaaarge!!!

Coverage: partial

Description signature: 8ecc67b4f70ff22f2f2ee3ecfacdb65c57a43d3574f7d0376ef0294f9a3bac90

- championDetail: 3c75ba21421d0ca331d515199d2dbc29619be7245d5a403f9ee86e45a5e09964
- championBin: 5d70e8924a74a800f68220921d4fbffa3982970afbf1669dbcfe6723d02c4bbe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen. Not included yet: Also open: the shield.

### Chaaaaaaaarge!!! Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen.

All damage parts come from the patch data.

### Chaaaaaaaarge!!! Other Effects

- Relevance: attacker
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:240:R:review-required
- Reason: Not included yet: Also open: the shield.

Also open: the shield.
