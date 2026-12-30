# All In

All In is a live-patch LoL combo damage calculator for champion-versus-champion and champion-versus-dummy sandbox scenarios. It derives stats by level, applies item and rune choices, supports manual stat overrides, and resolves a stateful combo into transparent pre-mitigation and post-mitigation results.

The application is a free fan project. It is not endorsed by Riot Games. League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc.

## Included behavior

- Every live Summoner's Rift champion can be selected as attacker or target.
- Champion stats follow the nonlinear level growth curve.
- Builds support six version-matched Summoner's Rift items.
- Combos can include the summoner spells of the attacker and the target.
- Champion, item, and rune effects are visibly classified with a specific coverage reason.
- Absolute overrides are applied after champion, item, and rune-derived stats.
- Combo actions and their parameters come from generated typed action definitions, including alternate stages, hit counts, terrain collisions, and charge percentages.
- The engine separates physical, magic, and true damage before and after mitigation.
- Shields, actual health loss, target health after each step, overkill, formulas, triggers, and assumptions are reported separately.
- Scenario schema 2 autosaves locally and can be shared through versioned URL fragments. Schema 1 saves and links are rejected with a visible incompatibility message.

## Data snapshots

Run the data sync with Node.js 22 or later:

```bash
npm run data:sync
```

`scripts/sync-game-data.ts` resolves the numbered live patch from CommunityDragon, then pins every champion, item, perk, localized string, and asset request to that numbered patch. It downloads champion BIN records, the item BIN, the perk BIN, and version-matched Riot static indexes. It writes normalized immutable schema-version-3 data to `public/data/<patch>/` and records source URLs, SHA-256 hashes, BIN inspection counts, compiled effect programs, typed actions, review totals, family totals, and validation gates in the patch manifest.

The browser loads the champion index, item index, rune index, and summoner spells once. Full champion definitions are stored in separate files and loaded only for the selected attacker and target. Raw BIN files do not ship to the browser.

Standard spell calculations are preserved as formula trees with complete rank arrays, top-level calculation multipliers, and base, bonus, or total stat scope. The compiler resolves reviewed formula and value bindings from the pinned patch data and fails when a required binding changes structure. Raw BIN records and wiki content never ship to the browser.

The champion catalog contains one review record for each of the 173 passives and 692 Q, W, E, and R sources in the current patch. Each record retains relevance, disposition, coverage, a specific reason, source signatures, and formula or value bindings. Generated review pages and the family index live under `docs/champion-reviews/`. Complete review coverage does not mean complete simulation coverage. The generated manifest remains the authority for Modeled, Partially Modeled, Unsupported, and Out Of Scope totals.

Reference programs include Vayne, Olaf, reusable empowered attacks, Akshan Dirty Fighting, Diana Moonsilver Blade, Varus Blighted Quiver, Kog'Maw Bio-Arcane Barrage, Gwen Skip 'n Slash, Fizz Seastone Trident, Master Yi Wuju Style, Cho'Gath Vorpal Spikes, Sett Knuckle Down, Shen Twilight Assault, and Malphite Thunderclap. Abyssal Mask, Conqueror, and Scorch use the same source-agnostic runtime as regression fixtures. Poppy, Taric, Dr. Mundo, Garen, and Ornn abilities with unusual damage are structured formulas in the same evaluator. The reviewed [repeated-attack taxonomy](./docs/repeated-attack-family-audit.md) records the remaining candidates.

## Updating to a new patch

```bash
npm run data:sync -- --check   # preview the changes without writing files
npm run data:sync              # update the bundled data and write docs/patch-reports/<patch>.md
npm run data:review            # list hand-written modules that need a person
npm run data:review -- champion:67:Q   # record a module as reviewed, then sync again
```

Balance changes to damage values flow through on their own because modules read them from the patch data. `review/ledger.json` stores the data each hand-written module was last reviewed against. A module needs review when its description or formula structure changes, a value disappears, or a value cannot be read. It keeps working in the meantime, and the app marks it as possibly out of date. A failed sync leaves the bundled data untouched.

Use `--patch 16.16` to rebuild a specific patch. The two newest patches stay bundled. Links to an older patch open on the current one with a notice.

The game files do not state a few facts: how long Jax W, Darius W, Blitzcrank E, Leona Q, and Spellblade stay ready, which abilities apply on-hit effects, and which abilities without damage put crowd control on the target. Those are kept with their source page from the [League of Legends Wiki](https://wiki.leagueoflegends.com) in `scripts/wiki-values.ts`. They are read by hand, because the wiki asks automated tools not to use its API.

### Automatic patch updates

`.github/workflows/patch-update.yml` looks for a new patch every day. You can also start it by hand from the Actions tab. When there is one, it syncs the data, runs all checks and opens a pull request from `patch/<patch>`. If a check fails, the pull request is a draft that says which one. A champion that is new in the patch does not hold it up: only the main damage of their abilities counts, and the pull request, the report and the app name them as not modeled yet. As soon as one of their abilities or their passive is described, the tests ask for the rest. It never merges and never approves a review.

This needs one setting: **Settings > Actions > General > Workflow permissions > Allow GitHub Actions to create and approve pull requests**.

After you push to the patch branch, the workflow leaves that branch alone. To start over from the current `main`, close the pull request, delete the branch and run the workflow by hand.

## Stack-and-proc effects

`scripts/ability-damage-catalog.ts` describes which hits an ability deals and which options the combo builder offers, using the names from the patch data. `scripts/ability-damage.ts` compiles those lines during a sync. If a name disappears, the ability falls back to its single main calculation and is listed for review.

`scripts/passive-catalog.ts` does the same for champion passives. Each line picks a shared block from `scripts/passive-effects.ts`, such as a bonus on attacks, every third hit, empowered attacks after a cast, a burn, or a stat gain, and names the patch values it uses.

`stackThenProc` in `scripts/effect-templates.ts` is the one definition behind three-hit passives, marks that another ability detonates, and single charges that empower the next hit. A module states what builds stacks, what releases them, and what happens then. Vayne W, Akshan P, Diana P, Varus W, the Spellblade items, Electrocute, and Press the Attack use it.

Items and runes are labelled as modeled only when their module in `scripts/global-effect-catalog.ts` built an effect from the patch data.

## Domain engine

The pure modules under `src/domain` provide:

- Formula interpretation for literals, effect values, named values, stats, target stats, state, event values, typed inputs, level interpolation, breakpoints, sums, products, clamps, modifiers, and conditionals.
- Nonlinear champion stat growth and item aggregation.
- Manual override precedence with total AD and bonus AD consistency.
- Flat and percentage resistance reduction, percentage penetration, flat penetration, lethality, and positive or negative resistance formulas.
- A reviewed stable-ID catalog compiled into source-agnostic effect programs.
- Deterministic event phases for scenario start, action start, casts, attack and ability hits, damage processing, action completion, time advancement, expiry, and target death.
- Generic participant, source, target, and source-target state for counters, bounded attack charges, buffs, debuffs, shields, lockouts, stat modifiers, amplifiers, resistance changes, cooldowns, delayed packets, and refreshable multi-tick schedules.
- Nested result nodes for program execution, state transitions, child damage, mitigation, shields, cooldown changes, and expiry.
- Versioned scenario schema 2 serialization using stable action IDs and typed effect inputs.

## Development

```bash
npm install
npm run data:sync
npm run dev
```

Validation commands:

```bash
npm run test:domain
npm run lint
npm run build
npm test
```

The interface uses React, TypeScript, Tailwind CSS, Vite, and customized shadcn/ui components. It is built as a static application.

## Hosting

The app is live at:

```text
https://allin-lol.pages.dev/
```

Cloudflare Pages builds every push to `main` and publishes it there. Its build settings live in the Cloudflare project `allin-lol`, not in this repository:

- Build command: `npm run test:domain && npm run build`
- Build output directory: `dist`
- Root directory: empty

### The old address

The app used to live at `https://rverheggen.github.io/League_Damage_Calculator/`. That address now forwards visitors to the new one, together with the setup in a shared link. The page is `forward/index.html`.

Pushes to `main` run `.github/workflows/deploy-pages.yml`, which runs all checks and publishes that page through GitHub Pages.

## Source credit

Game definitions and functional game icons are sourced from [CommunityDragon](https://communitydragon.org/). Structured base stat and Summoner's Rift item indexes are read from Riot's versioned Data Dragon static files when available. No Riot API key, wiki crawling, or runtime game-data service is required.
