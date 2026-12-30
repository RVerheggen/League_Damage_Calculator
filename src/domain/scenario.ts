import type { ScenarioV2 } from "./model";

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

export function encodeScenario(scenario: ScenarioV2) {
  return `${PREFIX}${bytesToBase64(new TextEncoder().encode(JSON.stringify(scenario)))}`;
}

export function decodeScenario(fragment: string): ScenarioV2 | null {
  try {
    const encoded = fragment.replace(/^#/, "");
    if (!encoded.startsWith(PREFIX)) return null;
    const parsed = JSON.parse(new TextDecoder().decode(base64ToBytes(encoded.slice(PREFIX.length))));
    if (parsed?.schemaVersion !== 2 || typeof parsed.patch !== "string") return null;
    return parsed as ScenarioV2;
  } catch {
    return null;
  }
}

export function hasIncompatibleScenario(fragment: string) {
  try {
    const encoded = fragment.replace(/^#/, "");
    if (!encoded.startsWith(PREFIX)) return false;
    const parsed = JSON.parse(new TextDecoder().decode(base64ToBytes(encoded.slice(PREFIX.length))));
    return parsed?.schemaVersion !== 2;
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
