# 04 — VERIFY 25.2.1

**Independent verifier (model: Opus).** I did not write the change. I judged it from the artifacts only: the diff `main...bma/25.2.1` (commit `aef2128`, worktree `../bemyagent-task-25.2.1`), `01_think.md`, `02_tasks.md`, and Decision 29 in `.bemyagent/docs/05-decisions-and-issues.md` (lines 230–235). All line numbers below refer to the branch's files.

Worktree state: `git status --short` → empty; `git rev-parse HEAD` → `aef2128…`.

## Criteria

### 1. `"autoPush": false` right after `autoCommit` in the template; `autoPush` in the Step 4 explanation line: **PASS**
- `grep -n '"autoCommit"\|"autoPush"' BEMYAGENT.md` →
  - `155:  "autoCommit": false,`
  - `156:  "autoPush": false,`
  The key comes directly after `autoCommit` and has the value `false`. The JSON stays valid: the line ends in a comma and `obstacleThreshold` follows it (diff hunk `@@ -153,6 +153,7 @@`).
- `BEMYAGENT.md:295` (Step 4 item 3) now contains `` `autoCommit` (commit on PASS) · `autoPush` (anything others can see: push of branches and tags, pull requests) · `obstacleThreshold` ``. It is placed in key order, and its wording matches Decision 29 line 233 ("everything others can see (push of branches and tags, a pull request)").

### 2. §4 *Git*: one sentence covering push of branches/tags and PRs; `true` → may, `false` → propose, never do it: **PASS**
- `.bemyagent/docs/00-ai-rules.md:81` and `BEMYAGENT.md:114` end with the same appended sentence:
  > `autoPush=true` → the agent may push the task's branch and tags or open a pull request, where the project's practice calls for it; `false` → never, propose it instead.
- It covers branches, tags and pull requests. `true` → may. `false` → never, and the agent proposes instead. It is one sentence, and nothing else in §4 changed (each file's diff has a single `-`/`+` pair in §4).

### 3. `00-ai-rules.md` is still an exact substring of `BEMYAGENT.md`: **PASS**
- Block boundaries: `grep -n` shows `BEMYAGENT.md:33` is ` ````markdown`, `:34` is the rules title, `:141` is `4. After merge: …` and `:142` is the closing ` ```` `.
- I ran `sed -n '34,141p' BEMYAGENT.md > <scratch>/block.md && cmp <scratch>/block.md .bemyagent/docs/00-ai-rules.md && echo CMP_IDENTICAL` → `CMP_IDENTICAL`. Both are 108 lines (`wc -l`).

### 4. No other line changes; title number unchanged: **PASS**
- `git diff main...bma/25.2.1 --numstat` → `1 1 .bemyagent/docs/00-ai-rules.md`, `3 2 BEMYAGENT.md`. That is 7 changed lines in total (`grep -c '^[+-][^+-]'` → 7): the two §4 *Git* lines in each file, plus 1 template line and 1 Step 4 line. That is exactly the scope of criteria 1–2.
- Title: `BEMYAGENT.md:34` and `00-ai-rules.md:1` both still read `# AI Rules & TTEV Workflow — BEMYAGENT 3.5.0`, and `main:BEMYAGENT.md:34` reads the same. `git diff … | grep 3\.5\.0` → no hunk touches the version line. Here the absence is the claim being tested (no change), so an empty result is the right evidence.

## Counter-cases (strictVerification-style probe)
- **`autoCommit=false`, `autoPush=true`.** Can the agent push something it never committed? Not literally, because git pushes commits only and the agent proposes the commit instead of making it. The sentence, however, is not tied to PASS or to the commit. It follows *"If the previous task is still uncommitted … propose committing it first"*, not the *"On verdict PASS"* clause. A literal reader could therefore push "the task's branch" while it holds commits that are not this task's verified work: earlier tasks' commits, or a commit the user made by hand before VERIFY. In practice the combination is incoherent: autonomous publication with a manual commit. The text neither forbids it nor says what it means. **Caveat, not must-fix.** A possible tightening for the landing pass: "after the task's commit on PASS".
- **"where the project's practice calls for it".** This names no source. The text does not say where the practice is written (`05` decisions, a CONTRIBUTING file, a user instruction). It also does not say what an agent does when none is written: push always, or never. With `autoPush=true` and no recorded practice, two agents can reasonably diverge. Decision 29 deliberately leaves release policy to the project (it cites Decision 23 for this repo), so leaving it open is defensible. A pointer would close the gap, for example "(recorded in `05-decisions-and-issues.md`)". **Caveat, not must-fix.**
- **Existing projects without the key.** `BEMYAGENT.md:18` (UPGRADE → ASSESS) already detects new `settings.json` keys, so old projects get `autoPush` on upgrade. The repo's own `.bemyagent/settings.json` (line 6 `autoCommit`) has no `autoPush` yet. That is consistent with Decision 29 ("lands with Milestone 25's text") and with criterion 4, so it is not a defect of this leaf.
- **`autoCommit` scope from Decision 29** (merge and local tag are local, so they belong to `autoCommit`) is not reflected in §4 *Git*. That is out of this leaf's scope and noted for the milestone's landing.

## Verdict: **PASS_WITH_CAVEATS**
All four criteria pass with command evidence. Must-fix: **none**. Caveats to weigh at landing (25.3 or the merge): (a) tie `autoPush` to "after the task's commit on PASS"; (b) say where "the project's practice" is recorded, and what the agent does when nothing is recorded.

## Re-verify — 2026-11-26 (after self-correction `5c39259`)
Same independent verifier (model: Opus). Branch head: `git rev-parse HEAD` → `5c39259…`; `git status --short` → empty. The fix diff (`git diff aef2128 5c39259`) changes one line in each file, at `00-ai-rules.md:81` and `BEMYAGENT.md:114`. The new tail of §4 *Git* reads:
> … propose committing it first. Only after that PASS and its commit: `autoPush=true` → push the task's branch (and its tags, or open a pull request, where the project uses them); `false` → propose it instead. Never push work without a PASS.

### (a) Is the earlier caveat closed? **Yes**
- **Gating:** "Only after that PASS and its commit" ties the push to the task's verdict and its commit. "Never push work without a PASS" closes the counter-case of pushing unverified commits that sit on the branch. With `autoCommit=false` + `autoPush=true`, the push now waits for the commit the user makes on the proposal. That combination is now coherent.
- **"the project's practice" is gone:** `grep -n "project's practice" BEMYAGENT.md .bemyagent/docs/00-ai-rules.md` → exit 1, no match. The replacement, "where the project uses them", scopes only tags and PRs, and whether a project uses them is something the agent can observe. This is acceptable.
- **Default:** `BEMYAGENT.md:156` → `"autoPush": false,`. The `false` branch reads "propose it instead", and "instead" means the agent does not push. Together with "Never push work without a PASS", that meets criterion 2's "propose it, never do it". The word "never" no longer sits on the `false` branch itself, but the meaning is unambiguous.

### (b) New contradictions? **None found**
- **With §4 *Git*:** "that PASS" refers back to "On verdict PASS" across the intervening "previous task uncommitted" sentence. It reads correctly. `true → push` is now imperative ("push", where the first version said "may push"). That mirrors `autoCommit=true → commit`, so the pattern is consistent. It does not conflict with Decision 29, whose key governs whether the agent publishes at all.
- **With the settings explanation:** `BEMYAGENT.md:295` → `` `autoPush` (anything others can see: push of branches and tags, pull requests) ``. It covers the same three things, with no conflict.
- **Non-blocking observations for landing:** (1) "Never push work without a PASS" also stops an agent with `autoPush=true` from pushing non-TTEV commits, such as `docs:` commits made outside a task (this repo has them, e.g. `878b98c`). This errs on the safe side, because the agent then proposes. (2) Pushing `main` after the PM merges verified branches (Decision 29) is not "the task's branch". The text neither covers nor forbids it. That belongs to Milestone 25's PM text, not to this leaf.

### (c) Still identical? **Yes**
- `sed -n '34,141p' BEMYAGENT.md > <scratch>/block2.md && cmp <scratch>/block2.md .bemyagent/docs/00-ai-rules.md && echo CMP_IDENTICAL` → `CMP_IDENTICAL`. Line 34 is the title `… BEMYAGENT 3.5.0`, unchanged, and line 141 is `4. After merge: …`.
- Scope: `git diff main...bma/25.2.1 --numstat` → `1 1 00-ai-rules.md`, `3 2 BEMYAGENT.md`, the same footprint as before. Criteria 1–4 still hold.

### Re-verify verdict: **PASS**
Must-fix: **none**. Two non-blocking notes for the landing pass are in (b): non-TTEV commits, and pushing `main` after a PM merge.
