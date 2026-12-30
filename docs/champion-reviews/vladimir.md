# Vladimir combat review

Patch: 16.24

## P - Crimson Pact

Coverage: modeled

Description signature: 723d0c63236bb2ac8d2ce90308b4be7bfd08ce72616233a7154e83df4044af2a

- championDetail: 8c8824e9589de3b123138f7e154b996de31f3edd0712117c553ec3dd7f7e43c7
- championBin: 753aa2612836fcced6ad92f40a1363b3b47b3345896c7527b39acba663834cac

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. All values come from the patch data.

### Crimson Pact Max health

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

160% AP

### Crimson Pact Ability power

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: timed-stat-modifier
- Reason: All values come from the patch data.

3.333% bonus health

## Q - Transfusion

Coverage: modeled

Description signature: 168ad3c0cae5eaa48bfa477dcbba6bfdc25727350bba15656581e2096e45f5e4

- championDetail: 8c8824e9589de3b123138f7e154b996de31f3edd0712117c553ec3dd7f7e43c7
- championBin: 753aa2612836fcced6ad92f40a1363b3b47b3345896c7527b39acba663834cac

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Transfusion Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## W - Sanguine Pool

Coverage: modeled

Description signature: a99507feba12f6fec69c091271059ec50b014e517e41933a1e715868a103b1e7

- championDetail: 8c8824e9589de3b123138f7e154b996de31f3edd0712117c553ec3dd7f7e43c7
- championBin: 753aa2612836fcced6ad92f40a1363b3b47b3345896c7527b39acba663834cac

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Sanguine Pool Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## E - Tides of Blood

Coverage: modeled

Description signature: 3dc985f3e755a8e09870cb1d86fdc1aa4831695c96f13c7112378535a43f4970

- championDetail: 8c8824e9589de3b123138f7e154b996de31f3edd0712117c553ec3dd7f7e43c7
- championBin: 753aa2612836fcced6ad92f40a1363b3b47b3345896c7527b39acba663834cac

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

Every hit of this ability can be chosen, and nothing else in its text changes the damage.

### Tides of Blood Damage

- Relevance: attacker
- Disposition: template
- Coverage: modeled
- Template or handler: direct-damage
- Reason: Every hit of this ability can be chosen, and nothing else in its text changes the damage.

All damage parts come from the patch data.

## R - Hemoplague

Coverage: partial

Description signature: 025ec63332193ac9fa33d240ee4a80480b2ce64dfdc73f32e9ddfe0f45f9a439

- championDetail: 8c8824e9589de3b123138f7e154b996de31f3edd0712117c553ec3dd7f7e43c7
- championBin: 753aa2612836fcced6ad92f40a1363b3b47b3345896c7527b39acba663834cac

Validation: Reviewed against pinned CommunityDragon champion detail and BIN sources for patch 16.24.

All values come from the patch data. Not included yet: It is not certain whether its own damage at the end is raised as well. It is counted without.

### Hemoplague

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: conditional-amplifier
- Reason: All values come from the patch data.

10% extra damage

### Hemoplague

- Relevance: both
- Disposition: template
- Coverage: modeled
- Template or handler: scheduled-damage
- Reason: All values come from the patch data.

150 / 250 / 350 / 0 / 0 + 70% AP after 4 / 4 / 4 / 0 / 0 seconds

### Hemoplague Other Effects

- Relevance: both
- Disposition: custom
- Coverage: unsupported
- Template or handler: champion:8:R:review-required
- Reason: Not included yet: It is not certain whether its own damage at the end is raised as well. It is counted without.

It is not certain whether its own damage at the end is raised as well. It is counted without.
