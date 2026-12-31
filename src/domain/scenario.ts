import type { ChampionDefinition, CombatantConfig, ComboAction, ScenarioV2 } from "./model";

const PREFIX = "dl=";

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64ToBytes(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

type ShortCombatant = [champion: number, level: number, ranks: number[], items?: number[], runes?: number[], shards?: Array<number | null> | 0, health?: number | null, shield?: number, inputs?: CombatantConfig["inputs"], overrides?: CombatantConfig["overrides"]];
type ShortStep = [code: string, delay: number, parameters?: ComboAction["parameters"] | 0, outcome?: ComboAction["outcome"] | 0, off?: 1];
type ShortScenario = [version: 3, patch: string, settings: number, attacker: ShortCombatant, defender: ShortCombatant, combo: Array<ShortStep | ComboAction>];

const RANK_KEYS = ["Q", "W", "E", "R"];

/** Leaves out empty values at the end of a list, which decoding fills in again. */
function trimmed<T extends unknown[]>(list: T): T {
  const empty = (value: unknown) => value === null || value === 0 || value === undefined || (typeof value === "object" && Object.keys(value).length === 0);
  let length = list.length;
  while (length > 0 && empty(list[length - 1])) length -= 1;
  return list.slice(0, length) as T;
}

const shortCombatant = (config: CombatantConfig): ShortCombatant => trimmed([
  config.championId, config.level, RANK_KEYS.map((key) => config.abilityRanks[key] ?? 0), config.itemIds, config.runeIds, config.shardIds ?? 0, config.currentHealth, config.startingShield, config.inputs, config.overrides,
]);

const fullCombatant = ([championId, level, ranks, itemIds, runeIds, shardIds, currentHealth, startingShield, inputs, overrides]: ShortCombatant): CombatantConfig => ({
  championId, level, abilityRanks: Object.fromEntries(RANK_KEYS.map((key, index) => [key, ranks[index] ?? 0])),
  itemIds: itemIds ?? [], runeIds: runeIds ?? [], shardIds: shardIds || [], currentHealth: currentHealth ?? null, startingShield: startingShield ?? 0, inputs: inputs ?? {}, overrides: overrides ?? {},
});

/** Steps are written as "a" for an attack, "b" plus the key for an ability, "w" for a wait and "s" or "t" for a summoner spell of the attacker or target. */
function shortStep(step: ComboAction, champion?: ChampionDefinition | null): ShortStep | ComboAction {
  const code = step.kind === "attack" ? `a${step.key}` : step.kind === "ability" ? `b${step.key}` : step.kind === "wait" ? "w"
    : step.kind === "summoner" ? `${step.caster ? "t" : "s"}${step.actionId.split(":")[1]}:${step.key}` : null;
  if (!code) return step;
  const definition = champion?.actions.find((entry) => entry.kind === step.kind && entry.key === step.key);
  // The champion's own data brings back every option that was not changed.
  const parameters = Object.fromEntries(Object.entries(step.parameters).filter(([key, value]) => !definition || definition.parameters.some((entry) => entry.id === key && entry.defaultValue !== value)));
  const short: ShortStep = [code, step.delay, Object.keys(parameters).length ? parameters : 0, step.outcome === "normal" ? 0 : step.outcome, step.enabled ? undefined : 1];
  return trimmed(short);
}

function fullStep(step: ShortStep | ComboAction, index: number): ComboAction {
  if (!Array.isArray(step)) return step;
  const [code, delay, parameters, outcome, off] = step;
  const type = code.charAt(0);
  const rest = code.slice(1);
  const shared = { id: `shared-${index}`, delay: delay ?? 0, enabled: !off, outcome: outcome || "normal", parameters: parameters || {} } as const;
  if (type === "w") return { ...shared, kind: "wait", actionId: "system:wait", key: "WAIT" };
  if (type === "a" || type === "b") return { ...shared, kind: type === "a" ? "attack" : "ability", actionId: `unresolved:${rest}`, key: rest };
  const [spell, name] = [rest.slice(0, rest.indexOf(":")), rest.slice(rest.indexOf(":") + 1)];
  return { ...shared, kind: "summoner", actionId: `summoner:${spell}`, key: name, ...(type === "t" ? { caster: "defender" as const } : {}) };
}

/** Short enough for a chat message. With the attacker's data, options that were not changed are left out. */
export function encodeScenario(scenario: ScenarioV2, champion?: ChampionDefinition | null) {
  const { settings } = scenario;
  const flags = Number(settings.resolvePendingDamage) + 2 * Number(settings.continueAfterLethal) + 4 * Number(scenario.randomnessMode === "expected") + 8 * Number(scenario.comboFor === scenario.attacker.championId);
  const short: ShortScenario = [3, scenario.patch, flags, shortCombatant(scenario.attacker), shortCombatant(scenario.defender), scenario.combo.map((step) => shortStep(step, champion))];
  return `${PREFIX}${bytesToBase64(new TextEncoder().encode(JSON.stringify(short)))}`;
}

function readFragment(fragment: string): unknown {
  const encoded = fragment.replace(/^#/, "");
  if (!encoded.startsWith(PREFIX)) return undefined;
  return JSON.parse(new TextDecoder().decode(base64ToBytes(encoded.slice(PREFIX.length))));
}

const isShort = (value: unknown): value is ShortScenario => Array.isArray(value) && value[0] === 3;

export function decodeScenario(fragment: string): ScenarioV2 | null {
  try {
    const parsed = readFragment(fragment);
    if (isShort(parsed)) {
      const [, patch, flags, attacker, defender, combo] = parsed;
      if (typeof patch !== "string") return null;
      return {
        schemaVersion: 2, patch, randomnessMode: flags & 4 ? "expected" : "deterministic",
        attacker: fullCombatant(attacker), defender: fullCombatant(defender), combo: combo.map(fullStep),
        ...(flags & 8 ? { comboFor: attacker[0] } : {}),
        settings: { resolvePendingDamage: Boolean(flags & 1), continueAfterLethal: Boolean(flags & 2) },
      };
    }
    // Links from before the short form hold the whole setup.
    const full = parsed as ScenarioV2 | undefined;
    return full?.schemaVersion === 2 && typeof full.patch === "string" ? full : null;
  } catch {
    return null;
  }
}

export function hasIncompatibleScenario(fragment: string) {
  try {
    const parsed = readFragment(fragment);
    return parsed !== undefined && !isShort(parsed) && (parsed as { schemaVersion?: number } | null)?.schemaVersion !== 2;
  } catch {
    return false;
  }
}

const basicKeys = ["Q", "W", "E"] as const;

/** Spends every skill point of a level. Abilities with more points now stay ahead, and equal ones follow the order given. */
export function ranksForLevel(level: number, ranks: Record<string, number>, order: readonly string[] = basicKeys): Record<string, number> {
  const next: Record<string, number> = { ...ranks, Q: 0, W: 0, E: 0, R: Math.min(3, Math.max(0, Math.floor((level - 1) / 5))) };
  const first = skillOrder(ranks, order);
  let points = level - next.R;
  // Every basic ability gets its first point early, and a rank opens every second level.
  for (const cap of [1, Math.min(5, Math.ceil(level / 2))]) {
    for (const key of first) {
      const spent = Math.min(points, cap - next[key]);
      next[key] += spent;
      points -= spent;
    }
  }
  return next;
}

/** Which basic ability is levelled first. */
export const skillOrder = (ranks: Record<string, number>, order: readonly string[] = basicKeys) => [...order].sort((left, right) => (ranks[right] ?? 0) - (ranks[left] ?? 0));

export const spentPoints = (ranks: Record<string, number>) => Object.values(ranks).reduce((total, rank) => total + rank, 0);

export function validateScenario(scenario: ScenarioV2) {
  const warnings: string[] = [];
  for (const [label, combatant] of [["Attacker", scenario.attacker], ["Target", scenario.defender]] as const) {
    if (combatant.level < 1 || combatant.level > 18) warnings.push(`${label} level must be between 1 and 18.`);
    if (combatant.itemIds.length > 6) warnings.push(`${label} has more than six items.`);
    const points = spentPoints(combatant.abilityRanks);
    if (points > combatant.level) warnings.push(`${label} uses ${points} skill points, but level ${combatant.level} gives ${combatant.level}.`);
  }
  return warnings;
}
