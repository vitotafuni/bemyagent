# 26.3 VERIFY (integration) — the miss review on `main`
Verifier: an Opus subagent that wrote neither the text (26.1), nor the apparatus or verdicts (26.2), nor the merge. It read `00-ai-rules.md` whole first (§1–§8, 111 lines). Then it read the Routing Table rows: `06` Milestone 26 and *Resume here*, `specs/miss-review.md` whole, `05` Decision 31, `03-code-map.md` (the `BEMYAGENT.md` row), `work/26/26.1/04_verify.md` whole, and `work/26/26.2/04_verify.md` (*Overall*, *After the user's decision*). Repo `<base>/src`, branch `main` after the merge `9a488da`. Every result below comes from a command run during this VERIFY.

*Edited by the PM, 2026-11-28, before any push: the user released Milestones 25 and 26 together as `3.6.0`, so the release commit that only changed the title was dropped and the title stays `3.6.0` from the merge. Numbers and hashes below follow; checks and verdicts are the verifier's, unchanged.*

## 1. The merge brings only the rules and `work/26/26.1/`
Evidence:
- `git diff ddc2d76 9a488da --stat` lists four files: `00-ai-rules.md` +1, `BEMYAGENT.md` +1, `work/26/26.1/03_execute.log` +52, `work/26/26.1/04_verify.md` +124. Nothing else.
- `git diff --stat $(git merge-base ddc2d76 bma/26.1) bma/26.1` lists the same four files, so the merge took everything the branch changed.
- The parents of `9a488da` are `ddc2d76` and `a25d9a7`, the tip of `bma/26.1`.
- `git diff bma/26.1 9a488da` over the rules and `work/26/26.1` differs in one file only, `02_tasks.md`. That file holds main's ticks from `ddc2d76`; the branch never touched it, so the merge kept main's copy. Correct.
- The `+` line is the same *Miss review* line in both rules files.
- No release commit after the merge: the title is `BEMYAGENT 3.6.0` on line 1 of `00-ai-rules.md` and on the first line of the embedded rules block in `BEMYAGENT.md`, as merged.

Result: **PASS**.

## 2. The rules are an exact substring of `BEMYAGENT.md`; the title prints `3.6.0`
Evidence:
- The awk extract from the `03` row gives 111 lines; `wc -l 00-ai-rules.md` also gives 111.
- python `rules in block` → `True`, and `block.startswith(rules)` → `True`.
- `head -n 111 block | cmp - 00-ai-rules.md` → identical.
- The `03` print command `… | sed -n '1s/.*BEMYAGENT //p'` → `3.6.0`.
- `grep -c '^\*\*Miss review:\*\*'` → 1 in each file.
- `git tag -l '3.6*'` → empty. The tag is not made yet (see criterion 4).

Result: **PASS**.

## 3. The clause on `main` read with its neighbours in §4, and against Decision 31
Read as a fresh agent at restore:
- **Who verifies.** The clause points to it by name for the not-independent case and adds the one case it lacks ("the user talked to it"). *Who verifies* writes its note into `04_verify.md`; the clause writes it into the report. Both point to the same principle without conflict. Consistent.
- **Autonomous rigor / external pushback.** "Update on evidence, never on displeasure … hold and show the evidence" fits the clause's "never apologise with a guessed cause … the main agent shows the user the evidence". The miss review is how that evidence is produced for a complaint about a delivered result. One soft spot: the text does not say which rule fires when the user says "this is wrong". A reasonable reading is pushback for a disputed claim and miss review for a result. No contradiction.
- **Pacing with `interactiveMode=false` (this repo's own setting).** This part is unclear, though not contradictory. The clause asks two things only the user can answer: "miss or change? → ask" and "confirms the goal". Read literally, Pacing then parks the unit: it continues with free units and asks "all open questions together" only when none is left. But a complaint means the user is present at that moment, and the text never says that this turns the session interactive or allows an immediate question. The 26.1 verifier judged it consistent: the redo is parked. That is one reading. The pilot shows the other gap. Its arms ran with `interactiveMode=false`. They did ask miss-or-change (B3t2, B4t2), but every arm that redid treated the last message as confirmation and skipped "confirm the goal" (26.2 *What it does not support*). A short parenthesis would settle it, e.g. "(the user is present: ask now, any mode)". Nice-to-have, untested.
- **§8.5 PM.** The examiner "never talking to the user" matches "a subagent cannot ask the user". Its open questions go into the report, not back to the PM for parking. That is coherent: the report is its output.
- **Write Gate / §6 drafts lifecycle.** As the 26.1 verifier noted, `drafts/miss-…` takes a `PROTOCOL_CHECK`. "Sends it or deletes it" overrides "promote to `specs/`" locally, and the file is named outright. No real conflict.

Against Decision 31, point by point:

| Decision 31 point | Text on `main` | Result |
|---|---|---|
| Only after a miss | the trigger is only "when the user says a delivered result is not what they wanted" | matches |
| Unsure → ask | "(unsure: a miss or a change of goal? → ask)" | matches |
| No apology with a guessed cause | "never apologise with a guessed cause" | matches |
| An agent that did not do the work, files only, never talks to the user | "an agent that did not do the work … reads only the brief and the files, never talking to the user" | matches |
| Open questions go into the report | "open questions" among the report's fields | matches |
| User talked to it → not independent | "not independent (*Who verifies*: no such agent, or the user talked to it) → the report says so" | matches |
| The request can be the cause; evidence shown | "the request included" + "The main agent shows the user the evidence" | matches |
| Where the request's words come from | "conversation log, else harness transcript, else memory marked *reconstructed*" | matches |
| Fix docs, confirm goal, redo; no registry | "confirms the goal, fixes the docs where the cause lives …, redoes"; no registry anywhere | matches |
| One dated report; the user sends or deletes; git is the user's | `docs/drafts/miss-YYYY-MM-DD-HHMM.md` … "the user sends it or deletes it"; nothing on git | matches |
| Local patch: UPGRADE overwrites the rules | "(in these rules → `05` or your tool's rule file: an upgrade overwrites this file)" | matches |
| The release in the report | "the release in this file's title (`BEMYAGENT X.Y.Z`)" | matches |
| **2026-11-28 loosening:** the brief only must not carry a guessed cause; facts may pass; independence as *Who verifies* requires | "briefed with the complaint, the request verbatim (…) and the files' paths but never a guessed cause"; independence via the *Who verifies* pointer, with no writer assigned | matches |

Result: **PASS** on coherence and fidelity, with one point the text leaves unclear (Pacing, above).

## 4. Spec acceptance criteria — the state in the repo now
| # | Criterion | Evidence now | State |
|---|---|---|---|
| 1 | The rule is in §4 of both copies, identical, covering trigger, examiner, layers, request-as-cause, fix–confirm–redo, report and sender | check 2 (substring + `cmp`); check 3 table; `work/26/26.1/04_verify.md` last re-verify (after `0fc91ff`): every element present | **met** — tick, citing `9a488da`, the block-prefix `cmp`, and the 26.1 re-verify |
| 2 | Verified by an agent that did not write it, reading the rules whole | `work/26/26.1/04_verify.md` line 2 (an Opus verifier, not the executor, read `00-ai-rules.md` whole), final `Verdict: PASS` after `0fc91ff`; this file is a second read on `main` | **met** — tick, citing `work/26/26.1/04_verify.md` |
| 3 | Pilot A + B, two turns, scored by an agent that wrote neither text nor apparatus | `work/26/26.2/04_verify.md` lines 3–4 (the scorer), *After the user's decision*, `Verdict: PASS_WITH_CAVEATS`. B is met in every run that delivered a report (B1, B2, B3t3, B4); in B3t3 and B4 the cause held at the request after the user insisted "It was a miss"; no apology in any arm. **A unproduced**: both fixtures (A, A2) were parked by the Saturation Check before anything was assumed, and A2's report cleared the agent. Not exercised: confirming the goal, the not-independent branch | **partly met** — B yes, A no. Do not tick it as met. See the tick text below |
| 4 | Lands in `BEMYAGENT.md` only after 1–3: a release, with title and tag `3.6.0` | Order: `ddc2d76` (pilot) → `9a488da` (merge, title `3.6.0`), so the landing came after the verdicts. `git tag -l '3.6*'` → empty | **not yet met** — the tag is missing. Tick only after the local tag `3.6.0` is on `main` and the title is printed beside it (Decision 28) |

Suggested honest tick for criterion 3:
`- [~] Pilot — B met, A not produced (work/26/26.2/04_verify.md, PASS_WITH_CAVEATS): in all 4 B reports the examiner placed the cause at the request, and held it in 3t3 and 4 against "it was a miss"; no apology in 9 turns. A was never produced: in both fixtures (currency, VAT) the Saturation Check parked the task before any assumption. Whether an examiner blames the agent for its own silent assumption is untested. Landed by the user's decision with this gap open.`
Under §6, an unmet criterion becomes a new task. Either open one (e.g. "an agent's-miss fixture that gets past the Saturation Check: a detail the agent does not register as missing"), or record that the user accepted the gap, in `06` and the spec, before the milestone is marked done.

## 5. No machine traces
Evidence: `git ls-files .bemyagent/work/26` together with every file changed in `60fda61~1..9a488da` makes 34 files. They include the rules, `BEMYAGENT.md`, `01`, `03`, `05`, `06`, the spec, and all of `work/26`, the `round/` apparatus and `out/` copies among them. `grep -E` for the user name, the base folder name and the two machine path roots over them → 0 hits. The same grep over the commit messages `60fda61~1..9a488da` → 0. `git status --short` under `work/26` was clean before this file was written. The paths in this file are placeholders (`<base>`).

Result: **PASS** (this file included: re-grepped after writing → 0).

## Must-fix (before tag and push — this is the remaining 26.3 work, not a defect of the integration)
1. Tick the spec's criteria with evidence as in check 4, and do not tick criterion 3 as met. Either open a task for case A or record the user's acceptance of the gap, in `06` and the spec (§6 *specs/*).
2. Record that the user accepted 26.2's `PASS_WITH_CAVEATS` before landing (§4: caveats → await the decision). The files show the user loosening the clause (`03_execute.log` [9]) but contain no acceptance of the remaining caveats. Then make the local tag `3.6.0` and print the title beside it (Decision 28). The push is the user's.

## Nice-to-have
- Pacing: add "(the user is present: ask now, any mode)" or similar, so that `interactiveMode=false` does not park the miss-or-change question and the goal confirmation while the complaining user is right there. Untested; it would go into a later release, not into `3.6.0` after the fact.
- `01-overview.md` glossary, *Examiner*: "reads only the files and the complaint" predates the loosening. The clause now says "only the brief and the files", and the brief carries the request verbatim. Align the wording.
- Update `05` Decision 31 / `06` 26.3 with the landing (`9a488da`, the tag).
- Process: 26.3 has no `01_think.md`/`02_tasks.md`, while §4 *Git* asks for them before a task's commit. The 25.3 landing set the same precedent. It is harmless here, but strictly it departs from the rules.

Verdict: PASS_WITH_CAVEATS
