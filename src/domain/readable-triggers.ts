import { addDamage, type StepTrigger } from "./model";

export type ReadableTrigger = StepTrigger & { times: number };

/** What a step set off, without the bookkeeping the calculator needs and with repeated lines put together. */
export function readableTriggers(triggers: StepTrigger[]): ReadableTrigger[] {
  const lines: ReadableTrigger[] = [];
  const add = (trigger: StepTrigger) => {
    if (trigger.children?.length) { trigger.children.forEach(add); return; }
    if (trigger.internal) return;
    const same = lines.find((line) => line.source === trigger.source && line.label === trigger.label && line.note === trigger.note && line.kind === trigger.kind);
    if (!same) { lines.push({ ...trigger, times: 1 }); return; }
    same.times += 1;
    same.preMitigation = addDamage(same.preMitigation, trigger.preMitigation);
    same.postMitigation = addDamage(same.postMitigation, trigger.postMitigation);
  };
  triggers.forEach(add);
  // What dealt damage matters most.
  return [...lines.filter((line) => line.kind !== "state"), ...lines.filter((line) => line.kind === "state")];
}

/** Splits a formula so the value of the chosen rank can stand out: "90 / 125 / 160 + 70% AP". */
export function rankedParts(formula: string, rank: number | undefined): Array<{ text: string; tone?: "chosen" | "other" }> {
  if (!rank) return [{ text: formula }];
  return formula.split(/(-?[\d.,]*\d(?: \/ -?[\d.,]*\d){2,})/).flatMap((part, index) => {
    if (index % 2 === 0) return part ? [{ text: part }] : [];
    const values = part.split(" / ");
    if (rank > values.length) return [{ text: part }];
    return values.flatMap((value, at) => [
      ...(at ? [{ text: " / ", tone: "other" as const }] : []),
      { text: value, tone: at === rank - 1 ? "chosen" as const : "other" as const },
    ]);
  });
}
