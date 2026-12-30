import type { ItemDefinition, RuneDefinition } from "@/src/domain/model";

/** How much of an effect the result counts, in the words players see. */
export const coverageLabel: Record<ItemDefinition["classification"] | RuneDefinition["classification"], string> = {
  modeled: "Included",
  partial: "Partly included",
  "out-of-scope": "No effect on damage",
  unsupported: "Not included yet",
  "stat-only": "Stats only",
  irrelevant: "No effect on damage",
};
