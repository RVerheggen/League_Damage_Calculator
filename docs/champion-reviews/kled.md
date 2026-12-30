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

Coverage: modeled

Description signature: 51df318310e6b187127c3fbc775a30c9a64bab8fe1d71d415ad5a2dda14c6753

- championDetail: 3c75ba21421d0ca331d515199d2dbc29619be7245d5a403f9ee86e45a5e09964
- championBin: 5d70e8924a74a800f68220921d4fbffa3982970afbf1669dbcfe6723d02c4bbe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data.

### Violent Tendencies Attack speed

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

150%

### Violent Tendencies - Fourth Hit

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: All values come from the patch data.

20 / 30 / 40 / 50 / 60 + (4.5 / 5 / 5.5 / 6 / 6.5% + 2% per 100 bonus AD + 0.4% per 100 bonus health) target max health

### Violent Tendencies Cooldown

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: cooldown-modifier
- Reason: All values come from the patch data.

attacks bring it back sooner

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

Coverage: modeled

Description signature: 8ecc67b4f70ff22f2f2ee3ecfacdb65c57a43d3574f7d0376ef0294f9a3bac90

- championDetail: 3c75ba21421d0ca331d515199d2dbc29619be7245d5a403f9ee86e45a5e09964
- championBin: 5d70e8924a74a800f68220921d4fbffa3982970afbf1669dbcfe6723d02c4bbe

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. Set "Chaaaaaaaarge!!!" on the champion. All values come from the patch data.

### Chaaaaaaaarge!!! Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Chaaaaaaaarge!!! Shield

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Set "Chaaaaaaaarge!!!" on the champion. All values come from the patch data.

200 / 300 / 400 / 500 / 600 + 300% bonus AD
