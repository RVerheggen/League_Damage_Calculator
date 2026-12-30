"use client";

import { ExclamationTriangleIcon } from "@heroicons/react/16/solid";
import { addDamage, type ComboAction, type SimulationResult } from "@/src/domain/model";

const rounded = (value: number) => Math.round(value).toLocaleString();
const damageTypes = ["physical", "magic", "true"] as const;
const damageLabels = { physical: "physical", magic: "magic", true: "true damage" } as const;

/** Steps up to the kill that a real game would not allow. */
function impossibleSteps(result: SimulationResult) {
  const kill = result.steps.findIndex((step) => step.id === result.lethalStepId);
  const counted = kill < 0 ? result.steps : result.steps.slice(0, kill + 1);
  const names = (reason: "cooldown" | "unlearned") => [...new Set(counted.filter((step) => step.impossible?.reason === reason).map((step) => step.label))];
  const list = (entries: string[]) => entries.length > 1 ? `${entries.slice(0, -1).join(", ")} and ${entries.at(-1)}` : entries[0];
  const cooldown = names("cooldown");
  const unlearned = names("unlearned");
  return [
    cooldown.length ? `${list(cooldown)} ${cooldown.length > 1 ? "are" : "is"} used while still on cooldown.` : "",
    unlearned.length ? `${list(unlearned)} ${unlearned.length > 1 ? "have" : "has"} no skill points.` : "",
  ].filter(Boolean).join(" ");
}

/** The answer to "does this kill?", with the target's health bar cut into what every step takes. */
export function Verdict({ result, combo, attackerName, attackerLevel, targetName }: {
  result: SimulationResult | null;
  combo: ComboAction[];
  attackerName?: string;
  attackerLevel: number;
  targetName?: string;
}) {
  if (!result || !attackerName || !targetName) {
    return <section className="verdict" aria-busy="true"><h1>Loading champions</h1><p className="verdict-line">The result shows up here.</p><div className="health-bar" aria-hidden="true"><span className="health-left" style={{ flexGrow: 1 }} /></div></section>;
  }

  const keys = new Map(combo.flatMap((entry) => entry.kind === "summoner" ? [] : [[entry.id, entry.key]]));
  const hits = result.steps
    .map((step) => ({ step, taken: Math.max(0, step.healthDamage - step.overkill) }))
    .filter((hit) => hit.taken > 0);
  // Ticks of one ability that follow each other are one piece of the bar.
  const pieces: Array<{ id: string; label: string; key?: string; taken: number; damage: SimulationResult["steps"][number]["postMitigation"] }> = [];
  for (const { step, taken: amount } of hits) {
    const owner = step.causedBy ?? step.id;
    const last = pieces.at(-1);
    if (last && step.causedBy && last.id === owner) {
      last.taken += amount;
      last.damage = addDamage(last.damage, step.postMitigation);
    } else pieces.push({ id: owner, label: result.steps.find((entry) => entry.id === owner)?.label ?? step.label, key: keys.get(owner), taken: amount, damage: step.postMitigation });
  }
  const taken = hits.reduce((total, hit) => total + hit.taken, 0);
  const left = result.steps.at(-1)?.targetHealth ?? result.openingStats.defender.currentHealth;
  const start = left + taken;
  const full = Math.max(start, result.openingStats.defender.maxHealth);
  const lethal = result.steps.find((step) => step.id === result.lethalStepId);
  const spare = lethal?.overkill ?? 0;
  const seconds = (lethal ?? result.steps.at(-1))?.timestamp ?? 0;
  const time = `${Number(seconds.toFixed(1)).toLocaleString()} seconds`;

  const impossible = impossibleSteps(result);
  const headline = !result.steps.length ? `${targetName} has ${rounded(start)} health` : result.lethalStepId ? `${targetName} dies` : `${targetName} survives with ${rounded(left)} health`;
  const line = !result.steps.length
    ? "Add an attack or ability to the combo to see what it does."
    : result.lethalStepId
      ? `${attackerName} level ${attackerLevel} needs ${time}. ${lethal ? `${lethal.label} lands the kill` : "The combo kills"}${spare >= 1 ? ` with ${rounded(spare)} damage to spare` : ""}.`
      : `${attackerName} level ${attackerLevel} deals ${rounded(taken)} in ${time}, ${Math.round(100 * taken / Math.max(1, full))}% of ${rounded(full)} health.`;

  return (
    <section className="verdict" data-lethal={Boolean(result.lethalStepId)}>
      <div aria-live="polite" aria-atomic="true"><h1>{headline}</h1><p className="verdict-line">{line}</p>{impossible && <p className="verdict-warning"><ExclamationTriangleIcon aria-hidden="true" /><span>Not possible in a real game: {impossible}</span></p>}</div>
      <p className="health-caption">{targetName}&apos;s health bar. Each colored piece is one hit or one run of ticks, starting on the right.</p>
      <div className="health-bar" role="img" aria-label={`${rounded(left)} of ${rounded(full)} health left. ${pieces.map((piece) => `${piece.label} takes ${rounded(piece.taken)}`).join(", ")}`}>
        <span className="health-left" style={{ flexGrow: left }}><b>{rounded(left)} left</b></span>
        {pieces.map((piece, index) => ({ ...piece, index })).reverse().map(({ id, key, taken: amount, damage, index }) => (
          <span key={`${id}-${index}`} className="health-hit" style={{ flexGrow: amount }}>
            {damageTypes.map((type) => damage[type] > 0 && <i key={type} data-type={type} style={{ flexGrow: damage[type] }} />)}
            {key && <b>{key}</b>}
          </span>
        ))}
        {full - start >= 1 && <span className="health-missing" style={{ flexGrow: full - start }} />}
      </div>
      <ul className="verdict-totals">
        {damageTypes.map((type) => result.totals.postMitigation[type] >= 0.5 && <li key={type}><i data-type={type} /><strong>{rounded(result.totals.postMitigation[type])}</strong> {damageLabels[type]}</li>)}
        {result.totals.shieldAbsorbed >= 0.5 && <li><strong>{rounded(result.totals.shieldAbsorbed)}</strong> absorbed by shields</li>}
        {result.totals.preMitigation.total >= 0.5 && <li><strong>{rounded(result.totals.preMitigation.total)}</strong> before armor and magic resist</li>}
      </ul>
    </section>
  );
}
