import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("builds a static All In application shell", async () => {
  const html = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  assert.match(html, /<title>All In - LoL Combo Damage Calculator<\/title>/i);
  assert.match(html, /<div id="root"><\/div>/);
  assert.match(html, /(?:src|href)="\/assets\//);
  assert.match(html, /https:\/\/allin-lol\.pages\.dev\/all-in-social\.png/);
  assert.doesNotMatch(html, /_vinext|codex-preview|react-loading-skeleton/i);
  await access(new URL("../dist/data/current.json", import.meta.url));
  await access(new URL("../dist/.nojekyll", import.meta.url));
});

test("the old address forwards visitors with their shared setup", async () => {
  const [page, workflow] = await Promise.all([
    readFile(new URL("../forward/index.html", import.meta.url), "utf8"),
    readFile(new URL("../.github/workflows/deploy-pages.yml", import.meta.url), "utf8"),
  ]);
  const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
  const forward = (search, hash) => {
    let target;
    new Function("window", script)({ location: { search, hash, replace: (url) => { target = url; } } });
    return target;
  };
  assert.equal(forward("", ""), "https://allin-lol.pages.dev/");
  assert.equal(forward("?a=1", "#s=abc%20d"), "https://allin-lol.pages.dev/?a=1#s=abc%20d");
  assert.match(workflow, /path: forward\r?\n/);
});

test("uses Vite and contains no Sites or server runtime", async () => {
  const [entry, viteConfig, packageJson, dataHook] = await Promise.all([
    readFile(new URL("../src/main.tsx", import.meta.url), "utf8"),
    readFile(new URL("../vite.config.ts", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../src/features/calculator/use-game-data.ts", import.meta.url), "utf8"),
  ]);
  assert.match(entry, /createRoot\(root\)\.render/);
  assert.match(viteConfig, /defineConfig/);
  assert.match(dataHook, /import\.meta\.env\.BASE_URL/);
  assert.doesNotMatch(dataHook, /fetch\("\/data\//);
  assert.doesNotMatch(packageJson, /vinext|@openai\/sites|@cloudflare\/vite|wrangler/);
  await assert.rejects(access(new URL("../.openai/hosting.json", import.meta.url)));
  await assert.rejects(access(new URL("../worker/index.ts", import.meta.url)));
});

test("uses the intended application typography and spacious rune editor", async () => {
  const [styles, runeDialog] = await Promise.all([
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/calculator/rune-page-dialog.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(styles, /--font-ui: "Barlow"/);
  assert.doesNotMatch(styles, /font-geist|Times New Roman/);
  assert.match(runeDialog, /sm:max-w-\[88rem\]/);
  assert.doesNotMatch(runeDialog, /Branch \$|Choice \$/);
});

const currentPatch = JSON.parse(await readFile(new URL("../public/data/current.json", import.meta.url), "utf8")).patch;

test("bundled Summoner's Rift items have unique display names", async () => {
  const items = JSON.parse(await readFile(new URL(`../public/data/${currentPatch}/items.json`, import.meta.url), "utf8"));
  const names = items.map((item) => item.name.toLocaleLowerCase("en-US"));
  assert.equal(new Set(names).size, names.length);
});

test("combat-relevant effects are never mislabeled as irrelevant", async () => {
  const [items, runes] = await Promise.all([
    readFile(new URL(`../public/data/${currentPatch}/items.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/runes.json`, import.meta.url), "utf8").then(JSON.parse),
  ]);
  assert.equal(items.find((item) => item.id === 8020)?.classification, "modeled");
  assert.equal(runes.find((rune) => rune.id === 8010)?.classification, "modeled");
  assert.equal(runes.find((rune) => rune.id === 9923)?.classification, "modeled");
  assert.equal(runes.find((rune) => rune.id === 8299)?.classification, "modeled");
  assert.equal(runes.find((rune) => rune.id === 8473)?.classification, "modeled");
  assert.equal(runes.find((rune) => rune.id === 8224)?.classification, "modeled");
  assert.ok(items.every((item) => item.coverageNote));
  assert.ok(runes.every((rune) => rune.coverageNote));
});

test("schema three snapshot preserves reviewed programs, metadata, actions, and pinned sources", async () => {
  const [current, manifest, vayne, olaf, jax, darius, garen, blitzcrank, leona, akshan, diana, varus, kogmaw, gwen, fizz] = await Promise.all([
    readFile(new URL("../public/data/current.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/manifest.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/67.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/2.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/24.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/122.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/86.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/53.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/89.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/166.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/131.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/110.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/96.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/887.json`, import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../public/data/${currentPatch}/champions/105.json`, import.meta.url), "utf8").then(JSON.parse),
  ]);
  assert.equal(current.schemaVersion, 3);
  assert.equal(manifest.schemaVersion, 3);
  assert.equal(manifest.validation.legacyEstimatedStates, 0);
  assert.ok(manifest.binInspection.itemEntryCount > 0);
  assert.ok(manifest.binInspection.perkEntryCount > 0);
  assert.equal(manifest.sources.filter((source) => source.url.includes("raw.communitydragon.org/latest/")).length, 1);
  // Totals move with every patch, so check that they are complete instead of pinning exact counts.
  const total = (counts) => Object.values(counts).reduce((sum, count) => sum + count, 0);
  assert.equal(current.patch, manifest.patch);
  assert.equal(manifest.validation.reviewedChampionSources, manifest.championCount * 5);
  assert.equal(total(manifest.championSourceCoverage), manifest.championCount * 5);
  assert.equal(total(manifest.spellCoverage), manifest.championCount * 4);
  assert.ok(manifest.championSourceCoverage.modeled >= 28, "a patch update must not silently drop modeled abilities");
  assert.equal(manifest.validation.unreviewedChampionSources, 0);

  const tumble = vayne.spells.find((spell) => spell.key === "Q");
  const silverBolts = vayne.spells.find((spell) => spell.key === "W");
  const condemn = vayne.spells.find((spell) => spell.key === "E");
  const finalHour = vayne.spells.find((spell) => spell.key === "R");
  assert.equal(new Set(tumble.scalings.find((scaling) => scaling.stat === "attackDamage").values).size, 5);
  assert.equal(silverBolts.castable, false);
  assert.ok(condemn.actionParameters.some((parameter) => parameter.id === "wallCollision"));
  assert.ok(finalHour.effects.some((effect) => effect.kind === "stat-buff"));
  assert.ok(olaf.spells.find((spell) => spell.key === "R").effects.some((effect) => effect.id === "olaf-r-active"));
  for (const [champion, key] of [[jax, "W"], [darius, "W"], [garen, "Q"], [blitzcrank, "E"], [leona, "Q"]]) {
    const spell = champion.spells.find((candidate) => candidate.key === key);
    assert.equal(spell.classification, "modeled");
    assert.deepEqual(spell.baseDamage, [0, 0, 0, 0, 0]);
    assert.ok(spell.effects.some((effect) => effect.kind === "next-attack" && effect.formula));
  }
  for (const source of [akshan.passive, ...akshan.spells, diana.passive, ...diana.spells, varus.passive, ...varus.spells]) {
    assert.equal(source.review.reviewedPatch, currentPatch);
    assert.ok(source.review.sourceHash);
    assert.ok(source.review.sourceHashes.championDetail);
    assert.ok(source.review.sourceHashes.championBin);
    assert.ok(source.review.validationNotes.length);
  }
  assert.ok(akshan.effectPrograms.some((program) => program.id === "champion:166:P:dirty-fighting"));
  assert.ok(diana.effectPrograms.some((program) => program.template === "stacking-proc"));
  assert.ok(varus.effectPrograms.some((program) => program.template === "mark-and-consume"));
  assert.ok(kogmaw.effectPrograms.some((program) => program.id === "champion:96:W:timed-on-hit"));
  assert.ok(gwen.effectPrograms.some((program) => program.id === "champion:887:E:timed-on-hit"));
  assert.ok(fizz.effectPrograms.some((program) => program.triggers.some((trigger) => trigger.operations.some((operation) => operation.type === "schedule-damage" && operation.tickCount.value === 6))));
  assert.ok(akshan.actions.find((entry) => entry.key === "AA").parameters.some((parameter) => parameter.id === "secondShot"));
  assert.ok(varus.actions.find((entry) => entry.key === "Q").parameters.some((parameter) => parameter.id === "chargePercent"));
});

test("item details are available in equipped builds and the item picker", async () => {
  const [combatantPanel, pickerDialog, tooltip] = await Promise.all([
    readFile(new URL("../src/features/calculator/combatant-panel.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/features/calculator/picker-dialog.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/features/calculator/item-details-tooltip.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(combatantPanel, /ItemDetailsTooltipContent/);
  assert.match(pickerDialog, /ItemDetailsTooltipContent/);
  assert.match(tooltip, /Passives And Actives/);
  assert.match(tooltip, /Stats/);
});

test("ability rank icons expose detailed tooltips", async () => {
  const [combatantPanel, tooltip] = await Promise.all([
    readFile(new URL("../src/features/calculator/combatant-panel.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/features/calculator/ability-details-tooltip.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(combatantPanel, /AbilityDetailsTooltipContent/);
  assert.match(combatantPanel, /View \${spell\.name} Details/);
  assert.match(tooltip, /Selected Rank/);
  assert.match(tooltip, /Base Damage/);
  assert.match(tooltip, /Cooldown/);
  assert.match(tooltip, /Scaling/);
  assert.match(tooltip, /spell\.coverageNote/);
});

test("equipped items can be removed one slot at a time", async () => {
  const combatantPanel = await readFile(new URL("../src/features/calculator/combatant-panel.tsx", import.meta.url), "utf8");
  assert.match(combatantPanel, /aria-label={`Remove \${item\.name}`}/);
  assert.match(combatantPanel, /next\.splice\(index, 1\)/);
  assert.match(combatantPanel, /itemIds: next/);
});

test("restores saved and shared scenarios in the client application", async () => {
  const damageLab = await readFile(new URL("../src/features/calculator/damage-lab.tsx", import.meta.url), "utf8");
  assert.match(damageLab, /decodeScenario\(window\.location\.hash\)/);
  assert.match(damageLab, /localStorage\.getItem\(STORAGE_KEY\)/);
  assert.match(damageLab, /localStorage\.setItem\(STORAGE_KEY/);
  assert.match(damageLab, /all-in:scenario-v2/);
  assert.match(damageLab, /hasIncompatibleScenario/);
});

test("uses the site favicon and handle-only combo dragging", async () => {
  const [favicon, comboBuilder, actionControls] = await Promise.all([
    readFile(new URL("../public/favicon.svg", import.meta.url), "utf8"),
    readFile(new URL("../src/features/calculator/combo-builder.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/features/calculator/action-controls.ts", import.meta.url), "utf8"),
  ]);
  assert.match(favicon, /#FF6B3D/i);
  assert.match(favicon, /M18 18H27L16 46H7Z/);
  assert.equal((comboBuilder.match(/\bdraggable\b/g) ?? []).length, 1);
  assert.match(comboBuilder, /getActionControls\(champion, entry\)/);
  assert.match(actionControls, /definition\.parameters/);
  assert.doesNotMatch(actionControls, /Poppy|champion\.id|champion\.alias/);
});

test("champion picker entries are sorted alphabetically by display name", async () => {
  const [combatantPanel, pickerDialog] = await Promise.all([
    readFile(new URL("../src/features/calculator/combatant-panel.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/features/calculator/picker-dialog.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(combatantPanel, /left\.name\.localeCompare\(right\.name, "en", \{ sensitivity: "base" \}\)/);
  assert.match(combatantPanel, /categories: entry\.roles/);
  assert.match(pickerDialog, /Filter champions by class/);
  assert.match(pickerDialog, /\(entity\.filters \?\? entity\.categories\)\?\.includes\(activeCategory\)/);
  assert.match(pickerDialog, /\["all", \.\.\.categories\]/);
  assert.match(pickerDialog, /displayedBadges\.map\(\(badge\)/);
});

test("runtime and UI code contain no champion-name or champion-ID behavior branches", async () => {
  const files = [
    "../src/domain/simulate.ts",
    "../src/domain/effect-runtime.ts",
    "../src/features/calculator/action-controls.ts",
    "../src/features/calculator/combo-builder.tsx",
    "../scripts/sync-game-data.ts",
  ];
  const source = (await Promise.all(files.map((file) => readFile(new URL(file, import.meta.url), "utf8")))).join("\n");
  assert.doesNotMatch(source, /champion\.(?:id|alias|name)\s*===/);
  assert.doesNotMatch(source, /(?:Vayne|Akshan|Diana|Varus|Olaf|Poppy|Jax|Darius|Garen|Blitzcrank|Leona)\s*:/);
});
