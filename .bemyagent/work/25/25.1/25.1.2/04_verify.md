# 04 — Verify 25.1.2

**Independent verifier (model: Opus).** I did not write this change. I judged it from the artifacts only: the diff `main..bma/25.1.2` (commit 0b3d45e) in worktree `../bemyagent-task-25.1.2`, that worktree's `BEMYAGENT.md`, and `02_tasks.md` / `01_think.md` of this task. Criterion 5 is the PM's and is not judged here.

## Criteria

### 1. Diff touches `BEMYAGENT.md` only, in Step 0 › UPGRADE, at most 3 added lines — **PASS**
```
$ git -C bemyagent-task-25.1.2 diff --stat main bma/25.1.2
 BEMYAGENT.md | 1 +
 1 file changed, 1 insertion(+)
$ git -C bemyagent-task-25.1.2 diff --numstat main bma/25.1.2
1	0	BEMYAGENT.md
$ git -C bemyagent-task-25.1.2 merge-base main bma/25.1.2   → 4d56cc8f… = rev-parse main
```
The diff's hunk is `@@ -10,6 +10,7 @@ … ### Step 0: Discovery & Assessment`, and the one added line is line 13, the first sub-bullet of `1. **UPGRADE**` (line 12). One file, one line, 0 deletions. The branch forks from the current `main`, so the diff contains only this commit.

### 2. Placement before any writing step; never overwritten; shows its first line; STOPs — **PASS**
`grep -n` on the worktree's `BEMYAGENT.md`:
- L12 `1. **UPGRADE** — …`
- **L13** `- **PENDING** (before VERSION, before anything is written): \`.bemyagent/upgrade-plan.md\` exists → an upgrade is incomplete and its plan is NEVER overwritten: say which one (its first line, \`Upgrade: … → …\`) and **STOP**. The user chooses: resume it or discard it.`
- L14 `- **VERSION** (first, before anything is read or written): …`
- L20 `- **PLAN**: Write \`.bemyagent/upgrade-plan.md\`: first line \`Upgrade: <project's version> → <this file's version>\` …`
- L21 APPLY, L23 CLEANUP.

L13 comes before VERSION (L14, including its STOP-free `newer, or unknown → go on` path at L17) and before PLAN (L20), the only step that writes `upgrade-plan.md`. It says "NEVER overwritten", names the first line in the same format PLAN writes (L20), and says **STOP**. All four parts of the criterion are there.
Caveat (see must-fix 1): VERSION's parenthetical on L14 still says "(first, before anything is read or written)". PENDING now comes before it and reads a file (the plan's first line). The two headers contradict each other on which step is first.

### 3. No contradiction with VERSION's same-number branch nor with §2 step 0 — **PASS (with the L14 caveat above)**
Side by side:
- L13 (new): "`.bemyagent/upgrade-plan.md` exists → … NEVER overwritten: say which one (its first line …) and **STOP**. The user chooses: resume it or discard it."
- L16 (VERSION, same number): "Equal, and no `upgrade-plan.md` pending → say `already on x.y.z — nothing to upgrade` and **STOP** … Otherwise say what differs and go on."
- L53 (§2 step 0 in the Step 2 rules, identical to line 19 of the project's `00-ai-rules.md`): "if `.bemyagent/upgrade-plan.md` exists, an upgrade is incomplete — present it for user approval before any other work."

L13 vs L16: if L13 fires, the agent stops before L16 runs. L16's "no plan pending" condition can then be false only on a path the user chose, "resume". It is not dead text and it does not conflict with L13: a resumed plan at the same number goes on, and it does not end as "nothing to upgrade". L13 vs L53: both say an incomplete upgrade comes first and both hand the decision to the user. §2 presents the plan for approval, and Step 0 names it and offers resume or discard. The actions differ but stay compatible, with the same outcome: no other work until the user decides. The only real textual conflict is VERSION's "first" on L14, covered under criterion 2.

### 4. Counter-case: pending plan **and** a file older than the project — which STOP first, unambiguous? — **PASS_WITH_CAVEATS**
**Which fires first:** PENDING. It comes first by position (L13 before L14), and its own header says "before VERSION". L14's "(first, …)" pulls the other way. A careful agent resolves this by position and by the more specific "before VERSION", but the text is not literally unambiguous until L14 loses "first" (must-fix 1).

**Is that the right order?** Two sub-cases:
- (a) **The downgrade file wrote the pending plan.** The user already answered the downgrade question at L15, so the plan's first line reads e.g. `Upgrade: 3.6.0 → 3.5.0`. PENDING first is correct: the user sees that this downgrade is pending and is not asked the downgrade question a second time.
- (b) **The plan was written by a newer file and partly applied.** Example: plan `Upgrade: 3.4.0 → 3.6.0`, APPLY already overwrote `00-ai-rules.md` to 3.6.0, and CLEANUP never ran. An older 3.5.0 file is now handed in. PENDING first is still the better report: "an upgrade to 3.6.0 is incomplete" is the fact the user needs, and a downgrade note alone would hide it.

**Remaining gap in either case: what "resume" means.** L13 ends with "The user chooses: resume it or discard it." It does not say which file supplies the protocol content when resuming, and it does not say whether VERSION runs after the choice. In (b), "resume" with the 3.5.0 file in hand can mean executing the plan's "overwrite `00-ai-rules.md`" items from this file's Step 2. That is a silent downgrade, 3.6.0 → 3.5.0, and VERSION's downgrade STOP (L15) never runs because PENDING sent the agent straight back into the plan. The order is right, but the exit from the PENDING STOP is under-specified (caveat C1).

### My own counter-cases
- **C2: a plan written before 3.5.0.** The `Upgrade: … → …` first line was introduced in commit ebbe13e ([24.1]), which is first contained in tag 3.5.0 (`git log -S` / `git tag --contains`). A plan left pending by a 3.4.0 or earlier file has a different first line. L13 gives the format as if it were guaranteed. An agent will most likely quote whatever line is there, so this is harmless, but "its first line, which from 3.5.0 on reads `Upgrade: … → …`" would remove the doubt. Minor.
- **C3: the UPGRADE entry gate.** L12 enters UPGRADE only if `.bemyagent/` holds a `docs/` or `work/` file, or a file the protocol does not name. `upgrade-plan.md` is named by the protocol (L20). A `.bemyagent/` holding only `settings.json` + `upgrade-plan.md` (the user deleted `docs/` mid-upgrade) therefore skips UPGRADE: BROWNFIELD/GREENFIELD run and PENDING is never reached. The plan is not overwritten at that point, but a later run would write a fresh plan only after `docs/` exists again, and the first-pass gate would hit PENDING then. The case is unrealistic and the plan is not destroyed, so I list it and ask for no fix.

## Overall verdict: **PASS_WITH_CAVEATS**

### Must-fix
1. **L14, VERSION's "(first, before anything is read or written)"** now contradicts PENDING's "(before VERSION …)" on L13, and PENDING reads a file before VERSION. Change it, for example to "(next, before anything else is read or written)", or drop "first". This is a one-word edit in the same section, within criterion 1's 3-line budget.

### Caveats (user's decision)
- C1: say what "resume" means. Suggestion: resume only with the file whose version is the plan's target (the right side of its first line); otherwise discard, and then go on from VERSION. Without this, "resume" with an older file bypasses the downgrade STOP.
- C2: the first-line format is not guaranteed for plans written before 3.5.0. Minor.
- C3: an UPGRADE entry gate that misses a lone `upgrade-plan.md`. Noted, no fix asked.

## Re-verify — 2026-11-26 (commit 46f0d14, after one self-correction)
Same verifier (Opus), still not the author. Scope: points (a)–(c) only.

Evidence: `git diff 0b3d45e 46f0d14` changes 2 lines (L13, L14). `git show 46f0d14:BEMYAGENT.md | grep -n ""` lines 12–24 read:
- **L13** `… and **STOP**. The user chooses: **resume** = carry on with the pending plan as it stands, this file is not used; **discard** = the user deletes the plan, then Step 0 starts again from VERSION with this file.`
- **L14** `- **VERSION** (after PENDING, before anything is read or written): …`
- L15 `**this file is older** → a downgrade: … **STOP**, writing nothing.` (unchanged)
- L16 `Equal, and no \`upgrade-plan.md\` pending → …` (unchanged)

### (a) Must-fix 1 (VERSION's "first") — **RESOLVED**
"first" is gone. L14 now says "after PENDING", which matches L13's "before VERSION", so the two headers agree on the order. A wording nit remains: "before anything is read" is literally false once PENDING has read the plan's first line. With "after PENDING" in the same parenthesis, the natural reading is "anything else", and no agent can mistake the order. Optional polish: "before anything else is read or written". Not a must-fix.

### (b) resume / discard defined; does every path reach the downgrade STOP? — **PASS, one caveat**
Both choices are now defined on L13. The paths:
- **No plan** → VERSION (L14) → the downgrade STOP on L15 fires when this file is older. Unchanged.
- **discard** → the user deletes the plan → "Step 0 starts again from VERSION with this file" → L15 is evaluated, so an older file still STOPs. Correct.
- **resume** → "this file is not used". The silent downgrade I raised as C1 needed this file's Step 2 content to be applied; that use is now forbidden, so the bypass is closed. Resume skips VERSION, but that is correct: if the pending plan is itself a downgrade, the user already answered L15 when it was written.
- Caveat C1′: the resume branch says not to use this file, but it does not say what to use instead. A plan's "Protocol Files" items (L20) need the content of the file that wrote the plan, the one whose version is on the right of its first line. An agent that holds only this file has no source named for that content. The likeliest wrong outcome is that it asks the user, not a downgrade. Suggested wording: "resume = carry on with the pending plan, using the file that wrote it (the version on the right of its first line); this file is not used".
- Note: L16's "and no `upgrade-plan.md` pending" can no longer be false when VERSION runs. Every way into VERSION now has no plan: discard deletes it, and resume never reaches VERSION. The condition is redundant, not contradictory. It can be dropped in a later edit.

### (c) Criterion 1 still met — **PASS**
```
$ git diff --stat main 46f0d14
 BEMYAGENT.md | 3 ++-
 1 file changed, 2 insertions(+), 1 deletion(-)
$ git diff --numstat main 46f0d14
2	1	BEMYAGENT.md
```
Only `BEMYAGENT.md` changed: 2 lines added (the new L13 and the rewritten L14), at most the 3 allowed. Both lines sit inside Step 0 › UPGRADE.

### Overall verdict (supersedes the one above): **PASS_WITH_CAVEATS**
Must-fix: **none**.
Open caveats (user's decision): C1′, the source for resume is unnamed; the L14 nit "anything else"; the redundant L16 condition; C2 and C3 from the first pass.

## Re-verify 2 — 2026-11-26 (commit 3151f43)
Same verifier (Opus), still not the author. Commands were run in the worktree `../bemyagent-task-25.1.2`.

`git diff 46f0d14 3151f43` changes one line, L13. Its resume clause now reads:
- **L13** `**resume** = carry on with the pending plan as it stands, using the release on the right of its first line (\`Upgrade: … → <that one>\`), not this file; **discard** = the user deletes the plan, then Step 0 starts again from VERSION with this file.`

### (a) Caveat C1′ (which file resume uses) — **CLOSED**
Resume now names its source: the release on the right of the plan's first line. It also keeps "not this file", so the downgrade bypass stays closed. I found no reading under which an agent would take Protocol Files content from the file in hand. If it does not have that release, it has to ask for it.
Two leftover nits, neither a must-fix:
- When the right-hand release equals this file's version, "not this file" reads oddly, even though the content is the same.
- A plan written before 3.5.0 has no `Upgrade: … → …` line, so it has no right-hand release. This is the earlier caveat C2, and it now reaches resume as well.

### (b) New contradictions with VERSION, PLAN, §2 step 0 — **none**
- PLAN (L20) writes the first line as `Upgrade: <project's version> → <this file's version>`. The right-hand side is therefore the version of the file that wrote the plan, which is exactly the release resume points to. The two agree.
- VERSION (L14–L17): resume does not pass through VERSION, and discard re-enters it at L14. The 3151f43 diff leaves both untouched. L16's "no `upgrade-plan.md` pending" remains redundant, not contradictory (noted in Re-verify).
- §2 step 0 (L53): "present it for user approval before any other work". Resume carries on with that same plan, so the user still approves it. They are compatible.

### (c) Criterion 1 — **PASS**
`main` has moved since the branch was cut. `git merge-base main 3151f43` → `4d56cc8`, and `main` is now `dbe882a` (`docs: [25] an unattended run — …`). Because of this, the two-dot `git diff --stat main 3151f43` lists 12 files: these are `main`'s new docs shown as deletions, not changes made on the branch. The branch's own changes:
```
$ git diff --stat main...3151f43
 BEMYAGENT.md | 3 ++-
 1 file changed, 2 insertions(+), 1 deletion(-)
$ git diff --name-only 4d56cc8 3151f43
BEMYAGENT.md
```
`dbe882a` does not touch `BEMYAGENT.md` (`git diff --name-only 4d56cc8 dbe882a | grep -c BEMYAGENT.md` → `0`), and `git merge-tree --write-tree main 3151f43` reports a clean merge. The branch changes `BEMYAGENT.md` only, with 2 lines added, at most the 3 allowed.

### Overall verdict (supersedes both above): **PASS**
Must-fix: **none**. Cosmetic nits, optional: L14 "anything else is read"; L16's redundant condition; "not this file" when both versions match; C2 (plans written before 3.5.0 have no first line); C3 (the entry gate). Note for the merge: compare against `main...bma/25.1.2`, not `main..`.
