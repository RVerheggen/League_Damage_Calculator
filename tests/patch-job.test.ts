import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { type TestContext } from "node:test";
import { CHECKS, check, decide, isNewer, look, plain, publish, pullRequestBody, type Branch, type Pull, type Tools } from "../scripts/patch-job";

const BOT = "41898282+github-actions[bot]@users.noreply.github.com";
const live = { patch: "1.10", game: "1.10.5+branch.releases-1-10.content.release", items: "1.10.1" };
const pull = (overrides: Partial<Pull> = {}): Pull => ({ number: 7, state: "open", draft: false, body: "Text", ...overrides });
const branch = (overrides: Partial<Branch> = {}): Branch => ({ sha: "abc", touchedByPerson: false, data: { game: live.game, items: live.items }, ...overrides });
const older = { game: "1.10.4", items: live.items };

test("patch numbers are compared as numbers", () => {
  assert.ok(isNewer("1.10", "1.9"));
  assert.ok(isNewer("2.1", "1.24"));
  assert.ok(!isNewer("1.9", "1.10"));
  assert.ok(!isNewer("1.10", "1.10"));
});

test("the job only works when there is something new, and leaves a person's branch and decision alone", () => {
  const action = (...args: Parameters<typeof decide>) => decide(...args).action;
  assert.equal(action(live, null, [], false), "update");
  assert.equal(action(live, branch(), [pull()], false), "none");
  assert.equal(action(live, branch(), [pull()], true), "none");
  assert.equal(action(live, branch({ data: older }), [pull()], false), "update");
  assert.equal(action(live, branch({ data: { ...older, game: live.game, items: "1.9.1" } }), [pull()], false), "update", "Riot's lists came out later");
  assert.equal(action(live, branch({ data: older, touchedByPerson: true }), [pull()], true), "leave-note");
  assert.equal(action(live, branch({ touchedByPerson: true }), [], true), "none");
  assert.equal(action(live, null, [pull({ state: "closed" })], false), "none");
  assert.equal(action(live, null, [pull({ state: "closed" })], true), "update");
  assert.equal(action(live, branch(), [], false), "update", "the branch was pushed, but its pull request could not be opened");
});

test("text from the game files cannot mention people, link, close issues or add markup", () => {
  const text = plain("Fixes #12 @someone <img src=x> [a](https://example.com) `x`\n## Title");
  assert.doesNotMatch(text, /@someone|#12|<|https:\/\/|\n|(?<!\\)[`[\]]/);
});

test("the pull request text names failed checks, reviews and changes", () => {
  const report = "# Patch\n\n## Added and removed\n\n- New item: Thing\n\n## Champion numbers (2)\n\n- Ashe\n  - Q: cooldown 1 -> 2\n- Vayne\n  - Q: cooldown 1 -> 2\n";
  const text = (failed: boolean) => pullRequestBody({
    live, report, syncNotes: ["Crowd control to check: 1:Q"], repositoryUrl: "https://github.com/o/r", runUrl: "https://github.com/o/r/actions/runs/1",
    manifest: { needsReview: [{ id: "champion:1:Q", name: "Annie Q", reviewedPatch: "1.9", changes: ["The ability description changed."] }], autoUpdated: [] },
    checks: [{ name: "Domain tests", result: "passed" }, { name: "Lint", result: failed ? "failed" : "passed" }],
  });
  assert.match(text(true), /Do not merge this yet[^\n]*Lint\.\n/);
  assert.match(text(true), /- Lint: \*\*failed\*\*/);
  assert.match(text(false), /all checks passed/);
  assert.match(text(false), /Needs review \(1\)[\s\S]*Annie Q[\s\S]*champion:1:Q[\s\S]*description changed/);
  assert.match(text(false), /New item: Thing\n/);
  assert.match(text(false), /2 champions with new numbers: Ashe, Vayne\n/);
  assert.match(text(false), /Crowd control to check: 1:Q/);
});

test("a new champion is named, and does not stand in the way of the patch", () => {
  const text = (notModeled?: Array<{ id: number; name: string }>) => pullRequestBody({
    live, report: "# Patch\n\n## Added and removed\n\n- New champion: Newcomer\n", syncNotes: [], repositoryUrl: "https://github.com/o/r", runUrl: "https://github.com/o/r/actions/runs/1",
    manifest: { needsReview: [], autoUpdated: [], notModeled }, checks: [{ name: "Domain tests", result: "passed" }],
  });
  const named = text([{ id: 999, name: "Newcomer @someone" }]);
  assert.match(named, /all checks passed/);
  assert.match(named, /## Not modeled yet \(1\)[\s\S]*\*\*Newcomer/);
  assert.doesNotMatch(named, /@someone|Do not merge/);
  assert.match(named, /Merge this pull request to publish it/);
  assert.doesNotMatch(text([]), /Not modeled yet/);
  assert.doesNotMatch(text(), /Not modeled yet/);
});

/** A project with patch 1.9 installed, a real git remote on disk and a pretend GitHub. */
function project(t: TestContext) {
  const folder = mkdtempSync(path.join(tmpdir(), "patch-job-"));
  t.after(() => rmSync(folder, { recursive: true, force: true, maxRetries: 5 }));
  const root = path.join(folder, "work");
  const remote = path.join(folder, "remote.git");
  const git = (args: string[], cwd = root) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const write = (file: string, content: unknown) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), typeof content === "string" ? content : JSON.stringify(content));
  };
  mkdirSync(root);
  git(["init", "--quiet", "--bare", remote], folder);
  git(["init", "--quiet", "--initial-branch=main"]);
  git(["config", "user.name", "Person"]);
  git(["config", "user.email", "person@example.com"]);
  git(["remote", "add", "origin", remote]);
  write("public/data/current.json", { patch: "1.9" });
  write("docs/patch-reports/1.9.md", "# Old");
  write("docs/champion-reviews/README.md", "Old");
  write("review/ledger.json", {});
  write("review/observed.json", {});
  git(["add", "--all"]);
  git(["commit", "--quiet", "-m", "Start"]);
  git(["push", "--quiet", "origin", "main"]);

  const github = { pulls: [] as Array<Pull & { title: string; base: string }>, calls: [] as string[][], mayOpen: true, version: live.game };
  const answer = (value: unknown) => ({ ok: true, output: JSON.stringify(value), error: "" });
  const missing = { ok: false, output: "", error: "gh: Not Found (HTTP 404)" };
  const logs: string[] = [];
  const failing = new Set<string>();
  const output = path.join(folder, "output");
  const tools: Tools = {
    root, git, log: (line) => logs.push(line), run: (command) => !failing.has(command),
    env: { GITHUB_REPOSITORY: "owner/repo", GITHUB_RUN_ID: "1", GITHUB_EVENT_NAME: "schedule", GITHUB_OUTPUT: output, RUNNER_TEMP: folder },
    fetchJson: async (url) => url.includes("ddragon") ? ["1.10.1", "1.9.1"] : { version: github.version },
    gh: (args, input) => {
      github.calls.push(args);
      const body = input ? JSON.parse(input) : {};
      const target = args.find((entry) => entry.startsWith("repos/")) ?? "";
      if (args[0] === "pr") {
        const found = github.pulls.find((entry) => entry.number === Number(args[2]));
        if (found) found.draft = args.includes("--undo");
        return answer({});
      }
      if (target.includes("/git/ref/heads/")) {
        try { return answer({ object: { sha: git(["rev-parse", "--verify", `refs/heads/${target.split("/git/ref/heads/")[1]}`], remote).trim() } }); } catch { return missing; }
      }
      if (target.includes("/compare/")) {
        const emails = git(["log", "--format=%ae%n%ce", `main..${target.split("...")[1]}`], remote).split("\n").filter(Boolean);
        return answer({ total: emails.length / 2, emails });
      }
      if (target.includes("/contents/")) {
        const [, file, sha] = target.match(/contents\/(.+)\?ref=(.+)/) ?? [];
        try { return { ok: true, output: git(["show", `${sha}:${file}`], remote), error: "" }; } catch { return missing; }
      }
      if (args.includes("PATCH")) {
        const found = github.pulls.find((entry) => entry.number === Number(target.split("/").at(-1)));
        return answer(Object.assign(found ?? {}, body));
      }
      if (args.includes("POST")) {
        if (!github.mayOpen) return { ok: false, output: "", error: "gh: GitHub Actions is not permitted to create or approve pull requests. (HTTP 403)" };
        const created = { number: github.pulls.length + 1, state: "open", ...body };
        github.pulls.push(created);
        return answer(created);
      }
      if (target.includes("/pulls?")) return answer(github.pulls);
      throw new Error(`Unexpected call: gh ${args.join(" ")}`);
    },
  };
  /** Runs the workflow from a fresh checkout of main, with a pretend sync. */
  const runWorkflow = async (between = () => {}) => {
    writeFileSync(output, "");
    git(["switch", "--quiet", "main"]);
    await look(tools);
    if (!readFileSync(output, "utf8")) return false;
    write("public/data/current.json", { patch: live.patch });
    write(`public/data/${live.patch}/manifest.json`, {
      gameVersion: github.version, needsReview: [], autoUpdated: [], sources: [{ url: "https://ddragon.leagueoflegends.com/cdn/1.10.1/data/en_US/champion.json" }],
    });
    write(`docs/patch-reports/${live.patch}.md`, "# Patch 1.10 data report\n");
    write("unrelated.txt", "Left behind by a check");
    check(tools);
    between();
    publish(tools);
    rmSync(path.join(root, "unrelated.txt"));
    return true;
  };
  const head = (name: string) => git(["rev-parse", `refs/heads/${name}`], remote).trim();
  const pushAsPerson = () => {
    git(["fetch", "--quiet", "origin"]);
    git(["switch", "--quiet", "--force-create", "mine", "origin/patch/1.10"]);
    write("review/ledger.json", { reviewed: true });
    git(["commit", "--quiet", "--all", "-m", "Reviewed"]);
    git(["push", "--quiet", "origin", "HEAD:patch/1.10"]);
  };
  return { tools, git, github, logs, failing, remote, head, runWorkflow, pushAsPerson };
}

test("no new patch: nothing is asked of GitHub", async (t) => {
  const { runWorkflow, github, logs } = project(t);
  github.version = "1.9.9+branch.releases-1-9.content.release";
  assert.equal(await runWorkflow(), false);
  assert.deepEqual(github.calls, []);
  assert.match(logs.join("\n"), /No new patch/);
});

test("new patch: one pull request with only generated files, and main stays as it was", async (t) => {
  const { runWorkflow, github, git, remote, head } = project(t);
  const main = head("main");
  assert.equal(await runWorkflow(), true);
  assert.equal(github.pulls.length, 1);
  assert.deepEqual([github.pulls[0].draft, github.pulls[0].base, github.pulls[0].title], [false, "main", "Update to patch 1.10"]);
  assert.equal(head("main"), main);
  assert.deepEqual(git(["diff", "--name-only", "main", "patch/1.10"], remote).trim().split("\n"), ["docs/patch-reports/1.10.md", "public/data/1.10/manifest.json", "public/data/current.json"]);
  assert.equal(git(["log", "-1", "--format=%an|%ae|%cn|%ce|%B", "patch/1.10"], remote).trim(), `github-actions[bot]|${BOT}|github-actions[bot]|${BOT}|Update to patch 1.10`);

  // The next day the same data is there already.
  const before = head("patch/1.10");
  assert.equal(await runWorkflow(), false);
  assert.equal(head("patch/1.10"), before);
  assert.equal(github.pulls.length, 1);
});

test("a failed check gives a draft that says so, and newer data that passes makes it ready", async (t) => {
  const { runWorkflow, github, failing } = project(t);
  failing.add("npm run build");
  await runWorkflow();
  assert.equal(github.pulls[0].draft, true);
  assert.match(github.pulls[0].body ?? "", /Do not merge this yet[^\n]*Build, Static output test/);
  assert.match(github.pulls[0].body ?? "", /Static output test: \*\*not run\*\*/);
  failing.clear();
  github.version = "1.10.6+branch.releases-1-10.content.release";
  assert.equal(await runWorkflow(), true);
  assert.equal(github.pulls.length, 1);
  assert.equal(github.pulls[0].draft, false);
  assert.match(github.pulls[0].body ?? "", /all checks passed/);
});

test("commits of a person are never overwritten, also when they arrive during the run", async (t) => {
  const { runWorkflow, github, head, pushAsPerson, git } = project(t);
  await runWorkflow();
  github.version = "1.10.6+branch.releases-1-10.content.release";
  let theirs = "";
  await assert.rejects(runWorkflow(() => {
    git(["stash", "--quiet", "--include-untracked"]);
    pushAsPerson();
    theirs = head("patch/1.10");
    git(["switch", "--quiet", "main"]);
    git(["stash", "pop", "--quiet"]);
  }), /stale info|rejected/);
  assert.equal(head("patch/1.10"), theirs);

  git(["clean", "--quiet", "--force", "-d"]);
  assert.equal(await runWorkflow(), false);
  assert.equal(await runWorkflow(), false);
  assert.equal(head("patch/1.10"), theirs);
  assert.equal(github.pulls[0].body?.match(/Newer data came out/g)?.length, 1, "the note is added once");
});

test("a missing repository setting is named, and the next run still opens the pull request", async (t) => {
  const { runWorkflow, github, git } = project(t);
  github.mayOpen = false;
  await assert.rejects(runWorkflow(), /Allow GitHub Actions to create and approve pull requests/);
  git(["clean", "--quiet", "--force", "-d"]);
  github.mayOpen = true;
  assert.equal(await runWorkflow(), true);
  assert.equal(github.pulls.length, 1);
});

test("the workflow has the least rights, no expressions inside shell scripts and the same checks as the deployment", () => {
  const read = (name: string) => readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), "utf8");
  const workflow = read("patch-update.yml");
  const deploy = read("deploy-pages.yml");
  for (const [, command] of workflow.matchAll(/^\s+run: (.*)$/gm)) assert.doesNotMatch(command, /\$\{\{|^[|>]/);
  assert.match(workflow, /^permissions: \{\}$/m);
  assert.deepEqual([...workflow.matchAll(/^\s+([\w-]+): write$/gm)].map((match) => match[1]), ["contents", "pull-requests"]);
  assert.doesNotMatch(workflow, /secrets\./);
  for (const [, action] of workflow.matchAll(/uses: (\S+)/g)) assert.ok(deploy.includes(`uses: ${action}`), action);
  assert.deepEqual([...deploy.matchAll(/^\s+run: (.*)$/gm)].map((match) => match[1]).filter((command) => command !== "npm ci" && !command.startsWith("cp forward/")), CHECKS.map(({ command }) => command));
});
