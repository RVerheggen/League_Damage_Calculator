import type { ActionDefinition, ActionParameterDefinition, ChampionDefinition, ComboAction } from "@/src/domain/model";

export type ActionControl = string;

export function getActionDefinition(champion: ChampionDefinition | null, action: ComboAction): ActionDefinition | undefined {
  if (!champion || action.kind === "wait" || action.kind === "item" || action.kind === "summoner") return undefined;
  return champion.actions.find((definition) => definition.id === action.actionId)
    ?? champion.actions.find((definition) => definition.kind === action.kind && definition.key === action.key);
}

export function getActionControls(champion: ChampionDefinition | null, action: ComboAction): ActionControl[] {
  return getActionDefinition(champion, action)?.parameters.map((parameter) => parameter.id) ?? [];
}

export function sanitizeComboForChampion(combo: ComboAction[], champion: ChampionDefinition): ComboAction[] {
  return combo.flatMap((entry) => {
    if (entry.kind === "wait" || entry.kind === "item" || entry.kind === "summoner") return [entry];
    const definition = getActionDefinition(champion, entry);
    if (!definition) return [];
    const parameters: ComboAction["parameters"] = {};
    for (const parameter of definition.parameters) parameters[parameter.id] = entry.parameters[parameter.id] ?? parameter.defaultValue;
    return [{
      ...entry,
      actionId: definition.id,
      key: definition.key,
      label: definition.label,
      parameters,
    }];
  });
}

/** Hides options that belong to a version or cast which is not chosen on this step. */
export function isParameterRelevant(parameter: ActionParameterDefinition, chosen: ComboAction["parameters"], definitions: ActionParameterDefinition[]) {
  return (parameter.when ?? []).every((condition) => condition.values.some((value) =>
    value === (chosen[condition.parameter] ?? definitions.find((entry) => entry.id === condition.parameter)?.defaultValue)));
}
