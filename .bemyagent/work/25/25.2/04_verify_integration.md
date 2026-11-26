# 25.2 — Integration VERIFY

**Verifier:** independent integration verifier (model: Opus). Did not write or verify either leaf. Judged only from the artifacts: `git diff main...bma/25.2`, the two leaves' `02_tasks.md` files, and the merged worktree `bemyagent-task-25.2` (branch `bma/25.2`, HEAD `954924d`, working tree clean: `git diff --quiet HEAD` → clean).
Line numbers refer to the merged files on `bma/25.2`.

Base: `git merge-base main bma/25.2.1` = `git merge-base main bma/25.2.2` = `main` = `8948a91`. So `main...bma/25.2` and `main..bma/25.2` are the same diff.

## 1. Leaf criteria on `bma/25.2`

### 25.2.1 (autoPush)
| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | `"autoPush": false` right after `autoCommit` in the template; `autoPush` in the Step 4 line | PASS | `BEMYAGENT.md:155` `"autoCommit": false,` → `:156` `"autoPush": false,`. `BEMYAGENT.md:295` `… · \`autoCommit\` (commit on PASS) · \`autoPush\` (anything others can see: push of branches and tags, pull requests) · …` |
| 2 | §4 *Git*: push of branches, tags and PRs; `true` → do it, `false` → propose, never do it | PASS (note) | `BEMYAGENT.md:114` and `00-ai-rules.md:81`: "Only after that PASS and its commit: `autoPush=true` → push the task's branch (and its tags, or open a pull request, where the project uses them); `false` → propose it instead. Never push work without a PASS." Note: this is now two sentences, not one. That comes from the PM-approved fix `c5f26d9` (log entry [4]/[5]). |
| 3 | `00-ai-rules.md` is an exact substring of `BEMYAGENT.md` | PASS | See check 2: `cmp` identical. |
| 4 | No other line changes; title unchanged | PASS | `git diff --numstat main bma/25.2.1` → `00-ai-rules.md 1/1`, `BEMYAGENT.md 3/2` (lines 114, 156 added, 295). The merged diff contains exactly these lines (check 5). Title line 1 of `00-ai-rules.md` on `main` and on `bma/25.2`: `# AI Rules & TTEV Workflow — BEMYAGENT 3.5.0`. |

### 25.2.2 (a question parks its unit), with Amendment 1 in place of criterion 4
| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Status `blocked — awaiting user: <question>; holds <units>`; three levels; continue with independent units; do not touch the blocked unit; ask all questions together at the end | PASS | `BEMYAGENT.md:97` = `00-ai-rules.md:64`: "`false`: park the smallest unit that needs the answer (checklist item, task or milestone) as `blocked — awaiting user: <question>; holds <units>`, leave that unit untouched, continue with any unit that does not depend on it, and when none is left ask all open questions together". All five elements are present. |
| 2 | `interactiveMode=true` still asks at once | PASS | Same line: "2+ items unknown → `interactiveMode=true`: STOP and ask the user". |
| 3 | Substring identity | PASS | See check 2. |
| 4 (Amendment 1) | Only the THINK line, the TASK line's states (+`blocked`) and the THINK template note change, in every file that holds them; title unchanged | PASS | TASK line: `BEMYAGENT.md:98` = `00-ai-rules.md:65` "strict checklist (todo / done / verified / blocked)". Template note: `BEMYAGENT.md:258` "> 2+ unchecked → `interactiveMode=true`: STOP and ask the user; `false`: park the unit (see THINK rule). …" and `.bemyagent/work/_template_think.md:5` "… If 2+ items are unchecked: `interactiveMode=true` → STOP and ask the user; `false` → park the unit (see THINK rule)." `git diff --numstat main bma/25.2.2` → `00-ai-rules.md 2/2`, `_template_think.md 1/1`, `BEMYAGENT.md 3/3`: those lines only. Title unchanged (above). |

## 2. Rules block identity (merged worktree)
```
start=$(grep -n '^# AI Rules & TTEV Workflow' BEMYAGENT.md | cut -d: -f1)   # → 34
n=$(wc -l < .bemyagent/docs/00-ai-rules.md)                                 # → 108
sed -n "${start},$((start+n-1))p" BEMYAGENT.md > rules.txt
cmp rules.txt .bemyagent/docs/00-ai-rules.md && echo CMP_IDENTICAL           # → CMP_IDENTICAL
```
The extracted range is `BEMYAGENT.md:34–141`. Line 142 is the closing fence. **PASS.**

## 3. §4 read as a whole: do the two changes interact badly?
§4 (`BEMYAGENT.md:83–114`) was read whole. The relevant pieces are: THINK park (97), TASK states (98), the Symbiotic Validation verdicts (103–106: PASS proceeds, PASS_WITH_CAVEATS awaits a decision, FAIL self-corrects), Pacing (111) and Git (114).

**Scenario:** unattended run (`interactiveMode=false`), `autoCommit=true`, `autoPush=true`. Unit A is parked as `blocked`, then task B gets a PASS.
- **What gets committed and pushed.** B's PASS triggers `feat: [B] …` (line 114) and then a push of B's branch, but only "after that PASS and its commit". Under the park rule, A stays "untouched" (line 97). So A has no deliverable edits. If A is a task, Saturation stopped it, so A has no `02_tasks.md` (line 98). A's only traces are its `01_think.md` with the open questions and the `blocked — awaiting user: …` status line in `06-implementation-plan.md` or in a `02_tasks.md`. Those traces can ride along in B's commit and push. They are status and questions, not work.
- **Can unverified work reach a push?** Not through a path the rules allow. A push needs a PASS and its commit. A commit needs a PASS. PASS_WITH_CAVEATS and FAIL stop both. If `autoCommit=false` and `autoPush=true`, there is no commit, so there is no push. The parked unit has no edits by rule. The two changes do not contradict each other. **No bad interaction.**
- **Residual gaps.** These are not caused by the merge. Neither leaf closes them, and `autoPush` makes them more visible.
  - **C1:** §4 never says that a task holding a `blocked` checklist item cannot be PASS. Take an item-level park inside task B whose item maps to no CDM criterion. B could then reach PASS and be pushed as `feat: [B]` while incomplete. What gets pushed was verified, but it is published as done.
  - **C2:** §4 does not scope what a task's commit includes. In a single shared working tree, a broad `git add` would sweep in the parked unit's status and question text, or the partial edits of a unit parked during EXECUTE. Asking during EXECUTE is not covered by 25.2.2 (log [10]). With `autoPush=true`, the swept-in material becomes public. "Never push work without a PASS" forbids this in principle, but the rules give the agent no way to detect it.
  - **C3:** Pacing (line 111) still reads "`false` = SEAMLESS — … stop only on caveats/fail". It does not mention the final batch of questions that the park rule now requires. The 25.2.2 verifier already logged this for 25.3.

## 4. Settings template is valid JSON
`sed -n '150,160p' BEMYAGENT.md > settings.json; python3 -I -c "import json,sys; d=json.load(open(sys.argv[1])); print('VALID', list(d))" settings.json` → `VALID ['language', 'interactiveMode', 'strictVerification', 'autoModelSwitching', 'autoCommit', 'autoPush', 'obstacleThreshold', 'contextSlicingThreshold', 'conversationLog']`. **PASS.**
Caveat **C4:** this repo's own `.bemyagent/settings.json` (on `bma/25.2`) has no `autoPush` key. Line 114 defines only `true` and `false`. A missing key presumably means "not true", so the agent proposes the push. That is safe, but the text does not say so. The upgrade path's additive settings merge (Step 1 PLAN, section 2) would add the key to existing projects, but this repo's own file was not updated.

## 5. Auto-merge damage (duplicated, dropped or garbled lines)
- `git diff bma/25.2.1 bma/25.2` (± lines) is byte-identical (`cmp`) to `git diff main bma/25.2.2` → SAME. So the merge applied 25.2.2's change exactly.
- `git diff bma/25.2.2 bma/25.2` (± lines) is byte-identical to `git diff main bma/25.2.1` → SAME. So the merge applied 25.2.1's change exactly.
- The sorted ± lines of `main..bma/25.2` equal the sorted union of the two leaves' ± lines: 19 = 19, `cmp` identical.
- `BEMYAGENT.md` is 372 lines on `main` and 373 on `bma/25.2`: +1, the `autoPush` line. The set of duplicated lines (`sort | uniq -d`) is unchanged from `main` → no new duplicates.
- Numstat adds up: `00-ai-rules.md` 1+2=3 / 1+2=3; `_template_think.md` 0+1 / 0+1; `BEMYAGENT.md` 3+3=6 / 2+3=5. These match the merged `3/3`, `1/1`, `6/5`.
**PASS:** nothing was duplicated, dropped or garbled.

## Verdict: PASS_WITH_CAVEATS
Every leaf criterion holds on `bma/25.2`. The rules block is `cmp`-identical. The JSON is valid. The merge is exact. The two changes do not interact badly: no path in §4 publishes work without a PASS.

**Must-fix: none (0).**

Caveats (non-blocking, for 25.3 or the spec's open questions):
- C1: one clause, "a task with any `blocked` item is not PASS". This stops an incomplete task from being committed and pushed as `feat:`.
- C2: scope the commit to the task's own files, or say that a parked unit's status lines may ride along and its edits may not.
- C3: Pacing line 111 should mention the end-of-run batch of questions.
- C4: say what a missing `autoPush` means (= `false`). Optionally add the key to this repo's own `.bemyagent/settings.json` when the milestone lands.
