import type { ActionDefinition, ChampionDefinition, ComboAction, ItemDefinition, RuneDefinition, ScenarioV2 } from "./model";
import { simulate } from "./simulate";

/** A step the search may use. One that follows another cast can only come after it. */
type Unit = { definition: ActionDefinition; parameters: ComboAction["parameters"]; after?: Unit };

const CAST_ORDER = ["first", "second", "third", "recast"];
const MAX_ATTACKS = 3;
/** What a second longer costs, so an extra attack has to be worth the time it takes. */
const KEPT_PER_SECOND = 0.92;

/** The casts of one ability in the order they are pressed, such as the three parts of Aatrox Q. */
function castsOf(definition: ActionDefinition): Array<ComboAction["parameters"]> {
  const defaults = Object.fromEntries(definition.parameters.map((parameter) => [parameter.id, parameter.defaultValue]));
  const cast = definition.parameters.find((parameter) => parameter.id === "cast" && parameter.options);
  if (cast) return CAST_ORDER.filter((value) => cast.options!.some((option) => option.value === value)).map((value) => ({ ...defaults, cast: value }));
  if (definition.parameters.some((parameter) => parameter.id === "recast" && parameter.type === "boolean")) return [{ ...defaults, recast: false }, { ...defaults, recast: true }];
  return [defaults];
}

function unitsOf(champion: ChampionDefinition): Unit[] {
  const units: Unit[] = [];
  const lastOfKey = new Map<string, Unit>();
  for (const definition of champion.actions.filter((entry) => entry.kind === "ability")) {
    // An ability with its own second action, such as Poppy Q, has a key like Q2.
    let previous = lastOfKey.get(definition.key.charAt(0));
    for (const parameters of castsOf(definition)) {
      const unit: Unit = { definition, parameters, after: previous };
      units.push(unit);
      previous = unit;
    }
    if (previous) lastOfKey.set(definition.key.charAt(0), previous);
  }
  return units;
}

/**
 * Finds a short combo that suits the champion by trying orders in the calculator itself.
 * Abilities that add no damage are left out, and equal orders keep Q, W, E, R.
 */
export function suggestCombo(
  scenario: ScenarioV2,
  champion: ChampionDefinition,
  championIndex: Map<number, ChampionDefinition>,
  itemIndex: Map<number, ItemDefinition>,
  runeIndex: Map<number, RuneDefinition>,
): ComboAction[] {
  const champions = new Map(championIndex).set(champion.id, champion);
  const toCombo = (units: Unit[]): ComboAction[] => units.map((unit, index) => ({
    id: `suggested-${index}`,
    kind: unit.definition.kind,
    actionId: unit.definition.id,
    key: unit.definition.key,
    label: unit.definition.label,
    delay: index === 0 ? 0 : unit.definition.defaultDelay,
    enabled: true,
    outcome: "normal",
    parameters: { ...unit.parameters },
  }));
  const score = (units: Unit[]) => {
    if (!units.length) return 0;
    const combo = toCombo(units);
    const result = simulate({ ...scenario, combo, settings: { resolvePendingDamage: true, continueAfterLethal: true } }, champions, itemIndex, runeIndex);
    const last = Math.max(...result.steps.filter((step) => combo.some((entry) => entry.id === step.id)).map((step) => step.timestamp));
    return result.totals.postMitigation.total * KEPT_PER_SECOND ** last;
  };
  const allowed = (units: Unit[]) => units.every((unit, index) => {
    if (!unit.after) return true;
    const first = units.indexOf(unit.after);
    return first >= 0 && first < index;
  });
  const better = (next: number, current: number) => next > current * 1.001 + 0.01;

  let best: Unit[] = [];
  let bestScore = 0;
  const attack = champion.actions.find((entry) => entry.kind === "attack");
  const attackUnits = attack ? Array.from({ length: MAX_ATTACKS }, (): Unit => ({ definition: attack, parameters: castsOf(attack)[0] })) : [];
  const ranked = unitsOf(champion).filter((unit) => (scenario.attacker.abilityRanks[unit.definition.key.charAt(0)] ?? 0) > 0);

  // Everything goes in first, so an ability that only helps another one gets the chance to do so.
  const start = [...ranked, ...attackUnits.slice(0, 1)];
  best = start;
  bestScore = score(start);
  for (let round = 0; round < 4; round += 1) {
    const before = bestScore;
    for (const unit of [...best]) {
      const rest = best.filter((entry) => entry !== unit);
      for (let position = 0; position <= rest.length; position += 1) {
        const next = [...rest.slice(0, position), unit, ...rest.slice(position)];
        if (!allowed(next)) continue;
        const nextScore = score(next);
        if (better(nextScore, bestScore)) { best = next; bestScore = nextScore; }
      }
    }
    for (const unit of [...best]) {
      const next = best.filter((entry) => entry !== unit);
      if (!allowed(next)) continue;
      const nextScore = score(next);
      if (next.length && nextScore >= bestScore) { best = next; bestScore = nextScore; }
    }
    for (const unit of attackUnits.filter((entry) => !best.includes(entry))) {
      const current = best;
      for (let position = 0; position <= current.length; position += 1) {
        const next = [...current.slice(0, position), unit, ...current.slice(position)];
        const nextScore = score(next);
        if (better(nextScore, bestScore)) { best = next; bestScore = nextScore; }
      }
    }
    if (!better(bestScore, before)) break;
  }
  return toCombo(best).map((entry) => ({ ...entry, id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}` }));
}
