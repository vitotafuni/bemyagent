FAIL — all 21 checklist items and the 9 CDM criteria hold as written, but two must-fix: the user's rulings of 2026-12-01 are in no project file (`05` Decision 36 still describes round 1), and a cancel does not say the copy of `.bemyagent/` goes away, which leaves a stale copy that a later *discard* would restore.

# 29.1 — VERIFY 3 (independent, whole branch 93b05ca..531b3b7)
Verifier: a separate agent that wrote none of 29.1 and did neither earlier VERIFY. I read `00-ai-rules.md` whole first (one read, 112 lines, §1–§8). Routing row: `06` (Milestone 29.0). I read `04_verify.md` and `04_verify_2.md` but did not rely on them. Every piece of evidence below comes from a command run during this VERIFY in the worktree on `bma/29.1` @ 531b3b7.

## CDM criteria
1. `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md | cmp - .bemyagent/docs/00-ai-rules.md` → `cmp_rc=0`. PASS.
2. Line 1 of both copies: `# AI Rules & TTEV Workflow — BEMYAGENT 3.6.0`. PASS.
3. `grep -c 'Delete \`upgrade-plan.md\`\. ' BEMYAGENT.md` → 0. `Applied` matches on line 13 (PENDING: "Its last line starts `Applied:`") and line 23 (CLEANUP: "the line `Applied: <date>; …`"). Both use the same prefix. PASS.
4. The judge line, extracted, passes `python3 -I -m json.tool` (`json_rc=0`). `grep -c '.bemyagent/upgrade-plan.md exists'` → 1. PASS.
5. TELL THE USER contains "ask the user to confirm the upgrade", "Only their explicit yes confirms it — a commit is not one", "as the AUDIT log lists them" / "write the rollback in a new one", and "Either way, remove the park line, then delete `upgrade-plan.md`". The yes is logged per the `Applied:` line ("Yes: log it in .bemyagent/work/upgrade-YYYY-MM-DD.log"). PASS.
6. PENDING: "Its last line starts `Applied:` → … the user confirms or cancels — never offer to *resume* it". PASS.
7. PLAN section 7: "the stop judge (Step 4, item 6) — already installed with a different prompt: show the new one". PASS.
8. `wc -w` of the rules block: base 2718 (`00-ai-rules.md` at 93b05ca is also 2718), now 2722 → +4 (≤ 10). PASS.
9. Per-commit `git show --name-only`: only `BEMYAGENT.md`, `00-ai-rules.md`, `05`, `06`, `.gitignore` (65b66d6, item 14) and `work/29/29.1/{01,02,03}`. Trace grep over the added lines (`/Users|/home|/private|/tmp/|<account>|<domain>|<host>|\.local\b|~/`) → `trace_rc=1`, no match. `git log --format=%B 93b05ca..HEAD | grep -icE 'co-authored|claude-session'` → 0. PASS. (The commit metadata carries the author's configured name and email. That is not added content, and I did not judge it.)

## Checklist items 1–21
- 1: `diff src/…/06 worktree/…/06` → rc 0. `05` differs from `src/` only by item 14's sentence (line 275), which is expected. The copy itself is fine, but see M1.
- 2: `01_think.md` and `02_tasks.md` are in the first commit 6ba03f6, together with the text change. I cannot prove from git that they were written before EXECUTE. `03_execute.log` [2] says they were.
- 3–9: covered by criteria 1–9. Item 3's "`.bak` sentence unchanged" was later superseded by item 16, which removes it. That is consistent with the rulings.
- 10/16: APPLY says "Outside `.bemyagent/` … back up each file before changing it (`file.bak-YYYYMMDD-HHMM`) and, as you go, list each backup and each file you create in the AUDIT log". Inside `.bemyagent/` there is no per-file wording, and CLEANUP's `.bak` sentence is gone. PASS.
- 11/17: cancel is described in TELL THE USER and in the `Applied:` line: outside `.bak`s back, created files deleted, `.bemyagent/` replaced by the copy keeping the current conversation-log folder, rollback written in a new log, "never through git". "Fixes asked for are not a no: make them and ask again." PASS as written; see M2.
- 12/20: PLAN writes `blocked — awaiting user: upgrade to <this file's version> (upgrade-plan.md); holds <every open milestone>` "on its own line at the top of `06`". It stays "until the upgrade is confirmed, cancelled or discarded". This change is in `BEMYAGENT.md` only; the rules diff is just the §2 and §8.6 lines. PASS.
- 13: the `Applied:` line names `.bemyagent/work/upgrade-YYYY-MM-DD.log`. PASS.
- 14: the `05` *Not known* sentence and the `.gitignore` comment are present. PASS.
- 15/21: rules `cmp` 0 and `wc -w` 2722. 531b3b7 and c6f7a67 do not touch `00-ai-rules.md` (`git show --name-only`). PASS.
- 18: "Yes → log it, delete the copy and the `.bak` files"; "The copy and the `.bak` files show as untracked in git: never commit them". PASS.
- 19: PENDING says "discard = where APPLY's copy of `.bemyagent/` exists, roll back first as a cancel does". PASS; see M2 and N3.

## Old judge (prompt from 93b05ca) vs the park line
The old prompt says a unit "is free when its status is todo or in-progress, it is not blocked, no 'blocked … holds' names it or the milestone it belongs to …" and "If no unit is free, answer {"ok": true}". It reads `06` whole.

The park line is a `blocked … holds` that names every open milestone. So every milestone is held, and every task and checklist item belongs to a held milestone. No unit is free, so the judge answers `{"ok": true}`, which means stop.

The line is written at PLAN's STOP, so it covers the wait for ticks, APPLY and the wait for the yes. It holds only if the writer lists every milestone that is not done: "open" is not defined (N5). The new prompt also stops on the plan's existence, so the two signals cover each other.

## Walkthroughs (an agent reading only the new text)
**(a) PLAN stop → ticks → APPLY → yes.**
1. PLAN writes the plan and the park line, then STOPs. The old judge, the new judge, §8.6 and §4 Pacing (no free unit) all stop.
2. APPLY copies `.bemyagent/` (the copy includes the ticked plan and the park line), changes files, and writes `.bak`s and creations outside to the log as it goes.
3. AUDIT, then CLEANUP adds the `Applied:` line, then TELL THE USER asks.
4. Yes: the agent logs it, deletes the copy and the `.bak`s, removes the park line and deletes the plan.

The end state is the upgraded project plus the AUDIT log. No new work starts before the yes, and nothing offers "resume". PASS.

**(b) Same → cancel, kind by kind:**
- Protocol overwrite and new templates (inside): restored and removed by the copy. Equal to the start.
- `settings.json` merge (inside): restored by the copy. Equal.
- Structural moves and the `archived/` move of colliding files: §7 collisions arise in the dir-level copy into `.bemyagent/`, so these happen inside, and the copy restores them. Equal. Verify 2's M1 is answered. There is no outside structural move in the text, and none would be covered (N6).
- Rule-file sentinel append and "make the others point at it" (outside): put back from `.bak`, or deleted if created. Equal.
- Hooks: the script in `.bemyagent/hooks/` is removed by the copy. `.claude/settings.local.json` and `.gitignore` (outside) are put back from `.bak`, or deleted if created. **Difference:** an outside directory APPLY created (for example `.claude/`) stays empty, because only files are deleted (N4).
- The park line: it is in the copy, then removed. Equal.
- The AUDIT log: it goes away with the copy, and a new log records the rollback. This difference is intended and named.
- The conversation-log folder: the current one is kept, so entries written after the copy stay. If APPLY created the folder (logging newly switched on), the folder and its files stay; §3 says they are the user's. This difference is correct.
- **The copy itself:** the text never says it is gone after a cancel. "Replace `.bemyagent/` with the copy" can be done by moving it (the copy disappears) or by copying or syncing it (the copy stays). Keeping the log folder pushes an agent toward a sync, so a stale `.bemyagent.bak-*` stays behind. See M2.
- **Anything changed inside `.bemyagent/` after the copy is lost:** fixes made during the wait, edits by the user, and writes by a foreign tool (PLAN section 6 says "never touch it"). This follows the ruling, but nobody tells the user before the cancel (N7, Q2).

**(c) New session, `Applied:` plan.**
- With `BEMYAGENT.md`: PENDING says applied, confirm or cancel, never resume, and points to TELL THE USER. PASS.
- Without it (Step 4 item 7 invites the deletion): §2 step 0 says "unconfirmed — present it for user approval before any other work". The `Applied:` line carries the whole yes and cancel procedure with the log path, and the park line already exists from PLAN's STOP (verify 2's N6 is answered). Missing from the line: "never through git", "current" before conversation-log folder, "fixes are not a no", and "do not commit the copy". It is executable, but thinner than TELL THE USER (N1).

**(d) Interrupted, then discard:**
- Before PLAN's STOP: no copy. The user deletes the plan and the park line (if any). Clean.
- Waiting for ticks: same. Clean.
- Mid-APPLY: the copy exists, and the log lists outside changes as they happen. The rollback puts the outside files back, then restores `.bemyagent/`, then the plan and park line are deleted. Clean.
- **During the copy itself:** a partial copy "exists", and the rollback would replace `.bemyagent/` with it, losing files (N2).
- **During the cancel's replacement:** `.bemyagent/` is gone and the copy is not yet in place. A new session finds no rules and no plan (N2).
- **Resume after a mid-APPLY stop:** "Before the first change, copy `.bemyagent/`" can take a second copy of the half-applied state. A later cancel or discard then has two candidates (N3).
- After CLEANUP: the `Applied:` line is present, so the user confirms or cancels. Clean.

**(e) Log inside `.bemyagent/`:** this is the default, `"conversationLog": ".bemyagent/log"` (line 163). TELL THE USER says "keeping the current conversation-log folder", so entries written after the copy survive. The `Applied:` line drops "current" (N1). Keeping the folder while replacing its parent needs a move or a sync around it, and §3 says "NEVER delete, move or convert them". An agent can keep the folder in place by replacing everything else, so this is workable, but a literal reader meets the tension.

**Contradictions checked:**
- PLAN section 4 ("Project Files … NEVER auto-overwritten") and TELL THE USER ("this step never overwrites") against the park line: the park line is one line added on its own and removed by name, not an overwrite. Consistent.
- §7 "NEVER overwrite user files" against the cancel replacing `.bemyagent/` with the user's own earlier versions: chosen by the user's cancel and the ruling. See N7.
- Step 4 item 7 ("you can delete this file"): in `BEMYAGENT.md`, "this file" means `BEMYAGENT.md`, and the `Applied:` line quoted inside it ends "delete this file". In the plan the phrase is correct, but read from CLEANUP it is ambiguous (N8). The procedure survives the deletion of `BEMYAGENT.md` (see c).
- §8.6 matches the judge JSON.

## Length (Step 0 UPGRADE, lines 12–24)
`sed -n 12,24p | wc -w`: base 631, now 948 (+317), confirmed.

| Line | Base | Now |
|---|---|---|
| PENDING | 82 | 138 |
| PLAN | 136 | 197 |
| APPLY | 25 | 64 |
| AUDIT | 8 | 10 |
| CLEANUP | 27 | 63 |
| TELL THE USER | 45 | 168 |

The whole file goes from 5537 to 5861 words.

Most of the growth carries behaviour, but the yes and cancel procedure is written twice: in the `Applied:` line (needed, because it is the only copy that survives without `BEMYAGENT.md`) and again in TELL THE USER. Concrete cuts:
- **C1.** TELL THE USER from "Yes → log it" to "then delete `upgrade-plan.md`." (about 75 words) → "Yes or cancel: as the plan's `Applied:` line says — a cancel never through git (it would take the user's other changes with it)." This saves about 55 words. Move "current" (and, if wanted, "not via git") into the `Applied:` line, which also settles N1.
- **C2.** In PLAN, cut "as rules §4 *Pacing* does," and "— every installed stop judge reads it, whatever its prompt;" (rationale, about 14 words). The format of the line is already given.

C1 and C2 together come to about −70 words (948 → about 880) with no behaviour lost.

## Must-fix
- **M1. The user's rulings are recorded nowhere in the docs.**
  - `05` Decision 36, on the branch and in `src/`, still describes round 1: keep the plan, yes recorded, judge prompt.
  - It says nothing of the 2026-12-01 rulings: one copy of `.bemyagent/` before APPLY, per-file `.bak` only outside, cancel = rollback never through git keeping the log folder, discard rolls back too, fixes are not a no, the park line from PLAN's STOP.
  - `drafts/stop-judge-and-unconfirmed-upgrade.md` in `src/` still says "the `.bak` path stays". They live only in `02_tasks.md` and `03_execute.log`. Rules §6 CRITICAL requires the decision in `05` in the same response.
  - Minimal fix: one sentence added to Decision 36's *Decision* (or a dated sub-bullet "the user, 2026-12-01, fix rounds"). Add it in `src/` too, or the PM carries it at merge.
  - `06` row 29.2's pilot also does not mention the cancel path. That is worth a word, but it is the PM's call.
- **M2. A cancel does not remove the copy, and a stale copy is dangerous.**
  - "Replace `.bemyagent/` with the copy" does not say the copy goes away. Yes deletes it, but cancel does not. So "a copy never removed" is a reachable end state.
  - It is worse than clutter. PENDING's discard rolls back "where APPLY's copy of `.bemyagent/` exists", found by its name pattern. A later half-way upgrade would find the stale copy and restore `.bemyagent/` to a months-old state.
  - Minimal fix, `BEMYAGENT.md` only: in the `Applied:` line and TELL THE USER, "move the copy back in place of `.bemyagent/`" (or "…, then delete the copy"). Optionally, APPLY logs the copy's name in the AUDIT log as its first entry, so that discard and cancel use this upgrade's copy and no other (this also settles N3).

## Notes
- N1. The `Applied:` line is the only procedure a rules-only session has. Add "current" (the conversation-log folder) and "never via git". C1 moves the text there anyway.
- N2. Crash windows. A copy interrupted halfway looks like a complete one, and a discard would restore it. A cancel interrupted between removing `.bemyagent/` and putting the copy in leaves no rules and no plan. Cheap guards: copy to a temporary name and rename when complete; on cancel, rename `.bemyagent/` aside first and delete it last. Narrow windows, so this is not blocking.
- N3. Resuming a half-way APPLY can take a second copy ("before the first change" is ambiguous on resume). Say "unless this upgrade's copy exists" (see M2's optional fix).
- N4. Empty outside directories created by APPLY (for example `.claude/`) survive a cancel.
- N5. "holds <every open milestone>": define "open" as "every milestone not done". Otherwise a writer may skip `todo` milestones, and an old judge would find them free.
- N6. Outside `.bemyagent/` only "changing" a file gets a `.bak`. A file moved or deleted outside would not be restorable. The text names no such operation today.
- N7. A cancel discards every change made inside `.bemyagent/` since the copy: fixes asked for, the user's own edits, and foreign files' writes (PLAN section 6 says "never touch it"). This is consistent with the ruling, but the user is not told before choosing cancel. Q1/Q2.
- N8. Inside `BEMYAGENT.md`, the `Applied:` line ends "delete this file", and in that file "this file" means `BEMYAGENT.md`. Write `upgrade-plan.md` instead (0 words more).
- N9. The CDM was not updated for rounds 2–3. No criterion checks the copy, the cancel or the park line mechanically; items 16–21 carry them.

## Open questions for the user
- Q1. Fixes made while the upgrade awaits the yes: should a cancel undo them? Inside `.bemyagent/` it now does, silently. Outside, only where a `.bak` already exists.
- Q2. Before a cancel, should the agent say which files inside `.bemyagent/` changed since the copy (for example a `diff -rq` against the copy), so nothing of the user's is lost unseen?
- Q3. Should foreign files inside `.bemyagent/` be kept on a cancel like the conversation-log folder? "Never touch it" (PLAN section 6) suggests yes.
