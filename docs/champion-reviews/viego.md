# Viego combat review

Patch: 16.24

## P - Sovereign's Domination

Coverage: out-of-scope

Description signature: f5368e03838258bfa2227767d734aa90db8a7600f59096cb07756e8f98ca11ee

- championDetail: d6b149b52d0e0cc3c24e3df483a10363c98111a7b734a4262cece9f8d413de16
- championBin: 3cd727de06f5908830d4e46634317dc4e141b4617805eb044456fdd7d69aa997

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

This does not change the damage of a combo.

### Sovereign's Domination

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: This does not change the damage of a combo.

It only works when someone dies.

## Q - Blade of the Ruined King

Coverage: modeled

Description signature: 355e100cf3a5d316881ac743d664a2a4f370ada2e91c6fd539020a0240a5c969

- championDetail: d6b149b52d0e0cc3c24e3df483a10363c98111a7b734a4262cece9f8d413de16
- championBin: 3cd727de06f5908830d4e46634317dc4e141b4617805eb044456fdd7d69aa997

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage. All values come from the patch data.

### Blade of the Ruined King Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

### Blade of the Ruined King - Passive

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: on-hit
- Reason: All values come from the patch data.

max(2 / 3 / 4 / 5 / 6% target current health, 10 / 15 / 20 / 25 / 30) to max((1 + 70% total critical damage - 0.7) x 100% target current health x 0.02 / 0.03 / 0.04 / 0.05 / 0.06, 10 / 15 / 20 / 25 / 30) by critical strike

### Blade of the Ruined King Second Strike

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: mark-and-consume
- Reason: All values come from the patch data.

20% total AD + 15% AP on the first attack after an ability

## W - Spectral Maw

Coverage: modeled

Description signature: 4903e855311afe18ffb6f32c42b5b4a6fa21601d8bc87e02a1a4458b0efb6b6d

- championDetail: d6b149b52d0e0cc3c24e3df483a10363c98111a7b734a4262cece9f8d413de16
- championBin: 3cd727de06f5908830d4e46634317dc4e141b4617805eb044456fdd7d69aa997

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Spectral Maw Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Harrowed Path

Coverage: out-of-scope

Description signature: 049ce0a734f35395044b05bff0f11a2e58be4b980b857302a70b5a0023355cba

- championDetail: d6b149b52d0e0cc3c24e3df483a10363c98111a7b734a4262cece9f8d413de16
- championBin: 3cd727de06f5908830d4e46634317dc4e141b4617805eb044456fdd7d69aa997

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Harrowed Path

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Viego sends forth a spectre to haunt the first terrain hit, surrounding it with Mist for seconds. Viego gains Camouflage, Move Speed, and % Attack Speed while inside the Mist.

## R - Heartbreaker

Coverage: modeled

Description signature: 56f801fabaf9634d70a98fba6f718d29552a215fe9351dba9b2d4b2e1426f5ed

- championDetail: d6b149b52d0e0cc3c24e3df483a10363c98111a7b734a4262cece9f8d413de16
- championBin: 3cd727de06f5908830d4e46634317dc4e141b4617805eb044456fdd7d69aa997

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Heartbreaker Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
