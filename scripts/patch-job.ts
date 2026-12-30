import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

/**
 * The steps behind .github/workflows/patch-update.yml:
 *   look     decides if there is work, without installing anything
 *   check    runs the project checks on the synced data and records each result
 *   publish  pushes the patch branch and opens or updates its pull request
 * It never merges, never approves a review and never pushes to main.
 */

const BASE_BRANCH = "main";
const BOT = { name: "github-actions[bot]", email: "41898282+github-actions[bot]@users.noreply.github.com" };
/** Only what a sync writes. The review ledger is left out on purpose, because a person approves reviews. */
const GENERATED_PATHS = ["public/data", "docs/patch-reports", "docs/champion-reviews", "review/observed.json"];

/** The same checks as deploy-pages.yml, because a pull request from a workflow does not start other workflows. */
export const CHECKS = [
  { name: "Domain tests", command: "npm run test:domain" },
  { name: "Lint", command: "npm run lint" },
  { name: "Build", command: "npm run build" },
  { name: "Static output test", command: "node --test tests/rendered-html.test.mjs", needs: "Build" },
];

export type DataVersion = { game: string; items: string };
export type Live = DataVersion & { patch: string };
export type Branch = { sha: string; touchedByPerson: boolean; data: DataVersion | null };
export type Pull = { number: number; state: string; draft: boolean; body: string | null };
export type CheckResult = { name: string; result: "passed" | "failed" | "not run" };
export type Decision = { action: "none" | "update" | "leave-note"; reason: string };
type State = { live: Live; branch: Branch | null; pull: Pull | null };
type Manifest = { needsReview: Array<{ id: string; name: string; reviewedPatch: string | null; changes: string[] }>; autoUpdated: unknown[]; notModeled?: Array<{ id: number; name: string }> };

export type Tools = {
  root: string;
  env: Record<string, string | undefined>;
  /** Runs the GitHub CLI. Input goes through stdin, never through the command line. */
  gh: (args: string[], input?: string) => { ok: boolean; output: string; error: string };
  git: (args: string[]) => string;
  fetchJson: (url: string) => Promise<unknown>;
  run: (command: string) => boolean;
  log: (line: string) => void;
};

const patchBranch = (patch: string) => `patch/${patch}`;

export function isNewer(patch: string, than: string) {
  const [a, b] = [patch, than].map((value) => value.split(".").map(Number));
  return a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);
}

export function decide(live: Live, branch: Branch | null, pulls: Pull[], startedByHand: boolean): Decision {
  const open = pulls.find((pull) => pull.state === "open");
  const sameData = branch?.data?.game === live.game && branch.data.items === live.items;
  if (open && sameData) return { action: "none", reason: `Pull request #${open.number} already has this data.` };
  if (branch?.touchedByPerson) {
    return open
      ? { action: "leave-note", reason: `There is newer data, but someone pushed to ${patchBranch(live.patch)}, so the branch stays as it is.` }
      : { action: "none", reason: `Someone pushed to ${patchBranch(live.patch)} and it has no open pull request, so the branch stays as it is.` };
  }
  if (!open && pulls.length && !startedByHand) {
    return { action: "none", reason: `Pull request #${pulls[0].number} for this patch was closed. Run this workflow by hand to get a new one.` };
  }
  return { action: "update", reason: open ? `Pull request #${open.number} gets newer data.` : `Patch ${live.patch} is new.` };
}

/** Text from the game files must not mention people, link anywhere, close issues or add HTML. */
export function plain(text: string) {
  return text
    .replace(/\s+/g, " ")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/[\\`*_[\]|~]/g, "\\$&")
    .replace(/@|#|:\/\/|www\.|\bGH-/gi, (match) => `${match[0]}\u200b${match.slice(1)}`)
    .trim();
}

/** Reads the headings and first-level lines of a patch report. */
export function reportSections(report: string) {
  const sections = new Map<string, string[]>();
  let entries: string[] = [];
  for (const line of report.split(/\r?\n/)) {
    if (line.startsWith("## ")) sections.set(line.slice(3).replace(/ \(\d+\)$/, ""), entries = []);
    else if (line.startsWith("- ")) entries.push(line.slice(2));
  }
  return sections;
}

function shortList(entries: string[], limit: number, bullet = "- ") {
  const shown = entries.slice(0, limit).map((entry) => `${bullet}${entry}`);
  return entries.length > limit ? [...shown, `${bullet}And ${entries.length - limit} more, see the full report.`] : shown;
}

type PullText = { live: Live; manifest: Manifest; report: string; checks: CheckResult[]; syncNotes: string[]; repositoryUrl: string; runUrl: string };

export function pullRequestBody({ live, manifest, report, checks, syncNotes, repositoryUrl, runUrl }: PullText) {
  const { patch } = live;
  const failed = checks.filter((check) => check.result !== "passed");
  const sections = reportSections(report);
  const changed = (title: string) => sections.get(title) ?? [];
  const count = (amount: number, one: string, many: string) => `${amount} ${amount === 1 ? one : many}`;
  const names = (entries: string[]) => plain(entries.map((entry) => entry.split(": ")[0]).join(", "));
  const pending = manifest.needsReview;
  const notModeled = manifest.notModeled ?? [];
  const lines = [
    failed.length
      ? `**Do not merge this yet.** The data of patch ${patch} is in, but these checks did not pass: ${failed.map((check) => check.name).join(", ")}.`
      : `The data of patch ${patch} is in and all checks passed.`,
    "",
    "## Checks", "",
    ...checks.map((check) => `- ${check.name}: ${check.result === "passed" ? "passed" : `**${check.result}**`}`),
    "", `[Output of this run](${runUrl})`, "",
    `## Needs review (${pending.length})`, "",
  ];
  if (pending.length) {
    lines.push("These modules still work, but the game data behind them changed in a way that a person has to look at.", "");
    for (const module of pending.slice(0, 40)) {
      lines.push(`- **${plain(module.name)}** (\`${module.id.replace(/[^\w:.-]/g, "")}\`)`, ...shortList(module.changes.map((change) => plain(change).slice(0, 300)), 5, "  - "));
    }
    if (pending.length > 40) lines.push(`- And ${pending.length - 40} more, see the full report.`);
  } else lines.push("Nothing.");
  if (notModeled.length) {
    lines.push(
      "", `## Not modeled yet (${notModeled.length})`, "",
      "Nobody has described these champions yet. The calculator counts the main damage of their abilities, but not their passive, extra hits or effects, and it says so in the app. This does not block the patch.", "",
      ...notModeled.map(({ id, name }) => `- **${plain(name)}** (\`${Number(id)}\`)`), "",
      "To model one, add its abilities to `scripts/ability-damage-catalog.ts` and its passive to `scripts/passive-catalog.ts`. From then on the tests ask for all of them.",
    );
  }
  lines.push(...syncNotes.map((note) => `\n${plain(note).slice(0, 1000)}`), "", "## What changed", "");
  if (!live.items.startsWith(`${patch}.`)) lines.push(`- Riot had not published its item and champion lists for this patch yet. Those of ${live.items} were used. A later run updates this pull request.`);
  lines.push(
    ...shortList(changed("Added and removed").map(plain), 30),
    `- ${count(manifest.autoUpdated.length, "hand-written module", "hand-written modules")} updated automatically`,
  );
  for (const [title, one, many] of [
    ["Champion numbers", "champion with new numbers", "champions with new numbers"],
    ["Champion descriptions", "champion with a new description", "champions with new descriptions"],
    ["Items", "changed item", "changed items"],
    ["Runes", "changed rune", "changed runes"],
  ]) {
    const entries = changed(title);
    lines.push(`- ${count(entries.length, one, many)}${entries.length ? `: ${names(entries)}` : ""}`);
  }
  lines.push(
    "", `[Full patch report](${repositoryUrl}/blob/${patchBranch(patch)}/docs/patch-reports/${patch}.md)`, "",
    "## What to do", "",
    ...(failed.length || pending.length ? [
      "```bash",
      `git fetch origin && git switch ${patchBranch(patch)}`,
      "npm ci",
      ...(pending.length ? ["npm run data:review                    # list the modules above", "npm run data:review -- <id>            # after you checked or changed a module"] : []),
      "npm run data:sync",
      "npm test && npm run lint",
      "```", "",
      "Commit and push the result to this branch. After that the workflow leaves the branch alone. If a newer patch is out by then, close this pull request and use the one for that patch.",
      "",
    ] : []),
    failed.length ? "Mark this pull request as ready and merge it when everything passes." : pending.length ? "Then merge this pull request." : "Merge this pull request to publish it.",
  );
  return lines.join("\n");
}

function asVersion(value: unknown) {
  if (typeof value !== "string" || !/^[\w.+-]{1,100}$/.test(value)) throw new Error("A version in the patch data has an unexpected form.");
  return value;
}

/** Both versions are part of what a sync downloads, so equal versions mean equal data. */
async function liveData(tools: Tools, installed: string): Promise<Live | null> {
  const game = asVersion((await tools.fetchJson("https://raw.communitydragon.org/latest/compat-version-metadata.json") as { version?: unknown }).version);
  const release = game.match(/releases-(\d+)-(\d+)/);
  if (!release) throw new Error("Unable to read the live patch number.");
  const patch = `${Number(release[1])}.${Number(release[2])}`;
  if (!isNewer(patch, installed)) return null;
  const lists = await tools.fetchJson("https://ddragon.leagueoflegends.com/api/versions.json") as string[];
  return { patch, game, items: asVersion(lists.find((entry) => entry.startsWith(`${patch}.`)) ?? lists[0]) };
}

function repository(tools: Tools) {
  const name = tools.env.GITHUB_REPOSITORY ?? "";
  if (!/^[\w.-]+\/[\w.-]+$/.test(name)) throw new Error("GITHUB_REPOSITORY is missing.");
  return name;
}

/** Returns null when GitHub says that the resource does not exist. Every other failure stops the job. */
function api<T>(tools: Tools, args: string[], body?: object): T | null {
  const result = tools.gh(["api", ...args, ...(body ? ["--input", "-"] : [])], body && JSON.stringify(body));
  if (result.ok) return JSON.parse(result.output) as T;
  if (!body && /HTTP 404/.test(result.error)) return null;
  throw new Error(`GitHub refused ${args[0]}: ${result.error.trim()}`);
}

function readBranch(tools: Tools, patch: string): Branch | null {
  const root = `repos/${repository(tools)}`;
  const reference = api<{ object: { sha: string } }>(tools, [`${root}/git/ref/heads/${patchBranch(patch)}`]);
  if (!reference) return null;
  const { sha } = reference.object;
  const own = api<{ total: number; emails: string[] }>(tools, [
    `${root}/compare/${BASE_BRANCH}...${sha}`, "--jq", "{total: .total_commits, emails: [.commits[] | .commit.author.email, .commit.committer.email]}",
  ]);
  const manifest = api<{ gameVersion?: string; sources?: Array<{ url: string }> }>(tools, [
    `${root}/contents/public/data/${patch}/manifest.json?ref=${sha}`, "-H", "Accept: application/vnd.github.raw+json",
  ]);
  const items = manifest?.sources?.map(({ url }) => url.match(/\/cdn\/([^/]+)\/data\/en_US\/champion\.json$/)?.[1]).find(Boolean);
  return {
    sha,
    // When GitHub does not list every commit, assume that one of them belongs to a person.
    touchedByPerson: !own || own.emails.length !== own.total * 2 || own.emails.some((email) => email !== BOT.email),
    data: manifest?.gameVersion && items ? { game: manifest.gameVersion, items } : null,
  };
}

function readPulls(tools: Tools, patch: string) {
  const name = repository(tools);
  const query = new URLSearchParams({ head: `${name.split("/")[0]}:${patchBranch(patch)}`, base: BASE_BRANCH, state: "all" });
  const pulls = api<Pull[]>(tools, [`repos/${name}/pulls?${query}`, "--jq", "[.[] | {number, state, draft, body}]"]);
  if (!pulls) throw new Error("GitHub did not list the pull requests.");
  return pulls;
}

function tell(tools: Tools, message: string, level: "notice" | "warning" = "notice") {
  tools.log(`::${level}::${message.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A")}`);
  if (tools.env.GITHUB_STEP_SUMMARY) appendFileSync(tools.env.GITHUB_STEP_SUMMARY, `${message}\n\n`);
}

const temporary = (tools: Tools, name: string) => path.join(tools.env.RUNNER_TEMP ?? "", name);
const readJson = <T>(file: string) => JSON.parse(readFileSync(file, "utf8")) as T;

export async function look(tools: Tools) {
  if (!tools.env.RUNNER_TEMP || !tools.env.GITHUB_OUTPUT) throw new Error("This script only runs inside the patch workflow.");
  const installed = readJson<{ patch: string }>(path.join(tools.root, "public", "data", "current.json")).patch;
  const live = await liveData(tools, installed);
  if (!live) return tell(tools, `No new patch. ${installed} is installed.`);
  const branch = readBranch(tools, live.patch);
  const pulls = readPulls(tools, live.patch);
  const pull = pulls.find((entry) => entry.state === "open") ?? null;
  const decision = decide(live, branch, pulls, tools.env.GITHUB_EVENT_NAME === "workflow_dispatch");
  tell(tools, decision.reason, decision.action === "leave-note" ? "warning" : "notice");
  if (decision.action === "leave-note" && pull) {
    const note = `Newer data came out after this pull request was made (game files ${live.game}, Riot lists ${live.items}). Someone pushed to this branch, so the workflow did not change it. Run \`npm run data:sync\` on this branch to take it in.`;
    if (!pull.body?.includes(note)) api(tools, ["--method", "PATCH", `repos/${repository(tools)}/pulls/${pull.number}`], { body: `${pull.body ?? ""}\n\n${note}` });
  }
  if (decision.action !== "update") return;
  writeFileSync(temporary(tools, "patch-state.json"), JSON.stringify({ live, branch, pull } satisfies State));
  appendFileSync(tools.env.GITHUB_OUTPUT, `patch=${live.patch}\n`);
}

export function check(tools: Tools) {
  const results: CheckResult[] = [];
  for (const { name, command, needs } of CHECKS) {
    if (needs && results.find((entry) => entry.name === needs)?.result !== "passed") {
      results.push({ name, result: "not run" });
      continue;
    }
    tools.log(`::group::${name}`);
    const passed = tools.run(command);
    tools.log("::endgroup::");
    results.push({ name, result: passed ? "passed" : "failed" });
    if (!passed) tell(tools, `${name} failed.`, "warning");
  }
  writeFileSync(temporary(tools, "patch-checks.json"), JSON.stringify(results));
  return results;
}

export function publish(tools: Tools) {
  const { live, branch, pull } = readJson<State>(temporary(tools, "patch-state.json"));
  const checks = readJson<CheckResult[]>(temporary(tools, "patch-checks.json"));
  const { patch } = live;
  const dataFolder = path.join(tools.root, "public", "data");
  if (readJson<{ patch: string }>(path.join(dataFolder, "current.json")).patch !== patch) throw new Error(`The sync did not install patch ${patch}. A newer patch may have come out during this run.`);
  const name = repository(tools);
  const repositoryUrl = `${tools.env.GITHUB_SERVER_URL ?? "https://github.com"}/${name}`;
  const reportFile = path.join(tools.root, "docs", "patch-reports", `${patch}.md`);
  const logFile = temporary(tools, "patch-sync.log");
  const failed = checks.some((entry) => entry.result !== "passed");
  const title = `Update to patch ${patch}`;
  const body = pullRequestBody({
    live, checks, repositoryUrl,
    manifest: readJson<Manifest>(path.join(dataFolder, patch, "manifest.json")),
    report: existsSync(reportFile) ? readFileSync(reportFile, "utf8") : "",
    syncNotes: existsSync(logFile) ? readFileSync(logFile, "utf8").split(/\r?\n/).filter((line) => line.startsWith("Crowd control to check")) : [],
    runUrl: `${repositoryUrl}/actions/runs/${tools.env.GITHUB_RUN_ID}`,
  });

  const branchName = patchBranch(patch);
  tools.git(["switch", "--force-create", branchName]);
  tools.git(["add", "--all", "--", ...GENERATED_PATHS]);
  tools.git(["-c", `user.name=${BOT.name}`, "-c", `user.email=${BOT.email}`, "commit", "--quiet", "-m", title]);
  // The lease makes the push fail if anyone moved or created the branch since this job looked at it.
  tools.git([
    "-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential",
    "push", `--force-with-lease=refs/heads/${branchName}:${branch?.sha ?? ""}`, "origin", `HEAD:refs/heads/${branchName}`,
  ]);

  if (!pull) {
    try {
      const created = api<{ number: number }>(tools, ["--method", "POST", `repos/${name}/pulls`], { title, body, head: branchName, base: BASE_BRANCH, draft: failed });
      return tell(tools, `Opened pull request #${created?.number} for patch ${patch}${failed ? " as a draft, because a check failed" : ""}.`);
    } catch (error) {
      if (/not permitted to create/i.test(String(error))) {
        throw new Error("GitHub Actions may not open pull requests in this repository. Turn on Settings > Actions > General > Workflow permissions > Allow GitHub Actions to create and approve pull requests, then run this workflow again.", { cause: error });
      }
      throw error;
    }
  }
  api(tools, ["--method", "PATCH", `repos/${name}/pulls/${pull.number}`], { title, body });
  if (pull.draft !== failed) {
    const changed = tools.gh(["pr", "ready", String(pull.number), "--repo", name, ...(failed ? ["--undo"] : [])]);
    // The text of the pull request already says what failed, so this must not hide the update.
    if (!changed.ok) tell(tools, `Pull request #${pull.number} could not be ${failed ? "changed to a draft" : "marked as ready"}: ${changed.error.trim()}`, "warning");
  }
  tell(tools, `Updated pull request #${pull.number} for patch ${patch}${failed ? ". A check failed" : ""}.`);
}

function realTools(): Tools {
  const root = process.cwd();
  return {
    root,
    env: process.env,
    gh: (args, input) => {
      const result = spawnSync("gh", args, { cwd: root, encoding: "utf8", input, maxBuffer: 64 * 1024 * 1024 });
      return { ok: result.status === 0, output: result.stdout ?? "", error: result.error?.message ?? result.stderr };
    },
    git: (args) => {
      const result = spawnSync("git", args, { cwd: root, encoding: "utf8" });
      if (result.status !== 0) throw new Error(`git ${args.find((arg) => /^(switch|add|commit|push)$/.test(arg))} failed: ${result.error?.message ?? result.stderr}`);
      return result.stdout;
    },
    fetchJson: async (url) => {
      const response = await fetch(url, { headers: { "user-agent": "patch-data-sync/1.0" }, signal: AbortSignal.timeout(60_000) });
      if (!response.ok) throw new Error(`${url} returned ${response.status}`);
      return response.json();
    },
    // Only the fixed commands in CHECKS get here.
    run: (command) => spawnSync(command, { cwd: root, shell: true, stdio: "inherit", timeout: 15 * 60_000 }).status === 0,
    log: (line) => console.log(line),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const step = { look, check, publish }[process.argv[2]];
  try {
    if (!step) throw new Error("Use look, check or publish.");
    await step(realTools());
  } catch (error) {
    console.error(error);
    console.log(`::error::${(error instanceof Error ? error.message : String(error)).replace(/%/g, "%25").replace(/\r?\n/g, "%0A")}`);
    process.exitCode = 1;
  }
}
