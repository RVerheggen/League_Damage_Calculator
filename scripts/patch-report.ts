import type { ChampionDefinition, ItemDefinition, ReviewStatus, RuneDefinition } from "../src/domain/model";

export type Snapshot = { patch: string; champions: ChampionDefinition[]; items: ItemDefinition[]; runes: RuneDefinition[] };
export type UnmodeledChampion = { id: number; name: string };
export type ReviewedSource = { id: string; name: string; status: ReviewStatus };

const show = (value: unknown): string => (typeof value === "number" ? String(Number(value.toFixed(4))) : Array.isArray(value) ? value.map(show).join(" / ") : String(value));

function changedFields(before: object, after: object) {
  const left = before as Record<string, unknown>;
  const right = after as Record<string, unknown>;
  return [...new Set([...Object.keys(left), ...Object.keys(right)])]
    .filter((key) => show(left[key]) !== show(right[key]))
    .map((key) => `${key} ${show(left[key])} -> ${show(right[key])}`);
}

function compareById<T extends { id: number; name: string }>(before: T[], after: T[]) {
  const old = new Map(before.map((entry) => [entry.id, entry]));
  const current = new Set(after.map((entry) => entry.id));
  return {
    added: after.filter((entry) => !old.has(entry.id)),
    removed: before.filter((entry) => !current.has(entry.id)),
    shared: after.flatMap((entry) => { const previous = old.get(entry.id); return previous ? [{ previous, entry }] : []; }),
  };
}

const formulaText = (value: unknown) => JSON.stringify(value, (_key, entry) => (typeof entry === "number" ? Number(entry.toPrecision(5)) : entry));

function championChanges(previous: ChampionDefinition, champion: ChampionDefinition) {
  const numbers: string[] = [];
  const wording: string[] = [];
  const stats = changedFields(previous.stats, champion.stats);
  if (stats.length) numbers.push(`base stats: ${stats.join("; ")}`);
  if (previous.passive?.description !== champion.passive?.description) wording.push("P");
  for (const spell of champion.spells) {
    const old = previous.spells.find((entry) => entry.key === spell.key);
    if (!old) { wording.push(`${spell.key} (new)`); continue; }
    if (old.description !== spell.description || old.name !== spell.name) wording.push(spell.key);
    const changes = changedFields({ cooldown: old.cooldown }, { cooldown: spell.cooldown });
    const usable = (source: typeof spell) => source.primaryCalculation ? source.calculations?.[source.primaryCalculation]?.formula : undefined;
    if (formulaText(usable(old)) !== formulaText(usable(spell))) {
      const base = changedFields({ "base damage": old.baseDamage }, { "base damage": spell.baseDamage });
      const ratios = (source: typeof spell) => (source.scalings ?? []).map((entry) => `${show([...new Set(entry.values.map((value) => Number(value.toFixed(4))))])} ${entry.scope} ${entry.stat}`).join(" + ") || "none";
      if (base.length) changes.push(...base);
      if (ratios(old) !== ratios(spell)) changes.push(`scaling ${ratios(old)} -> ${ratios(spell)}`);
      if (!base.length && ratios(old) === ratios(spell)) changes.push("damage formula changed");
    }
    if (changes.length) numbers.push(`${spell.key}: ${changes.join("; ")}`);
  }
  return { numbers, wording };
}

export function buildPatchReport(before: Snapshot | null, after: Snapshot, reviewed: ReviewedSource[], notModeled: UnmodeledChampion[] = []) {
  const pending = reviewed.filter((entry) => entry.status.state === "needs-review");
  const automatic = reviewed.filter((entry) => entry.status.state === "auto-updated");
  const lines = [`# Patch ${after.patch} data report`, ""];
  const section = (title: string, entries: string[], empty?: string) => {
    if (!entries.length && !empty) return;
    lines.push(`## ${title}`, "", ...(entries.length ? entries : [empty ?? ""]), "");
  };
  lines.push(before ? `Compared with patch ${before.patch}.` : "No earlier snapshot was available to compare with.", "");
  section(`Needs review (${pending.length})`, pending.flatMap((entry) => [
    `- **${entry.name}** (\`${entry.id}\`), last reviewed for ${entry.status.reviewedPatch ?? "no patch"}`,
    ...entry.status.changes.map((change) => `  - ${change}`),
  ]), "Nothing. Every hand-written module still matches the game data.");
  section(`Champions not modeled yet (${notModeled.length})`, notModeled.map((entry) => `- ${entry.name} (\`${entry.id}\`): only the main damage of each ability counts`));
  section(`Hand-written modules updated automatically (${automatic.length})`, automatic.flatMap((entry) => [
    `- ${entry.name} (\`${entry.id}\`)`, ...entry.status.changes.map((change) => `  - ${change}`),
  ]));
  if (before) {
    const champions = compareById(before.champions, after.champions);
    const items = compareById(before.items, after.items);
    const runes = compareById(before.runes, after.runes);
    const compared = champions.shared.map(({ previous, entry }) => ({ name: entry.name, ...championChanges(previous, entry) })).sort((left, right) => left.name.localeCompare(right.name));
    section("Added and removed", [
      ...champions.added.map((entry) => `- New champion: ${entry.name}`), ...champions.removed.map((entry) => `- Removed champion: ${entry.name}`),
      ...items.added.map((entry) => `- New item: ${entry.name}`), ...items.removed.map((entry) => `- Removed item: ${entry.name}`),
      ...runes.added.map((entry) => `- New rune: ${entry.name}`), ...runes.removed.map((entry) => `- Removed rune: ${entry.name}`),
    ]);
    const numeric = compared.filter((entry) => entry.numbers.length);
    section(`Champion numbers (${numeric.length})`, numeric.flatMap((entry) => [`- ${entry.name}`, ...entry.numbers.map((change) => `  - ${change}`)]));
    const wording = compared.filter((entry) => entry.wording.length);
    section(`Champion descriptions (${wording.length})`, wording.map((entry) => `- ${entry.name}: ${entry.wording.join(", ")}`));
    section("Items", items.shared.flatMap(({ previous, entry }) => {
      const changes = [...changedFields({ price: previous.price, ...previous.stats }, { price: entry.price, ...entry.stats }), ...(previous.effectText !== entry.effectText ? ["effect text changed"] : [])];
      return changes.length ? [`- ${entry.name}: ${changes.join("; ")}`] : [];
    }));
    section("Runes", runes.shared.flatMap(({ previous, entry }) => previous.description !== entry.description ? [`- ${entry.name}: description changed`] : []));
  }
  return lines.join("\n");
}

