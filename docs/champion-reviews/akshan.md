# Akshan combat review

Patch: 16.24

## P - Dirty Fighting

Coverage: modeled

Description signature: 7d231739fa875d6d62fe1f131f28325c38e17a3109ae12a0c452dec526c2628a

- championDetail: cb762bf2ba839190fe9ced31177509bb1dde4612bacf25f78078f37eab09c9ae
- championBin: 13787e7b0be4419a553bd3c6865e526aa8f6710e9a35852e5b70e2cae03b601e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Dirty Fighting uses generic multi-hit, per-target stacking, threshold damage, and shield-lockout programs with values read from the patch data.

### Second Shot

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: multi-hit-action
- Reason: The basic-attack action exposes a typed second-shot control.

A basic attack fires a second physical attack for 50% total AD unless canceled.

Formula bindings: AkshanPassive.SecondAutoDamage

### Dirty Fighting

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: stacking-proc
- Reason: Compiled by the generic stacking-proc template.

Basic attacks and ability hits add expiring per-target stacks. Three stacks are consumed for level-scaled magic damage.

Formula bindings: AkshanPassive.PassiveProcDamage

Value bindings: AkshanPassive.MaxStacks, AkshanPassive.DebuffDuration

### Dirty Fighting Shield

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: shield-with-lockout
- Reason: Compiled as a shield operation guarded by participant proc state.

A champion-target proc grants a level-scaled shield with a level-scaled lockout.

Formula bindings: AkshanPassive.TotalShieldAmount, AkshanPassive.PassiveCooldown

### Canceled Shot Movement

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: Movement speed does not change a manually timed damage result.

Canceling the second attack grants movement speed.

## Q - Avengerang

Coverage: modeled

Description signature: b1476301db69d869c739d74732234c17d71f0ae5734ffc57c98a57a3a1a35523

- championDetail: cb762bf2ba839190fe9ced31177509bb1dde4612bacf25f78078f37eab09c9ae
- championBin: 13787e7b0be4419a553bd3c6865e526aa8f6710e9a35852e5b70e2cae03b601e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Avengerang direct damage and its outbound and return hits use a typed hit-count action. Movement speed is out of scope.

### Avengerang Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: multi-hit-action
- Reason: The typed hit-count parameter repeats the complete CommunityDragon formula.

Deals structured physical damage once outbound and optionally once on return.

### Champion-Hit Movement

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: Movement speed does not change a manually timed damage result.

Champion hits grant decaying movement speed.

## W - Going Rogue

Coverage: out-of-scope

Description signature: 7eff1ada9b74c0d472622a15ff9b241dc2fae35842d8b941624a04b262f89bbe

- championDetail: cb762bf2ba839190fe9ced31177509bb1dde4612bacf25f78078f37eab09c9ae
- championBin: 13787e7b0be4419a553bd3c6865e526aa8f6710e9a35852e5b70e2cae03b601e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

### Going Rogue

- Relevance: neither
- Disposition: out-of-scope
- Coverage: out-of-scope
- Template or handler: none
- Reason: The reviewed patch description contains no damage, mitigation, shield, offensive stat, resistance, or cooldown behavior that changes the supported duel result.

Passive: Enemy champions that kill Akshan's allies become Scoundrels for seconds. Takedowns on a Scoundrel within seconds of being damaged by Akshan grant him Gold, resurrects the slain allies, and removes all other Scoundrels. Active: Akshan becomes Camouflaged for seconds or indefinitely while he is near a wall or in brush. While Camouflaged in this way, Akshan also gains Move Speed and % missing Mana regen while moving towards Scoundrels.

## E - Heroic Swing

Coverage: modeled

Description signature: ab014a6cdf38436dacd58c1c0bef367d94a187fcc75c6f7961db3a99d1d75e7d

- championDetail: cb762bf2ba839190fe9ced31177509bb1dde4612bacf25f78078f37eab09c9ae
- championBin: 13787e7b0be4419a553bd3c6865e526aa8f6710e9a35852e5b70e2cae03b601e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Heroic Swing Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Comeuppance

Coverage: modeled

Description signature: ef0b44a2269508a49751fadf4f3c02f6a98700759a003964def8cffa7826544b

- championDetail: cb762bf2ba839190fe9ced31177509bb1dde4612bacf25f78078f37eab09c9ae
- championBin: 13787e7b0be4419a553bd3c6865e526aa8f6710e9a35852e5b70e2cae03b601e

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Comeuppance Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.
