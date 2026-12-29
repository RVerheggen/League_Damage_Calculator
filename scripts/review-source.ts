import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { approveSources, compareEvidence, type EvidenceFile, type Ledger } from "./review-ledger.ts";

const ledgerPath = path.join(process.cwd(), "review", "ledger.json");
const observedPath = path.join(process.cwd(), "review", "observed.json");

const args = process.argv.slice(2);
if (!existsSync(observedPath)) {
  console.error("No observed data yet. Run npm run data:sync first.");
  process.exit(1);
}
const observed = JSON.parse(readFileSync(observedPath, "utf8")) as EvidenceFile;
const ledger: Ledger = existsSync(ledgerPath) ? JSON.parse(readFileSync(ledgerPath, "utf8")) : { sources: {} };

if (!args.length) {
  const pending = Object.entries(observed.sources)
    .map(([id, evidence]) => ({ id, name: evidence.name, status: compareEvidence(id, evidence, ledger) }))
    .filter(({ status }) => status.state === "needs-review");
  console.log(pending.length ? `Needs review for patch ${observed.patch}:` : `Nothing needs review for patch ${observed.patch}.`);
  for (const { id, name, status } of pending) {
    console.log(`\n${id}  ${name}`);
    for (const change of status.changes) console.log(`  - ${change}`);
  }
  if (pending.length) console.log("\nUpdate the module, then record it with: npm run data:review -- <source id>");
} else {
  const ids = args.includes("--all") ? Object.keys(observed.sources) : args;
  const { unknown, broken } = approveSources(ledger, observed, ids);
  for (const id of unknown) console.error(`${id} is not a reviewed source.`);
  for (const id of broken) console.error(`${id} cannot be approved while its values cannot be read: ${observed.sources[id].bindingError}`);
  ledger.sources = Object.fromEntries(Object.entries(ledger.sources).sort(([left], [right]) => left.localeCompare(right)));
  writeFileSync(ledgerPath, `${JSON.stringify(ledger, null, 2)}\n`);
  console.log(`Recorded ${ids.length - unknown.length - broken.length} review(s) for patch ${observed.patch}. Run npm run data:sync to refresh the app data.`);
  if (unknown.length || broken.length) process.exitCode = 1;
}
