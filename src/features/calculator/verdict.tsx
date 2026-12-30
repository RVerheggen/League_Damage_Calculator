"use client";

import { ExclamationTriangleIcon } from "@heroicons/react/16/solid";
import { decimal, whole as rounded } from "@/src/domain/format";
import { addDamage, type ComboAction, type DamageVector, type SimulationResult } from "@/src/domain/model";

const damageTypes = ["physical", "magic", "true"] as const;
const damageLabels = { physical: "physical", magic: "magic", true: "true damage" } as const;

/** What every hit takes from the health bar, and what is left of it. */
function readHealth(result: SimulationResult, combo: ComboAction[], targetName: string) {
  const keys = new Map(combo.flatMap((entry) => entry.kind === "summoner" ? [] : [[entry.id, entry.key]]));
  const hits = result.steps
    .map((step) => ({ step, taken: Math.max(0, step.healthDamage - step.overkill) }))
    .filter((hit) => hit.taken > 0);
  // Ticks of one ability that follow each other are one piece of the bar.
  const pieces: Array<{ id: string; label: string; key?: string; taken: number; damage: DamageVector }> = [];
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
  const headline = !result.steps.length ? `${targetName} has ${rounded(start)} health` : result.lethalStepId ? `${targetName} dies` : `${targetName} survives with ${rounded(left)} health`;
  return { pieces, taken, left, start, full, headline };
}

/** The result in one line, for when the full answer is scrolled out of view on a small screen. */
export function VerdictLine({ result, combo, targetName }: { result: SimulationResult | null; combo: ComboAction[]; targetName?: string }) {
  if (!result || !targetName) return null;
  const { pieces, left, start, full, headline } = readHealth(result, combo, targetName);
  return (
    <div className="verdict-short" data-lethal={Boolean(result.lethalStepId)}>
      <p>{headline}</p>
      <div className="health-bar">
        <span className="health-left" style={{ flexGrow: left }} />
        {pieces.map((piece, index) => <HealthPiece key={`${piece.id}-${index}`} damage={piece.damage} taken={piece.taken} />).reverse()}
        {full - start >= 1 && <span className="health-missing" style={{ flexGrow: full - start }} />}
      </div>
    </div>
  );
}

function HealthPiece({ damage, taken, label }: { damage: DamageVector; taken: number; label?: string }) {
  return (
    <span className="health-hit" style={{ flexGrow: taken }}>
      {damageTypes.map((type) => damage[type] > 0 && <i key={type} data-type={type} style={{ flexGrow: damage[type] }} />)}
      {label && <b>{label}</b>}
    </span>
  );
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

  const { pieces, taken, left, start, full, headline } = readHealth(result, combo, targetName);
  const lethal = result.steps.find((step) => step.id === result.lethalStepId);
  const spare = lethal?.overkill ?? 0;
  const seconds = (lethal ?? result.steps.at(-1))?.timestamp ?? 0;
  const time = `${decimal(seconds, 1)} seconds`;

  const kill = result.steps.findIndex((step) => step.id === result.lethalStepId);
  const counted = kill < 0 ? result.steps : result.steps.slice(0, kill + 1);
  const waited = counted.reduce((total, step) => total + (step.waited ?? 0), 0);
  const waiting = waited >= 0.05 ? ` ${decimal(waited, 1)} seconds of that is waiting.` : "";
  const unlearned = [...new Set(result.steps.filter((step) => step.unlearned).map((step) => step.label))];
  const line = !result.steps.length
    ? "Add an attack or ability to the combo to see what it does."
    : result.lethalStepId
      ? `${attackerName} level ${attackerLevel} needs ${time}. ${lethal ? `${lethal.label} lands the kill` : "The combo kills"}${spare >= 1 ? ` with ${rounded(spare)} damage to spare` : ""}.`
      : `${attackerName} level ${attackerLevel} deals ${rounded(taken)} in ${time}, ${Math.round(100 * taken / Math.max(1, full))}% of ${rounded(full)} health.`;

  return (
    <section className="verdict" data-lethal={Boolean(result.lethalStepId)}>
      <div aria-live="polite" aria-atomic="true"><h1>{headline}</h1><p className="verdict-line">{line}{waiting}</p>{unlearned.length > 0 && <p className="verdict-warning"><ExclamationTriangleIcon aria-hidden="true" /><span>Does nothing without skill points: {unlearned.join(", ")}</span></p>}</div>
      <p className="health-caption">{targetName}&apos;s health bar. Each colored piece is one hit or one run of ticks, starting on the right.</p>
      <div className="health-bar" role="img" aria-label={`${rounded(left)} of ${rounded(full)} health left. ${pieces.map((piece) => `${piece.label} takes ${rounded(piece.taken)}`).join(", ")}`}>
        <span className="health-left" style={{ flexGrow: left }}><b>{rounded(left)} left</b></span>
        {pieces.map((piece, index) => ({ ...piece, index })).reverse().map(({ id, key, taken: amount, damage, index }) => (
          <HealthPiece key={`${id}-${index}`} damage={damage} taken={amount} label={key} />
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
