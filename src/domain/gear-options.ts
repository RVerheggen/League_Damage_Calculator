import type { ActionParameterDefinition, ChampionDefinition, ItemDefinition, RuneDefinition } from "./model";

/** The same champion with the combo options of the chosen items and runes. Effects that share an option show it once. */
export function withGearOptions(champion: ChampionDefinition, gear: Array<ItemDefinition | RuneDefinition>): ChampionDefinition {
  const options = gear.flatMap((entry) => entry.actionParameters ?? []);
  if (!options.length) return champion;
  return {
    ...champion,
    actions: champion.actions.map((action) => {
      const added = new Map<string, ActionParameterDefinition>();
      for (const { on, definition } of options) {
        if (on.includes(action.kind === "attack" ? "AA" : action.key.charAt(0)) && !action.parameters.some((entry) => entry.id === definition.id)) added.set(definition.id, definition);
      }
      return added.size ? { ...action, parameters: [...action.parameters, ...added.values()] } : action;
    }),
  };
}
