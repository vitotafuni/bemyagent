# 26.1 VERIFY — the Miss review clause
Verifier: an Opus subagent that did not write the text (the executor was another agent). Bootstrapped: `00-ai-rules.md` read whole (§1–§8, 111 lines); `specs/miss-review.md` whole; `05` Decision 31; `03-code-map.md` `BEMYAGENT.md` row; `01_think.md`, `02_tasks.md`, `03_execute.log`. Worktree `<base>/bemyagent-task-26.1`, branch `bma/26.1` (merge-base = `main` = `60fda61`). All evidence below from commands run during this VERIFY.

## Criteria

### 1. §4 holds a *Miss review* clause naming every element
Evidence: `git diff main..bma/26.1 -- .bemyagent/docs/00-ai-rules.md` → one added line, rules line 76, after *Autonomous rigor*, before `Depth:`. Read against the text, element by element:

| Element | Text in the clause | Result |
|---|---|---|
| Trigger | "when the user says a delivered result is not what they wanted" | present |
| Question when unsure | "(unsure whether it is a miss or a change of goal → ask)" | present |
| No apology with a guessed cause | "never apologise with a guessed cause" | present |
| An agent that did not do the work | "An agent that did not do the work locates the gap" | present |
| Files only | "from the files only" | present |
| Never talking to the user | "never talking to the user" | present |
| Its open questions go into the report | "A question the files cannot answer goes into the report, not to the user" | present, **weak**: "the report" is used before it is defined; it may be the examiner's hand-back or the `drafts/miss-…` file, whose listed contents (asked / understood / diverged / release) omit open questions and the independence statement |
| Not independent → report says so | "no such agent, or the user talked to it → the report says it was not independent (*Who verifies*)" | present (same "which report" weakness) |
| Layers | "the request … → `01_think.md` assumptions and `Delivers:` → `02_tasks.md` criteria → the result" | present |
| First diverging layer = cause | "The first layer that diverges is the cause" | present |
| Request as a possible cause, evidence shown | "— the request included: then show the user the evidence" | present, **weak**: compressed; the subject of "show" is unstated, so an examiner reading the rules whole (as §8.5 requires) may read it as its own instruction, against "never talking to the user" two clauses earlier |
| Source of the request's words | "quoted from the conversation log, else the harness transcript, else memory marked *reconstructed*" | present |
| No TTEV files → the cause | "No TTEV files → that is the cause." | present |
| Fix the docs, confirm the goal, redo | "Fix the docs where the cause lives, confirm the goal, redo." | present (subject again unstated: the main agent is meant, per spec *The examiner does not talk to the user*) |
| Report path | "`docs/drafts/miss-YYYY-MM-DD-HHMM.md`" | present |
| Report contents | "(what was asked, what was understood, where it diverged, the rules' release)" | present |
| The user sends it or deletes it | "the user sends it or deletes it" | present |

Result: **PASS** — all 17 elements present; three weak in wording (see caveats).

### 2. Nothing makes it run at every task; nothing on committing/ignoring the report; no repository address
Evidence: the clause line extracted with `grep '^\*\*Miss review:\*\*'`, then `grep -oiE 'every task|each task|always|commit|gitignore|git|https?://|github|gitlab|repositor'` → 0 hits; read whole: the only trigger is the user's complaint. This criterion is itself an absence, so a 0-hit search is the right evidence here.
Result: **PASS**.

### 3. Exact substring of `BEMYAGENT.md`; ≤ 8 lines added; title unchanged
Evidence: `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md` → block of 111 lines = `wc -l 00-ai-rules.md` 111; python `rules in block` → `True` (and `block.startswith(rules)` → `True`); `head -n 112 blk | cmp - 00-ai-rules.md` → identical. `git diff --numstat main..bma/26.1` → `1 0` on each rules file: 1 line added. First line of the block and of `main`'s rules → `# AI Rules & TTEV Workflow — BEMYAGENT 3.6.0` both.
Length, judged beyond the formal cap: the line is 1003 characters / 170 words — now the longest line of the file (the previous maximum, *Pacing*, is 831). ≈10 lines at 100 columns, against the spec's estimate of "about 5 lines" and its 9-line candidate; the excess is the two sentences of *The examiner does not talk to the user*, which the user settled. Proportionate to a rule of this weight, but not below the estimate; read at every restore.
Result: **PASS**.

### 4. No other file changed on the branch
Evidence: `git diff --stat main..bma/26.1` → `.bemyagent/docs/00-ai-rules.md`, `.bemyagent/work/26/26.1/03_execute.log`, `BEMYAGENT.md` — the two target files and this task's log; nothing else. `01_think.md` / `02_tasks.md` are tracked on `main` (`git ls-tree main`), written before EXECUTE as §4 *Git* requires. `grep -cE` for machine traces on `03_execute.log` → 0.
Result: **PASS**.

## Read as a fresh agent at restore — consistency with the other rules
- **Pacing, `interactiveMode=false`:** "→ ask" is consistent: the complaint comes from a present user; in an unattended run the question is one only the user can answer, so Pacing parks the redo; a subagent's question returns to the PM (§8.5). No contradiction.
- **Who verifies:** reused by name for the no-agent fallback; consistent.
- **Write Gate:** `drafts/miss-…` is a `docs/` write outside the standard TTEV exemption, so it takes a `PROTOCOL_CHECK`; the Routing Table's *Unscoped idea → drafts/* is the closest row. Step 1 ("does it belong in an existing file?") could pull a cautious agent toward `04_verify.md` (the draft's first idea), but the clause names the file explicitly — no real conflict. §6's drafts lifecycle ("promote to `specs/`, then delete") does not fit a report; the clause's "sends it or deletes it" overrides it locally.
- **Git commit scope:** silent by design (git is the user's choice, Decision 31). With `autoCommit=true`, whether the untracked report rides in the redo's commit ("only that task's files") is left to the agent — acceptable given the decision, but a report quoting the user's words could land in a public repo unasked.
- **Examiner talking to the user:** stated twice that it does not; the only tension is the subject-less "then show the user the evidence" (criterion 1, weak).
- **PM session:** "an agent that did not do the work" admits the PM itself, which holds the conversation, not "the files only"; minor.
- **Missing from the text, though the spec asks for it:** spec *Second round* — "Caveat to carry in the text: UPGRADE overwrites `00-ai-rules.md` … a local fix belongs in `05` or the tool's rule file, or the report". Decision 31 records it; the clause does not carry it. "Fix the docs where the cause lives" with the cause in the rules themselves leads an agent to edit `00-ai-rules.md`, which the next upgrade erases — the very "it happened again" this milestone exists for. `02_tasks.md` criterion 1 and the spec's acceptance criteria both omitted it, so it is drift in the plan, not an executor error.

## Must-fix
1. **Carry the UPGRADE caveat** (spec *Second round*, Decision 31): e.g. after "Fix the docs where the cause lives" add "(a cause in these rules: in `05` or your tool's rule file — an upgrade overwrites this file)" — ~15 words, both copies, re-`cmp`. Outside the written criteria, hence a caveat for the user's decision rather than a FAIL.

## Nice-to-have
- Name the subjects: "the examiner returns its report; you show the user the evidence, confirm the goal, redo" — removes the reading in which the examiner talks to the user, and fixes "which report".
- Add "open questions, and whether it was independent" to the report's listed contents, so the two "goes into the report" clauses land in the one file.
- Process: the executor committed `feat: [26.1] …` on `bma/26.1` before this VERIFY; §4 *Git* puts the `feat:` commit after a PASS. Harmless on an unmerged branch, but the order is the rules'. The `02_tasks.md` checklist is still unticked.
- Length: 1003 characters, the longest line in the file; the nice-to-have above should replace words, not add them.

Verdict: PASS_WITH_CAVEATS

## Re-verify after 7bb1a35
Evidence (commands run now): `git diff 1656a4f..bma/26.1 --stat` → only `00-ai-rules.md` (1+/1-), `BEMYAGENT.md` (1+/1-), `03_execute.log` (+9); `04_verify.md` untouched by the executor. The `-`/`+` *Miss review* lines are identical in both files. Block extract (awk, 03 row) → 111 lines = rules 111; python `rules in block` → `True`; `cmp` → identical; title still `BEMYAGENT 3.6.0`; vs `main` still 1 line added to each rules file (cap 8). Clause 1040 bytes (`wc -c`, multibyte arrows/dashes and newline included), about 1023 characters: +34 over the first version.

- **Must-fix (UPGRADE caveat)**: "fixes the docs where the cause lives (in these rules → `05` or your tool's rule file: an upgrade overwrites this file)" → **resolved**.
- **Subjects**: "An examiner, an agent that did not do the work, reads the files only, never talking to the user … It returns the miss report …. The main agent shows the user the evidence, confirms the goal, fixes the docs …, redoes." → **resolved**. The examiner no longer gets a subject-less "show the user".
- **Report contents**: the one miss report now lists "open questions, whether it was independent (*Who verifies*; the user talked to it → not)" with the other fields → **resolved**. There is now one report, so it is clear which report is meant.
- Criterion 1 elements re-read: all still present. One weaker spot: the old explicit "no such agent → not independent" is now carried only by the *Who verifies* pointer, which says it ("Where it is not, say so"). Acceptable. Criterion 2: still no every-task trigger, no commit/ignore wording, no repository address (read whole).
- Still open (nice-to-have, not blocking): the clause is the file's longest line; `feat:` was committed before VERIFY; the `02_tasks.md` checklist is unticked.

Verdict: PASS

## Re-verify after c2270ea
Evidence (commands run now): `git diff ebb26af..bma/26.1 --stat` → only `00-ai-rules.md` (1+/1-), `BEMYAGENT.md` (1+/1-), `03_execute.log` (+5). `--word-diff` on the two rules files shows one change, the same in both: `rules'` → `in this file's title (`BEMYAGENT X.Y.Z`)`, so the field now reads "the release in this file's title (`BEMYAGENT X.Y.Z`)". Block extract (awk, 03 row) → python `rules in block` → `True`; `cmp` → identical; title still `BEMYAGENT 3.6.0`.
Wording: clear. It points to a place (the title, line 1) and a pattern that matches that line (`… — BEMYAGENT 3.6.0`). "This file" already means the rules file in the same clause ("an upgrade overwrites this file"), so it is used the same way in both places. Inside `BEMYAGENT.md` the outer title (`# BEMYAGENT Bootstrap Template`) has no version, but the clause is meant to be read in the installed `00-ai-rules.md`, where it resolves. Whether agents now copy the number is for the 26.2 pilot to measure, not this check.

Verdict: PASS

## Re-verify after c635947
Evidence (commands run now): `git diff 252f410..bma/26.1 --stat` → only `00-ai-rules.md` (1+/1-), `BEMYAGENT.md` (1+/1-), `03_execute.log` (+5). The `+` line is the same in both files (`sort -u` → 1). Block extract (awk, 03 row) → python `rules in block` → `True`; `cmp` → identical; title still `BEMYAGENT 3.6.0`. Clause now 1145 bytes (`wc -c`), up from 1040.
`--word-diff`: added "briefed only with the complaint verbatim and the files' paths (no guessed cause, no field filled)". Trimmed: "(unsure whether it is a miss…" → "(unsure: a miss or a change of goal? → ask)"; "(quoted from the conversation log, else the harness transcript…" → "(quoted: conversation log, else harness transcript…"; "(in these rules → `05` or your tool's rule file: an upgrade overwrites this file)" → "(… your tool's rule file; upgrades overwrite this one)".

- **The brief**: clear. An exhaustive list ("only … the complaint verbatim and the files' paths") with the two things it excludes named outright. It matches spec *The examiner does not talk to the user* (input = files + complaint).
- **Criterion 1 after the trim**: the trigger question, the source order (log → harness transcript → memory marked *reconstructed*) and every other element are still present. Nothing was lost.
- **Earlier must-fix (UPGRADE caveat)**: **weakened**. "upgrades overwrite this one": "these rules" is plural, so "this one" can only attach, by grammar, to the nearest singular noun, "your tool's rule file". Read that way it says the reverse of the caveat: that the place it recommends is the one overwritten. The old "this file" (the rules file, as in "this file's title" earlier in the same clause) was clear.

## Must-fix
1. Restore the reference: "upgrades overwrite this one" → "upgrades overwrite this file" (both copies, re-`cmp`). Zero net length.

Verdict: PASS_WITH_CAVEATS

## Re-verify after cf908d4
Evidence (commands run now): `git diff 0751ed6..bma/26.1 --stat` → only `00-ai-rules.md` (1+/1-), `BEMYAGENT.md` (1+/1-), `03_execute.log` (+5). `--word-diff`, identical in both files: "file; upgrades overwrite this one)" → "file: an upgrade overwrites this file)". The `+` line is the same in both (`sort -u` → 1). Block extract (awk, 03 row) → python `rules in block` → `True`; `cmp` → identical; title still `BEMYAGENT 3.6.0`.
Must-fix resolved: "this file" means the rules file again, as "this file's title" does earlier in the same clause. Nothing else in the clause changed.

Verdict: PASS

## Re-verify after 405f028
Evidence (commands run now): `git diff 5d5095d..bma/26.1 --stat` → only `00-ai-rules.md` (1+/1-), `BEMYAGENT.md` (1+/1-), `03_execute.log` (+5). The `+` line is the same in both (`sort -u` → 1). Block extract (awk, 03 row) → python `rules in block` → `True`; `cmp` → identical; title still `BEMYAGENT 3.6.0`. Clause 1207 bytes (`wc -c`), up from about 1145.
`--word-diff`: the brief now holds "the complaint and the request verbatim (from the conversation log, else harness transcript, else memory marked *reconstructed*) and the files' paths (no guessed cause, nothing of the report pre-written)". The source order moved from the layer into the brief. Independence moved out of the examiner's list: "The main agent adds whether it was independent (*Who verifies*; no such agent, or the user talked to it → not)".

- **Criterion 1, element by element**: trigger, the question when unsure, no apology, an agent that did not do the work, files only, never talking to the user, open questions in the report, the report stating non-independence (now written by the main agent, and "no such agent" is explicit again), the layers, first divergence = cause, the request as a possible cause with the evidence shown, the source order, no TTEV files → cause, fix/confirm/redo, the report's path and contents, the user sends or deletes it, plus the UPGRADE caveat ("this file") → **all present**.
- **Self-consistency**:
  - "Briefed … with the request verbatim" sits next to "reads the files only". Literally, the request in the brief is not a file. In context the brief is the examiner's stated input and "files only" excludes the user, so behaviour is unaffected. A strict reader could still look for the request in the files and set aside the brief's copy: wording tension, not a contradiction.
  - "verbatim … else memory marked *reconstructed*": memory cannot be verbatim. The marker resolves it.
  - The memory is now the main agent's, the one that missed. That is unavoidable, and it is labelled.
  - "Nothing of the report pre-written" and "the main agent adds whether it was independent" do not conflict: the addition comes after the examiner returns the report.
- **Nice-to-have**: "reads only the brief and the files" in place of "reads the files only" removes the tension at the same length. The clause keeps growing (about 1207 bytes); prefer trims to additions in any later round.

Verdict: PASS

## Re-verify after 0fc91ff (user's decision)
Evidence (commands run now): `git diff 38880d4..bma/26.1 --stat` → only `00-ai-rules.md` (1+/1-), `BEMYAGENT.md` (1+/1-), `03_execute.log` (+5). The `+` line is the same in both (`sort -u` → 1). Block extract (awk, 03 row) → python `rules in block` → `True`; `cmp` → identical; title still `BEMYAGENT 3.6.0`. Clause 1181 bytes (`wc -c`), down from 1207.
`--word-diff` against the decision (the user, 2026-11-28):
- Brief loosened: "briefed only with the complaint and the request verbatim … and the files' paths (no guessed cause, nothing of the report pre-written)" → "briefed with the complaint, the request verbatim … and the files' paths but never a guessed cause". Facts may pass; only a guessed cause is barred → **matches**.
- Independence: "The main agent adds whether it was independent (…)" → "not independent (*Who verifies*: no such agent, or the user talked to it) → the report says so", with no assigned writer, as *Who verifies* has it → **matches**.
- "reads the files only" → "reads only the brief and the files" (the optional item from the previous re-verify) → applied; the tension noted there is gone.
- No other wording changed: the trigger, layers, no-TTEV, report path and contents, the release, the user sends/deletes, and main agent / upgrade caveat are untouched in the word-diff.

Criterion 1, element by element: trigger; question when unsure; no apology; an agent that did not do the work; only the brief and the files; never talking to the user; open questions in the report; non-independence stated in the report (per *Who verifies*, as the user decided); the layers; first divergence = cause; the request as a possible cause with the evidence shown; the source order; no TTEV files → cause; fix/confirm/redo; the report's path, contents and release; the user sends or deletes it; plus the UPGRADE caveat → **all present**. No new contradiction found.

Verdict: PASS
