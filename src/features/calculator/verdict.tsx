"use client";

import type { ComboAction, SimulationResult } from "@/src/domain/model";

const rounded = (value: number) => Math.round(value).toLocaleString();
const damageTypes = ["physical", "magic", "true"] as const;
const damageLabels = { physical: "physical", magic: "magic", true: "true damage" } as const;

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

  const keys = new Map(combo.map((entry) => [entry.id, entry.key]));
  const hits = result.steps
    .map((step) => ({ step, taken: Math.max(0, step.healthDamage - step.overkill) }))
    .filter((hit) => hit.taken > 0);
  const taken = hits.reduce((total, hit) => total + hit.taken, 0);
  const left = result.steps.at(-1)?.targetHealth ?? result.openingStats.defender.currentHealth;
  const start = left + taken;
  const full = Math.max(start, result.openingStats.defender.maxHealth);
  const lethal = result.steps.find((step) => step.id === result.lethalStepId);
  const spare = result.steps.slice(lethal ? result.steps.indexOf(lethal) : 0).reduce((total, step) => total + step.overkill, 0);
  const seconds = (lethal ?? result.steps.at(-1))?.timestamp ?? 0;
  const time = `${Number(seconds.toFixed(1)).toLocaleString()} seconds`;

  const headline = !result.steps.length ? `${targetName} has ${rounded(start)} health` : result.lethalStepId ? `${targetName} dies` : `${targetName} survives with ${rounded(left)} health`;
  const line = !result.steps.length
    ? "Add an attack or ability to the combo to see what it does."
    : result.lethalStepId
      ? `${attackerName} level ${attackerLevel} needs ${time}. ${lethal ? `${lethal.label} lands the kill` : "The combo kills"}${spare >= 1 ? ` with ${rounded(spare)} damage to spare` : ""}.`
      : `${attackerName} level ${attackerLevel} deals ${rounded(taken)} in ${time}, ${Math.round(100 * taken / Math.max(1, full))}% of ${rounded(full)} health.`;

  return (
    <section className="verdict" data-lethal={Boolean(result.lethalStepId)}>
      <div aria-live="polite" aria-atomic="true"><h1>{headline}</h1><p className="verdict-line">{line}</p></div>
      <p className="health-caption">{targetName}&apos;s health bar. Each colored piece is one hit, starting on the right.</p>
      <div className="health-bar" role="img" aria-label={`${rounded(left)} of ${rounded(full)} health left. ${hits.map((hit) => `${hit.step.label} takes ${rounded(hit.taken)}`).join(", ")}`}>
        <span className="health-left" style={{ flexGrow: left }}><b>{rounded(left)} left</b></span>
        {hits.slice().reverse().map(({ step, taken: amount }) => (
          <span key={step.id} className="health-hit" style={{ flexGrow: amount }}>
            {damageTypes.map((type) => step.postMitigation[type] > 0 && <i key={type} data-type={type} style={{ flexGrow: step.postMitigation[type] }} />)}
            {keys.has(step.id) && <b>{keys.get(step.id)}</b>}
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
