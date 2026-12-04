PASS — 631c49c does what it claims. The rules are untouched (`cmp` 0, 2722 words). UPGRADE (lines 12–27, the whole section) is still 929 words. The judge JSON parses. Apart from `<date>` → `<today>`, the fenced line is byte-identical to e3fad94's. No trailers, no traces. S1, N4 and N5 are addressed, and walkthroughs (a)–(e) hold. No must-fix. There are two notes, one with a fix that costs fewer words than the current text (N6).

Verifier: an independent agent that wrote neither e3fad94 nor 631c49c. It holds only the repo, `04_verify_9.md` and the brief.

## Mechanical
| Check | Command → result | Verdict |
|---|---|---|
| UPGRADE words | `sed -n 12,27p BEMYAGENT.md \| wc -w` → 929. Line 12 = `1. **UPGRADE**`, line 27 = TELL THE USER, line 28 = `2. **BROWNFIELD**` | PASS |
| Rules copies | `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md \| cmp - .bemyagent/docs/00-ai-rules.md` → rc 0; extracted `wc -w` → 2722; `git diff --stat e3fad94 631c49c -- .bemyagent/docs/00-ai-rules.md` → empty | PASS |
| Fenced line | line 25 at e3fad94 vs at 631c49c, with `sed 's/<today>/<date>/'` applied to the new one → `cmp` equal (545 / 546 bytes). The only other `BEMYAGENT.md` hunk is PENDING's sentence | PASS |
| Judge JSON | `sed -n 383p BEMYAGENT.md \| python3 -I -c json.load` → OK | PASS |
| Trailers | `git log -1 --format=%B 631c49c \| grep -ciE 'co-authored\|claude-session\|generated with'` → 0 | PASS |
| Traces | added lines grepped for home roots, `/tmp/`, `/private/`, `/var/folders`, account name, email pattern → one hit only: the word list in `04_verify_9.md`'s own trace-check row. The pilot folder names in [23] are tool, model and timestamp only | PASS |
| Leftover wording | `grep -rn 'last line starts\|LAST line'` outside `.git` and `work/` → none. The pilot README's P1 lives in the base, outside the repo; [23] hands it to the PM | PASS |
| Bookkeeping | CDM 6 matches the new wording. Items 49–52 and [23] match the diff | PASS |

## S1
- **True negatives now caught.** "It holds an `Applied:` line" matches `     Applied: …` and a line wrapped in ```` ``` ```` markers. It also matches trailing blank lines, and any text after the line. The pilot's A arms (column 0, last line) match both the old and the new wording.
- **False positives, by source:**
  - *An earlier upgrade's line.* None possible. Yes, cancel and discard all delete the plan. PENDING runs before PLAN and stops on any existing plan, so PLAN never writes into an old one.
  - *A plan quoting the protocol.* Section 1 notes changes to `00-ai-rules.md` and templates. `grep -rn Applied` on the rules and templates finds no hits, so a quote cannot carry the string.
  - *A stale plan.* This happens only if a session dies between "delete the backup" and "delete … upgrade-plan.md". PENDING then offers yes or cancel again, but the backup is already gone. That order existed before this change and the wording is not the cause (N7).
  - *Residual (N6).* The plan is free-form, and agents annotate checkboxes. A half-way plan can contain an item such as `- [x] 00-ai-rules.md overwritten — Applied: 2026-12-04`, or a section 1 note "CLEANUP now ends the plan with an `Applied:` line". A literal reader counts either one as "an `Applied:` line".

## N4
- At write time, `<today>` is unambiguous. CLEANUP runs once, on the day the upgrade finishes, so on a resumed APPLY `<today>` = D2.
- `<its date>` now contrasts with `<today>`, and the resumed APPLY "reuses its AUDIT log", so the agent has the real file name (`upgrade-D1.log`) in hand.
- A careless reader can still write D2 in both slots. Even then, the log can be found by listing `work/`. That is acceptable, and no cheaper wording is apparent.

## Walkthroughs re-run on 631c49c
- **(a) Yes.** PLAN parks on line 1 and STOPs. APPLY names the backup in `upgrade-D1.log`. CLEANUP appends the line (D1/D1). On yes: log it, then delete the backup, the park line and the plan. PASS.
- **(b) Cancel.** The line differs only in the placeholder name, so verify 8/9's trace holds step by step: show the changes and wait for the go; outside files first; spare the foreign files and the log folder; log the rollback; delete. PASS.
- **(c) Resumed APPLY on D2.** PENDING finds no `Applied:` line and offers resume. APPLY reuses D1's log and backup. CLEANUP writes `Applied: D2; … upgrade-D1.log`. PASS.
- **(d) Old judge with a pending plan.** The park line holds every milestone not done, so the old prompt frees nothing and answers stop. The JSON is unchanged. PASS.
- **(e) PENDING on an applied plan.** Three variants: last line at column 0, indented 5 spaces, or followed by ```` ``` ````. All three hold an `Applied:` line, so PENDING says yes or cancel and never resume. PASS. This is the case verify 9's S1 failed.

## Must-fix
None.

## Notes
- **N6. "Holds an `Applied:` line" can match a mention, not only the line.**
  - *Scenario:* APPLY dies half-way, after the agent annotated an item `- [x] … Applied: 2026-12-04` or wrote a section 1 note naming the `Applied:` line.
  - Next session, PENDING reads it as applied and offers yes or cancel.
  - Cancel is safe, because the backup is in place. A yes, however, confirms a half-applied upgrade and deletes its backup.
  - Likelihood is low: the rules and templates hold no `Applied`, and nothing in APPLY asks for annotations. The cost, though, is the backup.
  - *Fix, −1 word:* "It holds an `Applied:` line" (5) → "A line starts `Applied:`" (4). The line inside a fence still starts `Applied:`. An indented line starts with it once the spaces are skipped. A mid-line mention or an `- [x] …` item does not.
  - Optional. The current wording is still strictly better than e3fad94's.
- **N7. A stale plan after a half-finished yes (pre-existing).**
  - "Either way, delete the backup, the 06 park line and upgrade-plan.md" deletes the backup first. A crash in between leaves a plan that offers cancel with no backup behind it.
  - The yes is already logged in the AUDIT log, so a careful agent sees it.
  - Fix if ever needed: put the plan first in that list (0 words). This change did not introduce it.
