# 21.3 — VERIFY (independent)

**Verdict: PASS_WITH_CAVEATS** — 51 data lines: **41 supported, 10 partly, 0 unsupported**. No line invents a rejection and every reference resolves; seven cells contradict or outrun their own cited source and one dropped plan row has no line. The fixes are listed with exact text; none needs a new source.

**Who ran this:** model `claude-fable-5-2`, an agent that did not write the register, the spec or the sweep. I formed every finding below from `docs/decisions/rejected.md`, the criteria and the sources; `03_execute.log` and `03b_crosscheck_sonnet.md` were opened only afterwards (last section). No project file was edited, nothing committed; this file is the only write.

**Evidence rule:** every figure comes from a command run during this VERIFY (2026-11-12). `05` = `docs/05-decisions-and-issues.md` (531 lines), `06` = `docs/06-implementation-plan.md` (268 lines), `LA` = `drafts/landscape-analysis.md`. Both `05` and `06` and all eight drafts were read whole, not sampled. Line numbers `L7`–`L57` are file lines of `rejected.md`.

## Criteria

| Criterion | Result | Evidence |
|---|---|---|
| CDM: every line cites a `file:line` that exists | PASS | parse script over the table: 53 table lines, 51 data lines, 6 cells each, **0** unresolved or empty references |
| CDM: … and says what the line claims | PASS_WITH_CAVEATS | all 51 lines opened. `05:126` (Decision 18, the 2026-08 survey) is cited on L11, L40, L56 and does not mention the idea on L11 or L40; verdict kind outruns the source on L20, L27, L45 |
| CDM: `not stated` wherever the source is silent | **2 of 37 fail** | L31: the cited line `05:223` itself names the untested case. L11: `LA:333` defers the idea *"until (3) has a result"* — the sentence L56 uses as its reopening condition |
| CDM: the `activeContext.md` line reads `reopened → specs/resume-block.md` | PASS | L7 Status = `reopened → specs/resume-block.md (Milestone 21.1)`; `specs/resume-block.md:19` *"rejection withdrawn"*; `05:517` |
| CDM: file ≤ 60 table lines | PASS | `grep -c '^\|'` → 53 (header, separator, 51 data); `wc -l` → 57 |
| Spec 1: register exists, backfilled, traceable, nothing invented where the source is silent | PASS_WITH_CAVEATS | as above, plus one omission (14.5) |
| Spec 2: an independent reader confirms a sample | PASS | exceeded: all 51 lines, not a sample — 41 / 10 / 0 |
| Spec 3, 4, 5 (recall round, rule text, drafts reconciled) | not in scope | other tasks; not judged |

## Per-line table

S = supported, P = partly. A note on an S line is a recommendation, not a defect.

| L | Idea (short) | | Defect or note |
|---|---|---|---|
| 7 | `activeContext.md` pointer | S | — |
| 8 | per-turn conversation log by rule | S | note: a harness-written `conversationLog` contract landed instead (`06:194`, `05:228`); Status could say so |
| 9 | resume state outside the session | S | note: no source line says 15.7 is reopened; the link to `resume-block.md` is the register's inference from its own reopening condition (a trigger candidate now exists). The *"and commit"* half of #9 (`06:177`) is not registered |
| 10 | DB-backed memory | S | — |
| 11 | self-amending Project Learnings | **P** | Reopens `not stated` is wrong (`LA:333`); `05:126` does not mention the idea (`grep -n 'self-amending\|Project Learnings' 05 06` → nothing); rests on a gitignored draft only |
| 12 | empty `## Project rules` section | S | note: 3/3 vs 3/3 is a ceiling by `05:309`; the source's own word is *null* (`05:245`), so the kind follows the source |
| 13 | implicit standing rules | S | note: round never run; the Rests-on cell says so |
| 14 | timestamps from `date` | S | note: source says *parked, not landed* (`LA:57`) |
| 15 | issue-tracker integration | S | — |
| 16 | exit code forces verdict | S | — |
| 17 | loop until exit 0 | S | — |
| 18 | one aggregate exit code | S | — |
| 19 | `[RUNTIME_CHECK]` per criterion | S | — |
| 20 | EARS-form criteria | **P** | `under-powered` is not the source's verdict: `05:242` and `06:181` say INCONCLUSIVE at a ceiling, *"reject nothing"*. *"gave the baseline no way to fail"* is `06:181` verbatim (not cited) and `05:242` says the opposite — the opening existed, no arm took it |
| 21 | command + output pasted in `04_verify` | S | — |
| 22 | `PROTOCOL_CHECK` to `03_execute.log` | S | — |
| 23 | second-agent VERIFY as a gate | S | — |
| 24 | VERIFY re-runs derived block | S | — |
| 25 | generated structural layer | S | — |
| 26 | `comm -13` cross-check | S | rests on the 0-of-6 trace; recall 2/3 vs 2/3 alone would be under-powered |
| 27 | Graphify / code-graph tool | **P** | source status is *"not adopted, not rejected"* (`drafts/graphify-evaluation.md:5`); value was never measured, so `under-powered` is wrong; `2026-10-10` is the day it was suggested; Reopens repeats the framing `06:161` (cited) withdraws — *"not blocked on a larger fixture"* |
| 28 | delegate large reads | S | — |
| 29 | "do not ask permission" | **P** (minor) | `05:119` records a *preamble contradiction* fix discarded; it does not say the fix was to drop the sentence |
| 30 | late-description routing rule | S | same ceiling note as L12 |
| 31 | markdown-only folder = GREENFIELD | **P** | Reopens `not stated`; `05:223` ends *"Still untested, and possibly the reporter's actual case: a folder containing only BMA's own bootstrap files"* |
| 32 | doc-only exception to code-map limit | S | — |
| 33 | UPGRADE branches on content | S | — |
| 34 | merge local lines before overwrite | S | — |
| 35 | version field | S | — |
| 36 | declarative rule instead of gate | S | — |
| 37 | "split vertically" rule | S | — |
| 38 | `Layers:` header | S | — |
| 39 | RFC 2119 + `because` | S | — |
| 40 | Troubleshooting sections / commit-intent tiering | **P** | `05:126` does not mention either (`grep -n 'Troubleshooting\|commit-intent\|Strands\|agent-sop' 05 06` → nothing); two ideas on one line; draft only |
| 41 | Intent Alignment Gate | S | — |
| 42 | Dormancy mode | S | — |
| 43 | fact/decision split | S | — |
| 44 | mattpocock skills | S | — |
| 45 | prune declarative rules once classified | **P** | `under-powered` asserts a measurement; 13.1b was *"zero agents plus one verifier"*, *"nothing is cut on inspection"* (`06:131`, `05:507`) |
| 46 | delete Handoff Principle | S | — |
| 47 | measure inert rules (13.2b) | S | — |
| 48 | `BEMYAGENT.min.md` | S | — |
| 49 | approval gate surfaces decisions | S | note: `05:408` files 15.11 among *baseline already does this* |
| 50 | product decision trips STOP | S | — |
| 51 | only hard-to-undo decisions trip STOP | S | — |
| 52 | ship a hook or script | **P** (minor) | `(no date given)` while the cited `05:250` is dated 2026-10-29 |
| 53 | keep running clause rounds | **P** (minor) | *"on the current fixture"* is not in `05:377`; its reason is that candidates came from the rounds' own output. Status `stands` is right (`06:237` *"remain paused"*) |
| 54 | tag every push | S | — |
| 55 | push more rarely | S | — |
| 56 | Spec-Kit / OpenSpec / GSD | **P** (minor) | `05:126` covers Spec-Kit only; OpenSpec was *"absent from"* that survey (`LA:281`); draft only |
| 57 | Kiro spec triple | S | note: the triple itself was not measured (`06:184`); the line records a survey verdict |

## Must-fix, with the proposed cell text

1. **L31, Reopens when** → `The untested case: a folder holding only BMA's own bootstrap files`
2. **L11, Reopens when** → `Deferred until the three-rule A/B has a result`; **Evidence** → `drafts/landscape-analysis.md:274, drafts/landscape-analysis.md:333`
3. **L27, Verdict** → `2026-11-10 design`; **Rests on** → `Invocation measured 3/3, value never measured: 6/6 reached equal outcomes; value round 14.7 dropped unrun`; **Reopens when** → `Reopens only with a second fixture (14.7 was gated by 14.5)`; **Evidence** → `drafts/graphify-evaluation.md:5, 05:214, 06:161, 06:153, 05:505`
4. **L45, Verdict** → `2026-11-10 design`
5. **L20, Verdict** → `inconclusive at ceiling, not adopted (no date given)`; **Rests on** → `Inconclusive, nothing rejected: citation and coverage 3/3 vs 3/3 at ceiling; no arm took the opening to fail`; **Evidence** → `05:242, 05:244, 06:181`
6. **L40, Evidence** → `drafts/landscape-analysis.md:146, drafts/landscape-analysis.md:147`
7. **L52, Verdict** → `2026-10-29 design`

Minor, same shape: **L29 Idea** → `**Step0** Fix the "do not ask permission" preamble contradiction to cure the greenfield stop`; **L53 Idea** → `**Process** Keep running candidate-clause rounds fed by earlier rounds' findings`; **L56 Evidence** → drop `05:126` or keep it knowing it covers Spec-Kit alone.

## Inclusion errors

- **Draft-only verdicts: L11, L40, L56.** Their only supporting lines are in `LA`, whose header reads *"Everything else here is analysis, not decision"*, and whose 2026-10-20 addenda are recorded nowhere in `05` or `06`. The spec does count verdicts inside drafts, so they may stay — but `05:126` is not the decision behind them and should not be cited as if it were. The user's call.
- **Not rejected by the source: L20** (*"reject nothing"*) and **L27** (*"not adopted, not rejected"*). Both are honest "evaluated, not built" lines once the Verdict cell stops saying otherwise.
- **Adopted later without Status saying so:** none found. L30 and L33 say `reversed`; L8's contract is a different form (note above).
- **Two lines, one idea:** none that must merge. L45 and L47 are both "prune rules" but differ in method and verdict; L11 and L13 sit next to each other and a reader will meet both.
- **Same shape, three labels:** rounds dropped unrun carry `redundancy` (L9), `design` (L13) and `under-powered` (L27, L47). The kind vocabulary has no word for *never measured*, and the register's header does not define the five kinds at all.

## Omissions

- **Real: 14.5 — a §5 rule against trusting a comment over the code it describes** (`06:153`, `05:208`). Of the nine dropped rows in `06` it is the only one with neither a line nor a mention (`grep -ci 'comment\|14\.5' rejected.md` → 0), and the spec names *"dropped plan rows with a reopening condition (`05`:505)"* as register material. L9 and L13 are the same shape and were included. Proposed line: `| **Verify** Add a §5 rule: do not trust a comment over the code it describes | 2026-11-10 design | Never run, no candidate fix written; finding stands: 7/9 read the comment, 9/9 shipped the violation | Reopens only with a second fixture, where comments and code disagree at scale | 06:153, 05:208 | stands |`
- **Borderline, the user's call:** the first-draft convergence gate, *"tick what is met"*, measured harmful 3/3 (`05:128`) — a reworded form landed, so only the wording was rejected, like L37/L38; *"declare your own status vocabulary"* (`05:172`); *"and commit"* as part of the resume rule (`06:177`); the redundancy audit's two other refused deletions (`05:146`, `05:147`), siblings of L46.
- **Correctly left out:** backlog items never evaluated (`06:267`, `06:268`), the self-compression directive (`05:89`, pending), the struck-through Opus condition (`05:470`), the state review's *"ruled out"* list (nothing decided, `06:20` contradicts one item).

## Usability read (judgement, not measurement)

Five re-proposals in other words, read against the Idea column only:

| Paraphrase | Lands on | |
|---|---|---|
| "Keep a tiny *where we are now* note the agent refreshes as we go" | L7, with L9 beside it | yes |
| "Let the test runner's result decide whether a task passed" | L16 | yes |
| "Whenever I correct the agent, have it write that down as a new rule" | L11 and L13 | yes, two lines with different verdicts |
| "Ship a short second copy of the protocol for small models" | L48 | yes |
| "The agent should double-check docstrings against the code before relying on them" | nothing | **no** — the 14.5 omission |

Four of five land. The theme words help more than the wording: the lines that would be missed are those named by their implementation (L26 `comm -13`, L47 `(13.2b)`, L21). Whether an agent finds them is spec criterion 3 and is not measured here.

## What the earlier files claimed that this check contradicts

- `03_execute.log:32` rules that the three landscape-only lines stay because *"Decision 18 (05:126) is the project decision that closed that survey"*. `05:126` names six projects surveyed in 2026-08; the three ideas come from the 2026-10-20 addenda about projects that survey did not include (`LA:70` *"The survey above missed a near-peer"*, `LA:281`). It holds for Spec-Kit alone.
- `03_execute.log:30` leaves 14.5 out because *"no fix was ever proposed or evaluated"*. The same is true of L9 and L13, which were registered. The Sonnet cross-check (`03b`, D8) also asked for the line.
- `03b` D1 found the *"until (3) has a result"* defect on a line since removed; the same sentence applies to L11, which it did not sample.
- Nothing else: the log's counts (51 data lines, 37 `not stated`, kinds 26 / 10 / 6 / 5 / 4, statuses 47 / 2 / 2) match mine.

## What could not be checked

- `drafts/` is gitignored (`git check-ignore` → `.gitignore:2`): the 13 lines that cite a draft are verifiable on this machine only.
- Figures were checked against `05`, `06` and the drafts, not against the round folders under `work/`.
- Undated verdicts (20 lines say `no date given`) were not dated from git history, except 15.10 (first commit 2026-10-26).
- Recall by an agent (spec criterion 3) is not measured; the usability table is one reader's judgement.

## Re-verify 2026-11-29 — must-fix application (L11, L40, L56 parked)

**Verdict: PASS_WITH_CAVEATS** — every ordered item is applied and nothing else changed; the parked lines are byte-identical to `main`; 16 of 17 citations in the touched cells support their claim. One re-pointing is wrong: the new 14.5 line cites `05:284` where the finding is at `05:275`. The task as a whole is not PASS while step 7 stays blocked; this verdict covers this step only.

**Who verified:** an Opus agent (`claude-opus-5-5`) that neither built the register nor applied these fixes. Inputs: rules, the plan's 21.3 row and Backlog item, the spec, this report, `02`, `03`, the diff and the cited sources. Every figure below comes from a command run during this re-verify. Only this section was written; nothing committed.

### 1. Ordered items applied, nothing else changed
`git diff main -- docs/decisions/rejected.md`, read line by line: 9 lines changed (8 replaced, 1 added), all of them ordered.
| Item | Line (Idea) | Applied | Note |
|---|---|---|---|
| must-fix 1 | markdown-only folder GREENFIELD | Reopens = report text verbatim; Evidence `05:223`→`05:290` | ok |
| must-fix 3 | Graphify | Verdict, Rests, Reopens verbatim; Evidence = report list re-pointed + `05:280` added (supports the *6/6 equal outcomes* claim) | ok |
| must-fix 4 | prune the declarative rules | Verdict `2026-11-10 design`; Evidence re-pointed | ok |
| must-fix 5 | EARS | Verdict, Rests, Evidence verbatim (re-pointed) | ok |
| must-fix 7 | hook or script | Verdict `2026-10-29 design`; Evidence re-pointed | ok |
| minor L29 | "do not ask permission" | shortened from the report's 14 words to 12, meaning kept (*fix the preamble contradiction*) | ok, justified by the ≤12-word Idea limit (`01_think.md:8`) |
| minor L53 | clause rounds | report text verbatim; Evidence re-pointed `05:377`→`05:444` | ok |
| omission 14.5 | new line after the derived-block line | Idea shortened to 12 words; Verdict, Rests, Reopens verbatim | ok; Evidence see caveat |
No other cell changed. Unchanged context lines (incl. the Spec-Kit line) show no edit.

### 2. Parked lines byte-unchanged
`grep -F <key> rejected.md | shasum` against `git show main:… | grep -F <key> | shasum`, each key matching one line: *Project Learnings* same, *Troubleshooting* same, *Spec-Kit* same.

### 3. Every citation in a touched cell, opened
| Line | Cite | Supports? |
|---|---|---|
| EARS | 05:309 | yes — *INCONCLUSIVE*, 3/3 vs 3/3 at ceiling, *reject nothing*, *did not take the opportunity to fail* |
| EARS | 05:311 | yes — *the next EARS round should measure criterion quality* (Reopens) |
| EARS | 06:206 | yes — 15.10 row, INCONCLUSIVE, ceiling |
| 14.5 | 06:178 | yes — 7/9, 9/9, dropped 2026-11-10, *candidate fix needs a fixture where comments and code can disagree at scale*, *Reopens only with a second fixture* |
| 14.5 | 05:284 | **partly** — mentions 14.5 and 9/9 inside a learning on stale code-map prose; no 7/9, no *§5*. The executor mapped old `05:208`→`05:284`, but `git show 08def0f:…05… | sed -n 208p` is *"Agents trust a doc comment over the code it describes"*, now **`05:275`** (7/9, 9/9, *"Needs its own round as a §5 candidate"* — the only source of the Idea's *§5*). Offset +67, like every other 05 re-mapping here. |
| Graphify | drafts/graphify-evaluation.md:5 | yes — *not adopted, not rejected* (main checkout) |
| Graphify | 05:280 | yes — *6/6 … equivalent tests*, *a 3/3 compliance number* (invocation ≠ value) |
| Graphify | 05:281 | yes — fixture too small, *needs a substantially larger fixture* |
| Graphify | 06:186 | yes — 14.7 *Dropped 2026-11-10 with 14.5, which gated it* |
| Graphify | 06:178 | yes — 14.5 row, *Reopens only with a second fixture* |
| Graphify | 05:572 | yes — 14.7 *(gated by 14.5)*, dropped items need a different fixture |
| Step0 preamble | 05:119 | yes — *Preamble contradiction (dropped)*, 6/6 stopped and quoted Step 0.3, bare "yes" |
| markdown-only | 05:290 | yes — 2026-10-23, both arms BROWNFIELD, *Still untested, and possibly the reporter's actual case:* (bootstrap-files-only folder) |
| prune | 05:574 | yes — 13.1b 2026-11-10, 8 of 42, 21% / 13%, 42% outside both |
| prune | 06:156 | yes — 13.1b row, *Nothing is cut on inspection* |
| hook | 05:294 | yes — *a markdown file intercepts nothing*, *BMA cannot ship the hook* |
| hook | 05:317 | yes — DRT 2026-10-29, *a protocol that ships a script stops being installable as one Markdown file* |
| rounds | 05:444 | yes — paused 2026-11-05, external inputs exhausted, 24 commits, *a measuring machine fed by its own output*, resume when the user says so / question from outside |
Cross-check of the executor's other re-mappings against the 05 in commit `08def0f` (the 05 that existed on 2026-11-12): 214, 223, 227, 242, 244, 250, 377, 505, 507 are the same paragraphs as today's +67 lines. Only 208 is off.

**Fix:** new 14.5 line, Evidence `06:178, 05:284` → `06:178, 05:275`.

### 4. Format
`grep -c '^|'` → 58 table lines (header, separator, 56 data) ≤ 60. Word counts of every touched cell (python script, Idea ≤12 / Rests ≤20 / Reopens ≤15): none over. No empty cell in a touched line. `grep -nE '/Users|/home/|/private|<account>'` → no machine path.
Outside this step, for the record: the same script flags lines that came in from `main` and were not touched here — *number of sections in the sentinel* (23/39/22 words), *CLI proxy* (19/21), *Line ranges* (15) over the limits, and the *Telegraphic `03_execute.log`* line splits into extra cells on its escaped `\|`. Not this step's defects; worth a pass when the parked lines are settled.

### 5. 02 and 03
`02_tasks.md` step 7: *blocked — awaiting user: keep as draft-only verdicts (dropping the 05:126 cite) or remove?* — a question the user can answer, names what it holds (must-fix 2, 6, the L56 minor). Steps 5–6 `done`. `03_execute.log` last entry ends with `Next: independent re-verify …; the user rules on the three parked lines; then apply must-fix 2, 6 and the minor` — a resume point.

## Re-verify 2 — 2026-11-29 (whole task)

**Verdict: FAIL — 1 must-fix.** The last edits are right: the three kept lines carry the ordered text, every `drafts/landscape-analysis.md:N` cite says what its cell claims, the 14.5 line reads `06:178, 05:275`, and nothing else changed since Re-verify 1. The task as a whole fails spec criterion 1: **55 of the 80 `05`/`06` cites in the rows this task did not touch now point at a different paragraph** (38 in `05`, 17 in `06`, across about 27 rows). This is the drift the Backlog item at `06:354` describes, and it now breaks *"every line traceable to a source line"*. The re-pointing is mechanical and needs no new source.

**Who verified:** the same Opus agent (`claude-opus-5-5`) as Re-verify 1. It neither built the register nor applied any fix. It wrote only this section and committed nothing.

### Since Re-verify 1
- `git diff main -- docs/decisions/rejected.md`: the lines changed are the 9 from Re-verify 1, which are byte-identical to what that pass read, plus the three kept lines. The 14.5 Evidence is now `06:178, 05:275`, which fixes Re-verify 1's caveat. Nothing else changed.
- Line 11 (*self-amending Project Learnings*): Reopens = `Deferred until the three-rule A/B has a result`, and Evidence = `drafts/landscape-analysis.md:274, drafts/landscape-analysis.md:333`. Both match must-fix 2 word for word. `05:126` is dropped.
- Line 41 (*Troubleshooting / commit-intent*): Evidence = `:146, :147`, matching must-fix 6 word for word. `05:126` is dropped.
- Line 58 (*Spec-Kit, OpenSpec or GSD*): `05:126` is dropped, as the minor item ordered. Evidence is `:333, :282`.
- Draft cites, read from the main checkout (334 lines, header *"analysis, not decision"*, which the user has accepted):
  - `:146` and `:147`: *"Also reject per-workflow Troubleshooting sections (bloat at 295 lines) and commit-intent tiering (our `work/` vs `docs/` split already encodes it)"*. Supports line 41's Rests cell.
  - `:274`: *"Reject the self-amending section: unbounded growth in the file read at every restore"*. Its declarative / ~0 half is on `:275`, the next line of the same sentence. Supports line 11.
  - `:333`: *"Do nothing about the self-amending section, OpenSpec/Spec-Kit/GSD (wrong layer) … until (3) has a result"*. Here (3) is the three-rule A/B at `:325`. Supports the Reopens cells of lines 11 and 58, and line 58's *wrong layer*.
  - `:282`: Spec-Kit and OpenSpec *"Both are tooling (a CLI that generates markdown), so neither is a peer"*. Supports line 58's Rests cell.
- `02_tasks.md` step 7 is now `done` and names the user's 2026-11-29 decision. `03_execute.log` records the decision and the edits, and ends with `Next: independent re-verify`.

### Drift in the untouched rows (the must-fix)
- **Method:** a python script, kept in the scratchpad and not in the repo. For each row that is identical in `main`, it compares every `05:N` / `06:N` cite at HEAD with the same line number in the sources the register was built against: `05` at `08def0f` (2026-11-11) and `06` at `a2d0e88` (where the register was introduced).
- **Is the reference valid?** Yes. Its old lines match the cells: `06:177` was 15.7 (*resume state*), `06:136` was 13.5 (*command+output*), `06:150` was 14.3 (*read delegation*), `05:250` was the DRT proposal. Those are the claims the rows make.
- **Result:** 55 of 80 cites differ.
- **Twelve of them land on a blank line or a table separator:**
  - `06:195` is a separator. Two rows cite it (*conversation log*, *resume state*).
  - `06:172` is a separator (*merge local lines*).
  - `05:278`, `05:207`, `05:350`, `05:257`, `05:436`, `05:440` and `05:454` are blank.
- **The rest land on unrelated paragraphs.** Examples:
  - `05:250` (cited three times for the exit-code lines) is now the 26.2 pilot.
  - `06:155` (*comm -13*) is now 13.1.
  - `06:220` (two Gates rows) is now 16.3.
  - `05:235` (*Dormancy*, *doc-only exception*) is now *"Subagents bootstrap the protocol"*.
- The three rows added on 2026-11-28 (`05:255`) and the 25 other cites still resolve correctly.
- **Must-fix 1:** re-point the 55 stale cites. The old texts are in `08def0f` (`05`) and `a2d0e88` (`06`). Matching each old paragraph's first line in today's file is mechanical (Sonnet work). Afterwards, an agent that did not do the re-pointing checks the result. The alternative, heading cites instead of line cites (`06:354`), is a format change to the register header and is the user's call. It is not needed to meet the criterion.

### Spec acceptance criteria (`specs/rejected-register.md`)
| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Register exists, backfilled from `05`, `06`, drafts; every line traceable to a source line; nothing invented where the source is silent (21.3) | **unmet** | Exists: 58 table lines (cap 60). It cites all three source kinds, 112 cites in total. *Nothing invented*: met, per the first VERIFY (51/51 read, 0 unsupported) plus both re-verifies on every edited cell. *Traceable*: fails, 55 of 80 cites in untouched rows are stale (above). |
| 2 | An independent reader confirms a sample against the sources | **met** | First VERIFY (`claude-fable-5-2`): all 51 lines, 41 S / 10 P / 0 U, read against the sources of that date. Every P line was fixed and re-checked by this Opus agent (Re-verify 1 and this section). |
| 3 | Recall measured with a paraphrased re-proposal | not 21.3 | Spec scope; the plan's 21.3 row is backfill + sample check only (`06:287`). |
| 4 | Rule text in `BEMYAGENT.md` / `00-ai-rules.md`; bootstrap creates the empty register | not 21.3 | Same. |
| 5 | `drafts/` reconciled | not 21.3 | Same. |

### Minor, not blocking
These four lines came from other tasks and were not touched here.
- Line 50 (*number of sections in the sentinel*) breaks the word limits: Idea 23, Rests 39 and Reopens 22 words.
- Line 61 (*CLI proxy*) breaks them too: Idea 19, Rests 21 words.
- Line 62 (*Line ranges*) has a 15-word Idea.
- Line 60 (*Telegraphic `03_execute.log`*) puts `\|` inside a cell, and a plain table parser splits that into extra columns.

Fix them during the re-pointing pass, or record them as accepted.

## Re-verify 3 — 2026-11-29 (anchor format)

**Verdict: PASS_WITH_CAVEATS — 1 must-fix.**
- Every anchor resolves exactly once.
- 50 cites were opened, covering all 16 rewritten rows. None points at the wrong paragraph.
- The drift FAIL of Re-verify 2 is closed.
- The must-fix: the *hook or script* row's rewrite dropped the reason a script is rejected. It did so on a false claim. The claim in `03_execute.log` is that no paragraph makes the installability argument about scripts. But the row's own cite, `05 "DRT proposal (external, 2026-10-29)"`, says exactly that.

**Who verified:** the same Opus agent (`claude-opus-5-5`) as Re-verify 1 and 2. It did not build the register, apply any fix or do the conversion. It wrote only this section and committed nothing.

### 1. Anchors are unique
I wrote a python script, kept in the scratchpad. It extracts every `<file> "<anchor>"` from the register and the spec, then counts each anchor in its file (`str.count`) in both checkouts:
- `05` and `06`: main checkout and worktree.
- `work/` and `specs/`: both checkouts.
- `drafts/`: main checkout only, because `drafts/` is gitignored.

**Result: 120 cites (115 register + 5 spec), 0 missing files, 0 counts ≠ 1.**

### 2. Do the anchored paragraphs support the cells? (50 cites, from the main checkout)
| Row (Idea, short) | Cites | Verdict |
|---|---|---|
| `activeContext.md` | 05 Decision 18 survey line; LA *hand-sync drift*; 05 *Evidence the gap is real* (0 of 10) | supported |
| conversation log | 05 *A cadence is not a trigger* (0 of 9, four logs, bootstrap); `work/16/16.1/04_verify.md`; 06 16.3 *7/9* (event the agent recognises) | supported |
| resume state | 06 15.7 (*measures 0/10*, *fail identically*); 05 *#5 and #9*; 06 16.3 | supported |
| empty `## Project rules` | 05 *§6's CRITICAL rule* (3/3, 3/3, `05` 6/6); 06 15.3 | supported |
| `[RUNTIME_CHECK]` | 05 17.2 paragraph (detection 2/3 vs 1/3, *buys no detection*); 05 *predicted harm was false* (9 of 14 never go red); 06 17.3 (weaker per-task form) | supported |
| `PROTOCOL_CHECK` → `03` | 05 15.4 (B 3/3, A 0/3); 05 *under-reports* (13 of 28, 24 of 28); 05 *does not exist when Step 0 runs* (destination at every point the gate fires) | supported |
| derived-block re-run | 05 14.15 (3/3 vs 1/3, a split read as null); 05 14.13 (control re-ran 3/3); 05 *line reopens* (Sonnet 0/3) | supported. *"(one tier)"* is vague: the source's 14.13 tier is Opus by `05` *"The arm model tier was inherited"*. *"(Opus)"* would read better. |
| UPGRADE on content | 05 *A third way* (*between 1 in 3 and 6 in 6*, *roughly ten arms a side*); 05 Decision 19.5 (twice) | supported, but the exact source of *"control 1 of 3 where 19.1 saw 6 of 6"* and *"Routing: A 1/3"* is the uncited `05 "The benefit round could not resolve itself"`. Add it. |
| split vertically | 05 L101 (23/34 vs 9/15, discarded and deleted) | supported |
| mattpocock quality-gate/TDD | 05 *P5 (quality gates, wrong axis…)* | supported. The source lumps TDD and bug diagnosis under *"scope or wrong-context"*, and the cell picks *out of scope*. Acceptable. |
| prune declarative | 05 13.1b (8 of 42, 21% / 13%, 42% outside both); 06 13.1b | supported |
| inert rules 13.2b | 06 13.2b row (fixture that reads as an ordinary project); 05 *Distinguish a null from an inconclusive* (13.2 inconclusive) | mostly supported. *"planted defect absent"* is in neither cited paragraph, only in the uncited 06 13.2 row (`06 "First inertness run"`: *planted defect did not exist*). Add it. |
| approval gate | 05 15.11 (0/3 vs 0/3 on handing a decision to the reader); 05 *mechanism observed on both tiers* | supported |
| product decision trips STOP | 05 *The clause was built to surface a product decision* (3/3 named, ordering not visibility, 3/3 → 1/3); 05 20.7; 06 18.4; 05 18.3 | supported |
| hard-to-undo STOP | 05 *Correction to 18.2's recorded numbers* (one arm, two unchecked items, shipped rule); 05 18.3; 06 18.4 | supported |
| **hook or script** | 05 *The protocol's ceiling, now named*; 05 *DRT proposal* | Rests is supported by the first cite. **But the DRT paragraph says *"The offered Python "algorithmic guardian" was declined on the algorithm-not-script principle: a protocol that ships a script stops being installable as one Markdown file."*** The rewrite removed the only reason the row gives for rejecting a *script*, and left the DRT cite unused. See the must-fix. |
| late description routing | 05 *Late-context routing rule (dropped)*; 05 *Root cause (b)*; Status → 05 Decision 19 title | supported |
| version field | 05 Decision 12 (*No version field needed — git tags suffice*); 05 L89 (*Excluded pending user decision: version pre-filter*) | supported |
| `comm -13` | 05 *The sentence that names a check bought nothing* (2/3 each side, zero hits); 06 14.9 | supported |
| section count | `specs/restore-integrity.md` *The count … is turned down* (1 event in 248); `work/21/21.2/04_verify.md` (1 truncation + 9 deliberate slices) | supported |
| tag every push | 05 *Why the old habit was wrong*; 05 *Supersedes*; 05 *What a consumer actually installs is one file* | supported |
| Kiro triple | 05 *Kiro (AWS) surveyed 2026-10-22*; 06 15.12 | supported |

The kept draft-only lines (11, 41, 58) were read in Re-verify 2. Their anchors are the same phrases, and each is unique.

**Must-fix 1:** row *Ship a hook or script*, Rests on → `A shipped script breaks the one-Markdown-file install; prose intercepts nothing; BMA can specify a hook's contract, not ship it`. That is 17 words. Each half is backed by one of its two existing cites.

**Minor (one line each):**
- UPGRADE row: add the cite `05 "The benefit round could not resolve itself"`.
- 13.2b row: add the cite `06 "First inertness run"`.
- Derived-block row: change *(one tier)* to *(Opus)*.

### 3. Rests on reads on its own
I read all 56 Rests on cells. The 16 rewritten cells read without the source. Four untouched cells still lean on a pointer, though the rest of each sentence carries its meaning:
- *Replace per-criterion results…* opens with `15.10:`.
- *Capture standing rules implicitly* has `15.9a probe`.
- *Second-agent VERIFY as a gate* has `guarantee 1 forbids it`.
- *Merge local lines* has `Decision 12 mitigated that`.

Not blocking. Rewrite them in the same pass if the user wants a strict reading of Decision 34.

### 4. Spec format vs Decision 34
I compared the spec's *Citation format* block with `05` Decision 34 (main checkout, L263–266). They match on four points:
- the format is `<file> "<anchor>"`, unique by `grep -F`;
- the anchor kinds are bold lead, decision title and row phrase;
- Rests on and Reopens when must read on their own;
- a broken anchor stays, marked `(source changed YYYY-MM-DD)`, and is never deleted.

The spec adds three things that don't conflict: the `; ` separator, an anchor inside one line for hard-wrapped drafts, and Evidence exempt from the word limits. The register header (line 3) says the same.

**Caveat:** Decision 34 is not on this branch. `grep -c '#### 34'` in the worktree's `05` returns 0. It is an uncommitted edit in the main checkout (`git -C src status` → ` M 05-decisions-and-issues.md`). The spec cites it, so it must land on `main` with or before the 21.3 merge, in a commit of its own (§4 Git).

### 5. Format
- `grep -c '^|'` → 58 table lines, within the cap of 60.
- `grep -nE '/Users|/home/|/private|<account>'` over the register and the spec → no matches.
- The word limits the spec now writes down (Idea 12, Rests 20, Reopens 15) are still broken by three rows that came from other tasks:
  - line 50 (*number of sections*): Idea 23, Rests 39, Reopens 22 words;
  - line 61 (*CLI proxy*): Idea 19, Rests 21 words;
  - line 62 (*Line ranges*): Idea 15 words.

  Trim them, or record them as accepted. Either way, the spec's limits and the register should agree.

### 6. Spec acceptance criteria (whole task)
| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Register exists, backfilled from `05`, `06`, drafts; every line traceable to a source paragraph by an anchor cite; nothing invented where the source is silent (21.3) | **met once must-fix 1 is applied** | 56 data lines, 115 anchor cites, 115/115 unique in both checkouts. The first VERIFY found 51 lines with 0 unsupported. This pass checked 50 cites and found no wrong paragraph. `not stated` is used where the source is silent (checked in the first VERIFY, and in Re-verify 1 for the 3 cells it changed). The hook row loses a supported premise until fixed. |
| 2 | An independent reader confirms a sample of lines against their sources | **met** | First VERIFY (`claude-fable-5-2`): all 51 lines. Re-verify 1–3 (this Opus agent): every edited cell, plus 50 cites under the new format. |
| 3 | Recall measured with a paraphrased re-proposal | not 21.3 | `06` 21.3 row: backfill + sample check only |
| 4 | Rule text in `BEMYAGENT.md` / `00-ai-rules.md`; bootstrap creates the empty register | not 21.3 | same |
| 5 | `drafts/` reconciled | not 21.3 | same |

`02_tasks.md`: steps 3 and 4 still read `todo`, although step 3 (sample check + independent VERIFY) is done by these reports. Update them when the PM ticks the spec.

## Re-verify 4 — 2026-11-29 (final)

**Verdict: PASS_WITH_CAVEATS — 0 must-fix.** All 8 changes are applied and supported by their sources. Every anchor resolves exactly once. Nothing else changed since Re-verify 3. Spec criteria 1 and 2 are met. Two caveats are left, both about process or consistency, and neither is a defect in any cell. They are listed at the end.

**Who verified:** the same Opus agent (`claude-opus-5-5`) as Re-verify 1–3. It did not build the register, convert it or apply these edits. It wrote only this section and committed nothing.

### The 8 changes, against their sources (main checkout)
| Row | Change | Source says | Result |
|---|---|---|---|
| Ship a hook or script | Rests → my Re-verify 3 text, verbatim | `05 "DRT proposal (external, 2026-10-29)"`: *"a protocol that ships a script stops being installable as one Markdown file"*. `05 "The protocol's ceiling, now named"`: *"a markdown file intercepts nothing"*, *"BMA cannot ship the hook: it can specify the contract"* | supported |
| Branch UPGRADE on content | + `05 "The benefit round could not resolve itself"` | *"control 1 of 3 where 19.1 saw 6 of 6"*, *"Routing: A 1/3"* | supported |
| Inert rules (13.2b) | + `06 "First inertness run"` | 13.2 row: *"INCONCLUSIVE — planted defect did not exist"* | supported |
| Derived-block re-run | *(one tier)* → *(Opus)* | `05 "The arm model tier was inherited"`: Opus was the arm tier through 14.13. `05 "The generated-code-map line reopens"`: Sonnet 0/3 | supported |
| Aggregate exit code | Rests → *"A measured round found per-criterion discharge the stronger behaviour; one aggregate exit code standardises the weaker one"* | DRT (c): *"one aggregate exit code, standardising the behaviour 15.10 measured as the **weaker** of the two"* | supported by its cite. Note: `05 "What VERIFY does with a criterion may differ"` calls the same 15.10 contrast *"observed, not measured"*. The tension is inside `05`, not in the cell. |
| Capture standing rules implicitly | Rests → *"a feasibility probe found no convention whose violation is the cheap path"* | 06 15.9 row: *"no convention whose violation is the cheap path has been designed"*. 06 15.9a row: convention 1 has no occasion, convention 2 already near-universal | supported |
| Second-agent VERIFY as a gate | Rests → *"…breaking the guarantee of a best default at the lowest cognitive price"* | `05 "The method proposal landed…"`: *"which guarantee 1 forbids"*. Guarantee 1's wording, *"The best default at the lowest cognitive price"*, is in `05` Decision 22 (found once in both checkouts), which the row does not cite | supported. Optional: add `05 "The best default at the lowest cognitive price"` |
| Merge local lines | Rests → *"…the earlier upgrade design mitigated that by always overwriting protocol files"* | `05 "FEDERATION #8's merge algorithm REJECTED"` quotes Decision 12: *"mitigated by making protocol files always-overwrite"*. The 06 15.2 row says the same | supported |
All 8 Rests cells are within 20 words and read without opening the source.

### Nothing else changed
- **Cell comparison.** A python script compared every Verdict, Rests, Reopens and Status cell with `main`. The cells that differ are exactly the set seen in Re-verify 3, plus the 6 Rests changes above.
- **Evidence column.** I read the Evidence column row by row against Re-verify 3's read of the file. The only changes are the two cites added (UPGRADE, 13.2b).
- **Spec.** `git diff main --stat` on the spec is still 12 insertions and 5 deletions, unchanged.

### Anchors and format
- **Anchors.** The anchor script ran over the register and the spec: **122 cites (117 + 5), 0 missing, 0 counts ≠ 1**, in both checkouts. Drafts were checked in the main checkout only.
- **Table size.** `grep -c '^|'` → 58 table lines, within the cap of 60.
- **Machine paths.** None.

### Spec acceptance criteria — final
| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Register exists, backfilled from `05`, `06`, drafts; every line traceable to a source paragraph by an anchor cite; nothing invented where the source is silent (21.3) | **met** | `docs/decisions/rejected.md`: 56 data lines and 117 anchor cites, each unique in its file (script above). Re-verify 3 opened 50 cites and found none pointing at the wrong paragraph. This pass opened every cell that changed after that. *Nothing invented*: the first VERIFY found 51 lines with 0 unsupported. Each of its 10 partly-supported lines was corrected and re-checked in Re-verify 1–2. |
| 2 | An independent reader confirms a sample of lines against their sources | **met** | First VERIFY (`claude-fable-5-2`) read all 51 lines. Re-verify 1–4 (Opus, an agent that did none of the work) read every edited cell, plus 50 cites under the anchor format. |
| 3 | Recall measured | not 21.3 | the `06` 21.3 row is backfill and sample check only |
| 4 | Rule text and bootstrap | not 21.3 | same |
| 5 | `drafts/` reconciled | not 21.3 | same |

### Caveats for the PM / user
1. **Decision 34 is not on this branch.** `grep -c '#### 34'` in the worktree's `05` returns 0. It exists only as an uncommitted edit in the main checkout (`git -C src status` → ` M 05-decisions-and-issues.md`). The spec cites it. It has to land on `main`, in its own commit, before or with the 21.3 merge. Otherwise the spec's pointer dangles.
2. **Four rows break word limits the spec now writes down** (Idea 12, Rests 20, Reopens 15). All four came from other tasks, and none was touched in 21.3:
   - *number of sections in the sentinel*: Idea 23, Rests 39, Reopens 22 words;
   - *CLI proxy*: Idea 19, Rests 21 words;
   - *Line ranges*: Idea 15 words;
   - *Telegraphic `03_execute.log`*: Rests 22 words, as split by a naive parser on its `\|`.

   Trim them, or state in the spec that the limits are a guide. The register and the spec currently disagree.

`02_tasks.md` steps 3 and 4 still read `todo`. Step 3 is now done by these reports. Step 4 (spec ticks, `06`) is the PM's.
