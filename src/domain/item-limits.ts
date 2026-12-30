import type { ItemDefinition } from "./model";

type LimitedItem = Pick<ItemDefinition, "id" | "name" | "onlyOneOf">;

/** Whether the game lets a champion own both. The same item twice is only allowed when it has no limit. */
export const canOwnBoth = (left: LimitedItem, right: LimitedItem) => !left.onlyOneOf?.some((group) => right.onlyOneOf?.includes(group));

/** One line for every part of a build that the game does not allow. */
export function buildProblems(items: LimitedItem[]): string[] {
  const owned = [...new Map(items.map((item) => [item.id, item])).values()];
  const twice = owned
    .filter((item) => item.onlyOneOf?.length && items.filter((entry) => entry.id === item.id).length > 1)
    .map((item) => `You can own ${item.name} only once.`);
  const sets: string[][] = [];
  for (const group of new Set(owned.flatMap((item) => item.onlyOneOf ?? []))) {
    const names = owned.filter((item) => item.onlyOneOf?.includes(group)).map((item) => item.name);
    if (names.length > 1) sets.push(names);
  }
  const together = sets
    // Items can share two groups, and one line is enough for that.
    .filter((names, index) => !sets.some((other, at) => at !== index && names.every((name) => other.includes(name)) && (other.length > names.length || at < index)))
    .map((names) => `You can own only one of ${names.slice(0, -1).join(", ")} and ${names.at(-1)}.`);
  return [...twice, ...together];
}
