# VERIFY — 25.3.1 (the text for an unattended run)
**Verifier:** independent agent (model: Opus), not the executor; it did not write the change. Before scoring it read, each one whole: `.bemyagent/docs/00-ai-rules.md` as it stands on `bma/25.3.1` (110 lines), the same file on `bma/25.3` (108 lines), `docs/specs/autonomous-pm.md`, this task's `01_think.md` and `02_tasks.md`; then the diff `bma/25.3...bma/25.3.1` (commits `1ccf2a5`, `3fdbbb9`: `00-ai-rules.md` +6/−4, `BEMYAGENT.md` +17/−9). Line numbers below are of the files on `bma/25.3.1`; `R:` = `.bemyagent/docs/00-ai-rules.md`, `B:` = `BEMYAGENT.md`.

## Criteria (`02_tasks.md` ✅ Validation)
| # | Verdict | Evidence |
|---|---|---|
| 1 | PASS | R:78 Pacing: *"A question only the user can answer, at any phase, parks the smallest unit that needs it … as `blocked — awaiting user: <question>; holds <units>` … continue with any **free** unit"*. `grep -n 'stop only on' R B` → no output: the old clause is **removed** (absence is the thing claimed here). R:64 THINK: *"`false`: park the unit (see Pacing)"* — no copy of the rule. R:65 TASK: *"If the Saturation Check stopped or parked this task"*. |
| 2 | PASS | R:81: *"…before its commit, which holds only that task's files — a parked unit's lines never ride in another task's commit. A task holding a `blocked` item is not PASS."* |
| 3 | PASS | R:109 names all five: brief opens with *"read this file whole, then the Routing Table rows for the unit"*; *"The executor never verifies its own unit"*; *"its question returns to the PM, which parks it (§4 Pacing)"*; *"integration branch, then a VERIFY by an agent that did neither branch"*; *"merging into `main` follows `autoCommit`, pushing follows `autoPush`"*. |
| 4 | PASS | R:110: reads *"`06`, the `blocked` reasons, the open questions in `01_think.md` — never the conversation"*; answers *"continue with <free unit>* or *stop*"; *"never *done*"*. |
| 5 | PASS | B:375 item 6: *"optional; only if `interactiveMode` is `false`"*, *"switch it on only on their yes, in their **personal** settings"*; B:379 the JSON. `jq . hook.json` → parses (`JQ_OK`); `.hooks.Stop[0].hooks[0]` → `type=agent`, `timeout=120`. B:314 extends the ask-permission exception to item 6; B:20 PLAN offers it on upgrade too. |
| 6 | PASS | Rules block extracted from `B` (from line 35, 110 lines) → `cmp block R` → identical; the line after it is the closing fence. `git diff --numstat` on R → **6 added, 4 removed** (net +2; 108 → 110 lines) ≤ 15. Title line R:1 on both branches: `# AI Rules & TTEV Workflow — BEMYAGENT 3.5.0` — unchanged. |

## Counter-cases (the rules read whole, as on a real unattended run)
- **(a) Question halfway through EXECUTE — not clear.** Pacing parks the unit and says *"leave that unit untouched"*; it does not say what happens to edits already made. A fresh agent can read "untouched" as *revert* (work lost) or *leave dirty* (then mixed into the next task's working tree). R:81 then pulls two ways: *"If the previous task is still uncommitted when starting EXECUTE, propose committing it first"* — with `false` that is a question to the user at the next task boundary — while the same line forbids committing it (a task holding a `blocked` item is not PASS) and forbids its lines riding in another commit. In the §8 shape (one worktree per task) the half-done work simply stays on its branch, but nothing in the single-session text says so, and §4 *EXECUTE* does not ask for the park point to be the last `03_execute.log` entry (which is what Quick Resume reads, R:21).
- **(b) Every unit blocked from the start — works.** Each THINK parks its unit (R:64 → R:78); with no free unit left the agent *"stop[s] … all open questions together"*; the judge's prompt finds no free unit and answers `{"ok": true}`. No early stop at the first question.
- **(c) Judge says "continue with X", X is blocked — partly.** The agent can check X against the definition of *free* in R:78 and see it is not free; the judge is told *"never finish a `blocked` unit"* (R:110). But nothing tells the agent what to do with a wrong *continue*: if X's park is not yet written in the files, the fix is to write it (the judge reads only files); if it is written, the agent can only stop again, and the protocol has no cap of its own (spec risk 2) — it relies on the harness's (Claude Code: 8 consecutive blocks). Not a guess, but not stated.
- **(d) `interactiveMode=true` with the PM shape — mild ambiguity, no hard conflict.** The judge's prompt answers `ok` when `true`, and Step 4 offers it only with `false`, so the hook never fights the human gates. But R:109 says only *"(unattended run)"*, a term the rules never tie to `interactiveMode=false`; with `true`, R:109's *"the PM … parks it (§4 Pacing)"* points at the `false` branch, while R:78 `true` requires a STOP after every THINK and VERIFY — which a subagent cannot do and the PM text does not say it relays.
- **(e) Duplicates / contradictions.**
  - **Contradiction — caveats/FAIL vs the judge.** R:78 still ends the whole run *"on caveats/fail"* (and R:72 PASS_WITH_CAVEATS → *"await decision"*). The judge (R:110, B:379) answers *continue* whenever a free unit exists, and a task awaiting a caveat decision is typically `in-progress`, i.e. free by its own definition. So the judge overrides the rule's stop, and may send the agent back into the very task whose decision belongs to the user. The spec's own resolution (risk 1: *"escalate = `blocked`, which lets it stop"*) is not in the text.
  - Not a duplicate: THINK now points at Pacing instead of repeating it (good). `TASK` still writes `blocked — [reason]` while Pacing writes `blocked — awaiting user: <question>; holds <units>` — compatible (the second is a form of the first).
  - Specific-over-general, acceptable: R:107 *"Each agent runs the standard TTEV workflow autonomously"* (which includes its own VERIFY) vs R:109 *"The executor never verifies its own unit"*.
  - Pre-existing, made more visible: R:21 Quick Resume *"confirm status with the user and proceed"* is a question at every compaction of an unattended run.
  - Step 0/Step 4: consistent. The PLAN line (B:20) files the stop-judge offer under section *7. Conversation log* — wrong heading, harmless.
  - Drift outside the rules block: the repo's own `.bemyagent/work/_template_think.md` line 5 still says *"park the unit (see THINK rule)"*, while `BEMYAGENT.md`'s template (B:261) now says *"(see Pacing)"*. It still resolves (THINK points to Pacing), one hop longer.

## The judge's "free" on a real `06-implementation-plan.md`
Checked against this repo's `docs/06-implementation-plan.md` (333 lines, task tables `| Task | Description | Status |`, milestone `**Status**:` lines).
- Works: it reads `02`/`01` only *"for every task in progress or blocked"* — so the many `done` tasks whose `02_tasks.md` still hold unticked `- [ ]` boxes (e.g. `work/18/18.1/`, `work/25/25.1/25.1.1/`) are not read and cannot be named free. Status cells that start `**done …**` or `verified — PASS_WITH_CAVEATS` are not `todo`/`in-progress`, so not free — correct.
- **Fails on the PM shape today:** row 25.3 reads `in-progress — 25.3.1 executor dispatched`. By the prompt it is free, so a Stop while the PM waits for a running subagent gets *continue with 25.3* — a re-dispatch or a stop/continue loop until the harness cap, each round a judge run of up to 120 s. The spec asked the judge *"is any unit free that the PM has not dispatched?"* (spec, "Effect on the Stop hook"); neither R:110 nor the prompt excludes dispatched units, and the files have no marker for one.
- Ancestors: the prompt says a unit is held if a `holds` names *"it or the milestone it belongs to"*; R:78 says only *"named by no `holds`"*. Neither covers a checklist item inside a held **task**. The two definitions should be the same, and say "it or any unit containing it".
- Checklist items carry `- [ ]`/`- [x]`, not the words `todo`/`in-progress`; the mapping is left to the judge. Minor.
- The judge does not check what the spec's design asked of it (is each `blocked` question answerable only by the user; is each `done` backed by another agent's `04_verify.md`). It checks free units only — acceptable for a first release, but the spec's open question on the judge's own errors stays open.

## Overall verdict: PASS_WITH_CAVEATS
All six criteria PASS on evidence. The counter-cases show three defects in the behaviour the text is meant to produce on a real unattended run.

### Must-fix
1. **Caveats/FAIL contradict the judge (e).** In R:78, make a caveat decision or a FAIL after its one self-correction a park like any other question (`blocked — awaiting user: <decision>`), instead of stopping the run — then the judge's *continue* and the rule agree, and the task is not free.
2. **Half-done work when EXECUTE parks (a).** One clause: the parked unit's work stays on its own branch/worktree (or is left uncommitted and named in the park), the park point is the last `03_execute.log` entry, and "propose committing it first" does not apply to a parked task.
3. **Dispatched units count as free (real `06`).** R:110 and the prompt: a unit already dispatched to a running subagent is not free; give it a marker the judge can read (e.g. `in-progress — dispatched`).

### Should-fix (not blocking)
- One definition of *free* in R:78 and the prompt: held if a `holds` names it or any unit containing it.
- Tie *unattended run* to `interactiveMode=false` in R:109, or say the PM relays the THINK/VERIFY gates when `true`.
- Say what the agent does with a wrong *continue* (write the park if missing, else stop again; the harness cap ends it).
- Sync `.bemyagent/work/_template_think.md` line 5 to *(see Pacing)*; move the stop-judge offer in B:20 out of section *7. Conversation log*.

---

## Re-verify — 2026-11-26 (after one self-correction, commit `ffd8cc0`)
Same independent verifier (Opus). Read: `git diff 3fdbbb9 ffd8cc0` whole (`R` +3/−3 lines changed in place: two Symbiotic Validation verdict lines, Pacing, §8 item 6; `B` the same plus the judge's prompt at B:379), and the changed lines against the rest of R as read whole above. `bma/25.3.1` = `ffd8cc0`. Line numbers are of the files at `ffd8cc0`.

### (1) The three must-fixes
1. **Caveats/FAIL vs judge — closed.** R:72 *"PASS_WITH_CAVEATS → present the friction points, await decision (`interactiveMode=false`: park it, see Pacing)"*; R:73 *"FAIL → one self-correction attempt, then escalate (`false`: park it)"*; R:78 *"at any phase — a caveats decision or an escalated FAIL included — parks …"* and *"stop only when none is left"*. `grep -n 'caveats/fail\|stop only on' R` → no output: the run-wide stop on caveats is **removed**. A parked task is `blocked`, so the judge can no longer name it free.
2. **Half-done work at a park — closed, with a residue.** R:78: *"log its resume point (the next intended action in its `03_execute.log`), keep its changes on its own branch or worktree, never committed as done, leave it untouched"*. Revert-vs-dirty is answered and Quick Resume (R:21) finds the point. Residue (should-fix): R:81 *"If the previous task is still uncommitted when starting EXECUTE, propose committing it first"* was not given an exception; a single-session agent that keeps the parked work uncommitted in a worktree can still read it as a question at the next boundary. And for a parked **checklist item**, "its own branch" can only mean its task's branch — readable, not stated.
3. **Dispatched units counted free — closed in text, unproven in a run.** R:78 free = *"… held by no running agent"*; R:110 *"(a unit held by a running agent is not free)"*; B:379 prompt *"no running agent holds it (the hook input's background_tasks lists the running agents)"*. The field exists: `work/25/25.1/25.1.1/04_verify.md` line 16 lists `background_tasks` among the `Stop` fields seen. Its **contents** were not seen (that run had no subagent), so whether an entry lets the judge tell *which unit* an agent holds is unverified — the text does not ask the PM to name the unit in what it dispatches. Caveat for 25.3.2, not a defect of the text.

### (2) Pacing, both Symbiotic Validation lines, the §8 judge — agreement
| | `interactiveMode=true` | `interactiveMode=false` |
|---|---|---|
| R:72 caveats | await decision | park (→ `blocked`) |
| R:73 FAIL | one self-correction, escalate | one self-correction, park |
| R:78 Pacing | STOP after THINK and VERIFY | park; continue with free units; stop only when none is left |
| R:110 / B:379 judge | prompt answers `ok` (B:379); Step 4 offers it only with `false` (B:375) | *continue with <free unit>* — a parked task is `blocked`, a dispatched one held by a running agent: neither free |

Consistent in both modes. R:75 *Autonomous rigor* (*"self-correct and re-verify"*) agrees with R:73's one self-correction then park.

### (3) New contradictions
None found. Checked the new Pacing clauses against R:65 (TASK, `blocked — [reason]`: compatible form), R:81 Git (*"never committed as done"* agrees with *"A task holding a `blocked` item is not PASS"* and *"never ride in another task's commit"*; the R:81 residue is under (1).2), R:61 Dynamic Pivot (its STOP is a rethink, not a run end), R:107–109 §8 (one worktree per task matches *"its own branch or worktree"*). The R:109 *"(unattended run)"* term is still not tied to `interactiveMode=false` — unchanged, should-fix.

### (4) Mechanical checks (run now)
- Rules block of `B` from line 35, 110 lines → `cmp` with R → **identical**; next line of `B` is the closing fence.
- `jq -e '.hooks.Stop[0].hooks[0] | .type, .timeout'` on the B:379 JSON → `"agent"`, `120` → **valid**.
- `git diff --numstat bma/25.3...bma/25.3.1 -- R` → **8 added, 6 removed** (net +2; R is 110 lines) ≤ 15. Title R:1 `BEMYAGENT 3.5.0` unchanged.

### New overall verdict: PASS_WITH_CAVEATS
The three must-fixes are closed; criteria 1–6 still PASS. Must-fix: **none**.
Caveats left (should-fix, none blocking): the R:81 *"propose committing it first"* residue for a parked task; `background_tasks` contents unseen, and no rule to name the unit in a dispatch; the first round's should-fix list (one definition of *free* covering any containing unit; *unattended run* tied to `interactiveMode=false`; what to do with a wrong *continue*; `_template_think.md` pointer; B:20 section heading).
