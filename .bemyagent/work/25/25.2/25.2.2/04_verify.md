# 04_verify — 25.2.2
Independent verifier (model: Opus). I did not write the change. I judged it only from the artifacts: commit `1e903ba` on `bma/25.2.2` (`git diff main...bma/25.2.2`), `02_tasks.md`, `01_think.md`, and spec `docs/specs/autonomous-pm.md` §(3) and §(4). Every command below ran during this VERIFY, in the task worktree `../bemyagent-task-25.2.2`.

## Criteria

**1. The clause names all five elements: PASS.** The added line is `BEMYAGENT.md:97` (identical at `.bemyagent/docs/00-ai-rules.md:64`):
> `false`: park the smallest unit that needs the answer (checklist item, task or milestone) as `blocked — awaiting user: <question>; holds <units>`, leave that unit untouched, continue with any unit that does not depend on it, and when none is left ask all open questions together

| Element | Quoted words |
|---|---|
| status | `blocked — awaiting user: <question>; holds <units>` |
| three levels | `(checklist item, task or milestone)` |
| continue with independent units | `continue with any unit that does not depend on it` |
| blocked unit not touched | `leave that unit untouched` |
| ask together at the end | `when none is left ask all open questions together` |

**2. `interactiveMode=true` still asks at once: PASS.** The same line reads `2+ items unknown → \`interactiveMode=true\`: STOP and ask the user;`.

**3. The rules file is still an exact substring of `BEMYAGENT.md`: PASS.**
- `sed -n '34,141p' BEMYAGENT.md > block.md && cmp block.md .bemyagent/docs/00-ai-rules.md` printed `CMP_IDENTICAL`. Lines 34–141 are the body of the fenced block: the fence opens at line 33 and closes at line 142. `wc -l` on the rules file gives 108 lines.
- A Python check, `open('.bemyagent/docs/00-ai-rules.md').read() in open('BEMYAGENT.md').read()`, printed `substring: True`.

**4. At most 2 added lines per file, no other lines changed, title number unchanged: PASS.**
- `git diff --numstat main...bma/25.2.2` printed `1 1 .bemyagent/docs/00-ai-rules.md` and `1 1 BEMYAGENT.md`. The only hunk in each file is the THINK line.
- `head -1` of the rules file gives `# AI Rules & TTEV Workflow — BEMYAGENT 3.5.0` on both the branch and `main` (`git show main:…`).

## §4 read whole after the change: consistency

**TASK line vs THINK line.** `BEMYAGENT.md:98` and `00-ai-rules.md:65` say: "If the Saturation Check stopped this task, do NOT write `02_tasks.md` … mark the task `blocked — [reason]`".
- **Status format: compatible.** `blocked — awaiting user: <question>; holds <units>` is one form of `blocked — [reason]`: the word `blocked`, then a reason.
- **Plan template: compatible.** The Step 0 plan template in `BEMYAGENT.md:277–278` lists `todo | in-progress | done | blocked — [reason] | dropped` and adds "Every Status cell starts with exactly one of those words … `blocked` is followed by the reason". The new status starts with `blocked`, so Quick Resume can still read it. The spec template at `BEMYAGENT.md:242` uses the same list, so the same holds there.
- **"stopped" vs "parked": a gap in wording.** With `false` the check no longer stops; it parks. A literal reader could decide that the TASK rule ("do NOT write `02`") does not apply to a parked task. "leave that unit untouched" covers the case in practice, but only by inference.
- **Checklist states have no `blocked`: an inconsistency (must-fix 1).** The TASK line defines the checklist as "strict checklist (todo / done / verified)". The THINK line now allows a *checklist item* to be parked as `blocked — awaiting user: …`, which is a state the strict list does not contain. The task and milestone levels have a `blocked` status in `06`. The item level has none in `02`.

**Template outside the rules block (must-fix 2).** The `_template_think.md` content block at `BEMYAGENT.md:257` still says `> 2+ unchecked → STOP and ask the user. 0-1 → state assumption, proceed.`. This repo's own `.bemyagent/work/_template_think.md:5` also still says "If 2+ items are unchecked, STOP and ask the user." That template is the text an agent has in front of it while filling `01_think.md`, and it tells a `false`-mode agent to stop the session, which the new rule says not to do.

## Counter-cases

**(a) A blocked checklist item in a task whose other items are free.**
- What works: the text lets the agent finish the rest ("continue with any unit that does not depend on it").
- Three gaps remain:
  1. The item has no defined marker in `02` (must-fix 1).
  2. The text does not say what the task's `06` status is while one item is parked. `in-progress` is the likely reading, but VERIFY cannot reach PASS with an item still open.
  3. The trigger is the Saturation Check, which runs once per task at THINK, before `02` exists. Item-level questions usually come up during EXECUTE, and no rule covers them there. `Delivers:` ("an agent that needs the user parks only the unit…") is broader than a THINK-only trigger. This is a caveat: `01_think.md` scoped the change to the Saturation Check on purpose.

**(b) An agent reads "continue" as permission to guess.**
- Mostly closed: "leave that unit untouched" forbids work on the parked unit.
- Residual risk 1: the agent decides on its own what "does not depend on it" means. A wrong dependency judgment is a guess by another route. Spec §(3) leaves checking the `holds` claim to the judge, so this is accepted for now.
- Residual risk 2 (unchanged by this commit): the `0-1 → state the assumption explicitly, continue` branch still allows a stated guess.

**(c) Pacing `false` = "stop only on caveats/fail" vs asking at the end.**
- The new rule adds a third stop: when nothing free is left, the agent asks all open questions together. Pacing's "only" is now literally incomplete (`BEMYAGENT.md:111` / `00-ai-rules.md:78`).
- The clash was there before this commit: the old unconditional "STOP and ask" also contradicted Pacing `false`. The new text narrows it, because the agent stops only when no free unit is left.
- Caveat: add "or when no free unit is left" to the Pacing line when §4 is next touched.

## Verdict: PASS_WITH_CAVEATS
Criteria 1–4 pass on evidence. The change leaves two lines of the protocol saying the opposite of the new rule. Fixing either one modifies a line outside the THINK line, which criterion 4 ("No other lines change") forbids. The user or PM therefore has to decide whether to widen the scope.

**Must-fix:**
1. Give the checklist a state for a parked item: TASK line `todo / done / verified` → `todo / done / verified / blocked`. Optionally also change "stopped this task" → "stopped or parked this task".
2. Align the `_template_think.md` note at `BEMYAGENT.md:257` with the THINK line, for example `2+ unchecked → see §4 THINK (true: STOP and ask; false: park the unit)`. Do the same for this repo's `.bemyagent/work/_template_think.md:5`.

**Caveats (no fix required for this leaf):**
- Pacing "only" (c).
- Questions that come up during EXECUTE are not covered (a.3).
- The task status in `06` while an item is parked (a.2).

## Re-verify — 2026-11-26 (same independent verifier, model: Opus)
Scope: fix commit `161bc4b` (`git diff 1e903ba 161bc4b`) and the full `git diff main...bma/25.2.2`, judged against criteria 1–3 and against Amendment 1 in `02_tasks.md`, which replaces criterion 4. `git status --short` in the worktree is clean.

**(a) Both must-fixes are closed: PASS.**
- Must-fix 1 (checklist state for a parked item). The TASK line now reads `strict checklist (todo / done / verified / blocked)` at `.bemyagent/docs/00-ai-rules.md:65` and `BEMYAGENT.md:98`.
- Must-fix 2 (template notes). Both notes now say what to do in each mode:
  - `BEMYAGENT.md:257`: `` 2+ unchecked → `interactiveMode=true`: STOP and ask the user; `false`: park the unit (see THINK rule). 0-1 → state assumption, proceed. ``
  - `.bemyagent/work/_template_think.md:5`: `` If 2+ items are unchecked: `interactiveMode=true` → STOP and ask the user; `false` → park the unit (see THINK rule). ``
- Search for leftovers: `git grep -n "todo / done / verified\|STOP and ask the user\|are unchecked, STOP"` outside the task, spec, draft and decision folders finds only the five lines above. None of them carries the old wording.

**(b) The template notes mean the same as the THINK line, in both places: PASS.**
- Both notes split by mode as the THINK line does: `true` stops and asks, `false` parks.
- Both shorten the `false` branch to "park the unit" and point to the THINK rule for the full procedure: the smallest unit, the status format, leaving the unit untouched, continuing with free units, and asking at the end. The notes summarise; they do not restate the rule.
- Neither note contradicts the THINK line. The two wordings differ only in punctuation (`:` vs `→`).
- Cosmetic, not a contradiction: the checklist bullets in both templates still end "or ASK" / "or ASK USER". With `false` the asking is deferred, not removed, so the bullets remain true.

**(c) No new contradiction in §4 or with Step 0's status list: PASS.**
- The checklist state word `blocked` matches the THINK status `blocked — awaiting user: …`, which is the state word followed by a reason.
- The Step 0 status list in `06` and in specs (`BEMYAGENT.md:242`, `277–278`: `todo | in-progress | done | blocked — [reason] | dropped`) was not touched, and the THINK status still begins with `blocked`.
- The checklist states in `02` are a separate vocabulary from the `06` status list, so adding `blocked` to the checklist does not clash with it.
- No other line of §4 changed. The full diff from `main` is the THINK line and the TASK line in both protocol files, plus the two template notes.

**(d) The rules block is still identical, and the new criterion 4 holds: PASS.**
- Substring check:
  - `sed -n '34,141p' BEMYAGENT.md > block2.md && cmp block2.md .bemyagent/docs/00-ai-rules.md` printed `CMP_IDENTICAL`. The block's fences are at lines 33 and 142.
  - The Python containment check printed `substring: True`.
- Changed lines: `git diff --numstat main...bma/25.2.2` printed:
  - `2 2 .bemyagent/docs/00-ai-rules.md` (THINK and TASK)
  - `3 3 BEMYAGENT.md` (THINK, TASK, template note)
  - `1 1 .bemyagent/work/_template_think.md` (template note)

  These are only the lines Amendment 1 names, changed in every file that holds them.
- Title: `head -1 .bemyagent/docs/00-ai-rules.md` gives `# AI Rules & TTEV Workflow — BEMYAGENT 3.5.0`, the same as before.

**Caveats carried over (no fix required for this leaf):**
- The Pacing line's "only" (counter-case c).
- The TASK line still says "stopped" where the `false` case now parks.
- Questions that come up during EXECUTE are not covered (a.3).
- The text does not say what the task's status in `06` is while an item is parked (a.2).

### Verdict after re-verify: PASS_WITH_CAVEATS
Must-fix: none. The caveats above are wording gaps, not contradictions. They are listed so the PM can decide whether they become follow-up tasks.
