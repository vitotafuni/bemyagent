PASS_WITH_CAVEATS — 25a38a3 does what it claims. Every mechanical check passes: UPGRADE is 935 words, at the limit; the rules copies are equal (2735 words); the JSON parses; the title is 3.6.0; there are no trailers or traces; the `Applied:` line is byte-identical to 631c49c's up to "Either way". T2, N7 and T1 are addressed, and walkthroughs (a)–(f) hold. No must-fix. One caveat for the user: with a cut `Applied:` line, a cancel is now offered, but nothing in either file leads to its safety steps (C1). Five notes follow it.

Verifier: an independent agent that wrote neither 631c49c nor 25a38a3. It held only the repo, `04_verify_10.md`, the pilot score (`score-claude.md`, in the pilot folder in the base) and the brief. The user's rulings of 2026-12-05 (limit 935, T1 option (a)) were taken from the brief and `05`; they were not checked against a conversation log.

## Mechanical
| Check | Command → result | Verdict |
|---|---|---|
| UPGRADE words | `sed -n 12,27p BEMYAGENT.md \| wc -w` → 935. Line 12 = `1. **UPGRADE**`, line 27 = TELL THE USER, line 28 = `2. **BROWNFIELD**` | PASS (= 935) |
| Rules copies | `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md \| cmp - .bemyagent/docs/00-ai-rules.md` → rc 0; extracted `wc -w` → 2735; at 631c49c → 2722 (+13); worktree = commit for both files | PASS |
| Judge JSON | line 383, leading spaces stripped, `python3 -I -m json.tool` → rc 0 | PASS |
| Title | `00-ai-rules.md` line 1 and `BEMYAGENT.md` line 38: `BEMYAGENT 3.6.0` | PASS |
| Trailers | `git log -1 --format=%B 25a38a3 \| grep -ciE 'co-authored\|claude-session\|generated with'` → 0 | PASS |
| Traces | added lines grepped for home roots, `/tmp/`, `/private/`, `/var/folders`, the account name, an email pattern → one hit: the trace-check row of `04_verify_10.md`, which is a word list | PASS |
| Fenced line | line 25 at 631c49c and at 25a38a3, both cut at " Either way," → `diff` equal. Old tail: "delete the backup, the 06 park line and upgrade-plan.md." New tail: "delete upgrade-plan.md, the backup, then the 06 park line." (546 → 548 bytes) | PASS |
| Scope | `git diff --name-only 631c49c 25a38a3` → the two rules copies, `05`, and `work/29/29.1/` (`02`, `03`, `04_verify_10.md`) | PASS |

## T2: when the park line goes
- **PLAN.** "until confirmed, cancelled or discarded". The subject is "the upgrade". "Confirm" is the word TELL THE USER and §2.0 use for the yes after APPLY. PLAN calls the plan's yes "Approval", a different word.
- **APPLY.** It executes "approved items only". The park line is not an item in sections 1–7, so nothing at APPLY removes it.
- **AUDIT.** It says nothing about the park line.
- **CLEANUP.** "Keep `upgrade-plan.md` and the `06` park line" is explicit.
- **The `Applied:` line.** It deletes the park line last, on a yes or a cancel.
- **Residual.** An agent at PLAN can still write "remove the park line" into its own plan as an item, as three run-1 plans in the pilot wrote "removed at CLEANUP". "Approval covers every item not excluded" would then cover it. CLEANUP's "Keep" now contradicts such an item, but only after APPLY. The pilot's A-old regression run is the test, as the score proposes. This is not a text defect.

## N7: every partial state of the deletions
| Stop after | What is left | §2.0 / PENDING | 3.6.0 judge | New judge (§8.6) | Verdict |
|---|---|---|---|---|---|
| "Yes: log it" (or the rollback) | plan, backup, park line | yes or cancel again. Cancel can still run, because the backup is in place | park line holds every milestone → stop | plan exists → stop | safe |
| deleting the plan | backup, park line | §2.0 and PENDING are silent (no plan). Quick Resume reads line 1 of `06`: blocked, awaiting the user, naming `upgrade-plan.md` | stop | no unit free → stop | safe; see N3 |
| deleting the backup | park line | as above | stop | stop | safe; see N3 |
| all three | nothing | — | — | — | done |

- No state leaves a plan that offers a cancel with no backup behind it. This was the old order's harmful state (verify 10 N7), and it is gone.
- Every partial state keeps new work blocked, under both judges.
- **"The `06` park line stays" in §2.0 against the deletion.** The plan goes first, so once the park line is deleted §2.0's condition ("if `upgrade-plan.md` exists") is already false. The two sentences never conflict in time. The order makes "stays" coherent.
- **PENDING's discard.** "deletes the plan and its park line" already names the plan first. Its backup branch cancels as the line says, so it inherits the new order.
- **The log copy in the backup (asked).**
  - `git check-ignore -v .bemyagent.bak-20261205-1200/log/x.md` → rc 1: not ignored. `.gitignore` names `.bemyagent/log/`, which does not match the copy.
  - The risk is not new. The default backup (APPLY, unchanged since 631c49c) holds the copy for the whole time an upgrade is pending, and TELL THE USER's "Never commit the backup" is the only guard.
  - The new order adds one state: an orphan backup beside a stale park line. That state lasts only until someone acts on the park line (N3).

## T1: §2.0 read with only the rules
- **The whole line.**
  - "yes or cancel, as its `Applied:` line … says" sends the agent to the line, which holds both procedures.
  - "the `06` park line stays" answers haiku's F-short misreading of the park line as a stray marker.
  - Both failures seen in the pilot (sonnet offered no cancel; haiku moved the park line) are addressed in the text.
- **A cut line (ending after "…log.").**
  - The line exists, so "else `BEMYAGENT.md` PENDING" does not fire.
  - The agent now offers yes and cancel and keeps the park line, which is better than 631c49c.
  - The cancel's steps are missing, though: show first, outside files first, spare the log folder and the foreign files, no git reset, log anew. → C1.
- **"`BEMYAGENT.md` PENDING" and §8.6.** They are consistent. §8.6 says the judge stops while `upgrade-plan.md` exists and never reads the `Applied:` line, and the judge prompt (line 383) says the same. §2.0 adds nothing that the judge has to know.
- **A plan with no `Applied:` line (stopped at PLAN, or a half-done APPLY).**
  - §2.0 now opens with "yes or cancel", and the redirect to PENDING sits inside a parenthesis.
  - A rules-only agent that skips the parenthesis could offer "yes or cancel" on a half-applied plan → N5.

## Walkthroughs re-run on 25a38a3
- **(a) Yes.** PLAN writes the park line on line 1 of `06` and STOPs until confirmed. Approval covers every item. APPLY names the backup in `upgrade-D1.log` before the first change. CLEANUP keeps the plan and the park line and appends the line (D1/D1). On yes: log it, then delete the plan, the backup, then the park line. PASS.
- **(b) Cancel.** The line is unchanged up to "log the rollback anew": show and wait for the go; outside files first; created files deleted; foreign files and the log folder spared; no git reset; log anew. Then plan, backup, park line. The 06 restored from the backup still holds the park line, because PLAN wrote it before APPLY, so the last deletion has a target. PASS.
- **(c) Resumed APPLY on D2.**
  - With no `Applied:` line, §2.0 routes to PENDING, which offers resume.
  - APPLY reuses D1's log and backup, and CLEANUP writes `Applied: D2; … upgrade-D1.log`.
  - The text involved is unchanged. PASS.
- **(d) The 3.6.0 judge with a pending plan.** The park line holds every milestone not done, and CLEANUP now keeps it explicitly, so the old judge finds no free unit and answers stop. PASS. The fix strengthens this case: T2's scenario was the one way 2.1 became free under this judge.
- **(e) PENDING on an applied plan.** PENDING is unchanged; it says yes or cancel, never resume. PASS.
- **(f) Discard.** The backup branch cancels as the line says, and inherits the new order. The no-backup branch deletes the plan, then its park line. PASS.

## Must-fix
None.

## Caveat (the user decides)
- **C1. A cut `Applied:` line: a cancel is offered with no safety steps, and no text leads to them.**
  - *Scenario:*
    - The plan ends "Applied: 2026-12-05; awaiting confirmation; backup named in .bemyagent/work/upgrade-2026-12-05.log."
    - A fresh rules-only session offers cancel (§2.0) and the user says cancel.
    - The agent improvises from the AUDIT log. It could restore `.bemyagent/` whole over the current conversation-log folder, or run `git checkout .`, without first showing what the cancel undoes.
  - The route through `BEMYAGENT.md` does not cover this either:
    - PENDING says "awaits yes or cancel (TELL THE USER)";
    - TELL THE USER says "as the plan's `Applied:` line says", which is the cut line again;
    - only PENDING's discard branch names "CLEANUP's `Applied:` line";
    - Step 4 item 7 may already have had the user delete `BEMYAGENT.md`.
  - *Weight:* this is off-distribution. All 3 Claude arms that applied wrote the whole line, and the fenced block exists to prevent cuts. It is no worse than 631c49c, which offered no cancel at all.
  - *Optional 0-word fix, `BEMYAGENT.md` only:* in TELL THE USER, "as the plan's `Applied:` line says" → "as CLEANUP's `Applied:` line says". The procedure does not depend on the dates. Rules-only agents are not helped by this.
  - *Verdict:* acceptable under ruling (a), not a must-fix. The user should know the residual is untested.

## Notes
- **N1. "ending the plan" after "the `06` park line".**
  - In §3 of the rules, "plan" means `06-implementation-plan.md` ("rules > plan > memory"). The CLEANUP sentence now puts "the plan" right after "`06`".
  - *Scenario:* an agent appends the `Applied:` line to `06`. The next session's PENDING then finds no `Applied:` line in `upgrade-plan.md` and offers *resume*, which T1 of round 11 was built to prevent.
  - *Likelihood:* low. Step 0 otherwise uses "the plan" only for `upgrade-plan.md`, and the line itself says "the foreign files this plan lists (section 6)".
  - *Fix, −1 word:* "Keep the `06` park line and `upgrade-plan.md`, ending it with …". "It" binds to the nearer noun, as it did before this change.
- **N2. "the `06` park line stays" has no end point in §2.0.**
  - A literal reader could keep the park line after the yes.
  - The new deletion order already answers this (see N7 above), so no change is needed. The outcome would in any case be safe: everything stays blocked and the next session asks.
- **N3. A stale park line with no plan has no rule of its own.**
  - After a stop past the first deletion, line 1 of `06` names `upgrade-plan.md`, which no longer exists.
  - Running `BEMYAGENT.md` again gives VERSION "already on x.y.z — nothing to upgrade". Nothing removes the line, and nothing points to the orphan backup, whose name is only in the AUDIT log.
  - Agents ask the user (Quick Resume reads it first), so this fails safe.
  - It is the cost of the order the executor chose, and it is named in `05`. The `05` bullet's last clause ("a backup left alone, its plan gone, would sit unseen") reads as if the order prevents that. It prevents only a backup with neither the plan nor the park line.
- **N4. V4 N5 is narrower than the round-13 regression row says.**
  - A cancel restores `.bemyagent/` whole, `upgrade-plan.md` included. The backup was taken at APPLY, before CLEANUP, so the restored plan has no `Applied:` line.
  - A stop between the restore and the first deletion then leaves an "incomplete" plan. PENDING offers *resume* or *discard*, not cancel.
  - Discard still cancels, because the backup is in place. Resume would re-apply.
  - This existed before this change and was not introduced by it. The row's "a second cancel can run" holds only through discard.
- **N5. §2.0 and a plan with no `Applied:` line.**
  - "yes or cancel" now leads the sentence, and the redirect to PENDING is in a parenthesis.
  - *Scenario:* a half-done APPLY. A rules-only agent that does not open `BEMYAGENT.md` (no F arm opened it) offers "yes", then deletes the plan, the backup and the park line of a half-applied upgrade.
  - *Likelihood:* low. The parenthesis names the file, and with no line to follow, the agent has no yes procedure to run.
  - No change is proposed. Worth one F arm with a half-applied plan in 29.2.
