PASS — CDM 1–14 hold. The rules are untouched (`cmp` 0, 2722 words). Step 0 UPGRADE is 928 words, under the 929 limit. Round 9's three cuts lose no guard I could find, and its two additions close V6 Q1 (the user's option (b)) and V6 N3. There is no must-fix. The notes below are optional, and none of them needs the user. N1 is a zero-cost reorder that removes a scope ambiguity which round 9's first cut made more visible.

# 29.1 — VERIFY 7 (independent, round 9: 4ba0bad..a870d5b)
**Verifier.** I am a separate agent. I wrote none of 29.1 and did none of VERIFY 1–6.
- I read `00-ai-rules.md` alone and whole, in one read (112 lines, §1–§8). Routing row: `06` (Milestone 29.0, lines 366–374).
- I read `02_tasks.md`, `03_execute.log` [19] and [20], `04_verify_5.md` and `04_verify_6.md`. I took the earlier rows from V6's table and checked each one against the text at a870d5b, not against [20].
- All evidence comes from commands run in the worktree on `bma/29.1` @ a870d5b. The tree is clean apart from the untracked `04_verify*.md` files.

## Mechanical
| Check | Command → result | Verdict |
|---|---|---|
| Step 0 UPGRADE word count | `sed -n 12,24p BEMYAGENT.md \| wc -w` → 928 (928 at 4ba0bad). Line 12 is `1. **UPGRADE**`, line 25 is `2. **BROWNFIELD**`, so the range is the whole section | PASS (≤ 929) |
| Rules copies equal | `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md \| cmp - .bemyagent/docs/00-ai-rules.md` → `cmp=0` | PASS |
| Rules word count | extracted block `wc -w`: 2722 at a870d5b, 2722 at 4ba0bad; `git diff 4ba0bad a870d5b --quiet -- 00-ai-rules.md` → unchanged | PASS |
| Judge JSON | `sed -n 380p BEMYAGENT.md \| python3 -m json.tool` → ok; prompt contains `upgrade-plan.md exists, answer {"ok": true}` | PASS |
| Attribution | `git log -1 --format=%B a870d5b` → the subject line only | PASS |
| Machine traces | `git show a870d5b \| grep -nE '^\+.*(/Users/\|<account>\|Co-Authored\|Claude-Session\|/home/)'` → rc 1, no match | PASS |
| Files touched | `--stat`: `BEMYAGENT.md`, `05`, `02_tasks.md`, `03_execute.log` | PASS (CDM 9) |

CDM 10–13 were re-read against lines 13 and 20–24:
- CDM 10: the wording is now "reuses its AUDIT log and the backup it names". This is a superset of the criterion's "reuses the one its AUDIT log names".
- CDM 11: the cancel still shows and waits; it puts every file back with outside ones first and created ones deleted; it spares the conversation-log folder and the section 6 files; it never uses a git reset or checkout; it logs the rollback anew; it deletes all three things, with `upgrade-plan.md` named.
- CDM 12: PENDING is unchanged.
- CDM 13: `05` *Rulings* is unchanged.

## The three cuts, against the text
1. **"put every file back as the backup has it" → "from the backup".**
   - *Changed:* restored from the backup's copy or `.bak`.
   - *Deleted:* in the backup, so it comes back.
   - *Moved A→B inside `.bemyagent/`:* A comes back from the backup. B is not in the backup, so only "(created ones deleted)" removes it.
   - *Created:* the same; only the parenthetical removes it.
   - So exactness now rests on the parenthetical alone. "As the backup has it" also hinted at mirroring the backup's state, which deleted extra files by implication. The parenthetical now directly follows "outside ones first", so a literal reader can bind it to outside files only. That case is N1. It is compensated by round 9's other addition: the show step lists what changed since the backup, which shows B, new templates and `hooks/` as new, and then says "which the cancel undoes". That promise covers inside creations. Holds.
2. **"delete the backup, remove the 06 park line and delete upgrade-plan.md" → "delete the backup, the 06 park line and upgrade-plan.md".**
   - "the 06 park line" is one noun phrase, so a reader cannot take it as deleting `06` itself.
   - The order is unchanged. The line being carried out lives in the plan, which is deleted last.
   - On a cancel, the restore brings back `06` as it stood at backup time, with the park line, because the park line is written at PLAN's STOP, before APPLY. It also brings back the plan without its `Applied:` line. Both are then deleted. Holds.
3. **"ask the user to confirm the upgrade" → "ask the user to confirm".**
   - The object is supplied by the section (TELL THE USER of UPGRADE), by the `Applied:` line's "awaiting confirmation", and by the next sentence, "Yes or cancel: as the plan's `Applied:` line says".
   - Weak spot: the sentence just before it is "Never commit the backup (untracked in git)". Read straight after it, "confirm … a commit is not one" can briefly look like it is still about the backup. N4. Low risk; holds.

## The two additions
- **"show the user what changed since the backup, which the cancel undoes, and go on only on their go".**
  - Grammatically, "which" could attach to "the backup". That reading is nonsense ("the backup, which the cancel undoes"), so readers attach it to "what changed". This is V6's own wording.
  - It overclaims slightly: the cancel does not undo changes to the section 6 files or the conversation-log folder (N3). That errs on the safe side.
- **"a resumed APPLY reuses its AUDIT log and the backup it names".**
  - Both readings of "it", the log or the APPLY, name the same backup, because APPLY names it in the log.
  - CLEANUP's "upgrade-<its date>.log" then names the first day's log. N3 of V6 is closed.
  - Before CLEANUP, the log is still found by searching. That is V5 N4's half; it is unchanged and narrow.
  - "One log per upgrade" is not guaranteed by a date-keyed name when two attempts fall on the same day (N2, pre-existing).

## Regression: V1–V6 against the text at a870d5b
Only rows that round 9 could affect are expanded. Every other row of V6's table was re-checked against lines 13 and 20–24, and the `05` bullets, and is unchanged.

| Source | Now | Evidence |
|---|---|---|
| V1 CDM 1–9 | holds | mechanical table |
| V1 (ii) / V2 N6 old judge | holds | PLAN park line unchanged (line 20); JSON unchanged |
| V1 CDM 5 confirm, not a commit | holds | "ask the user to confirm: only an explicit yes does — a commit is not one" (N4) |
| V1 N4 log named in `Applied:` | holds | "backup named in .bemyagent/work/upgrade-<its date>.log" |
| V2 M1 moves undone | holds, now leaning on the parenthetical | cut 1 above; N1 |
| V2 N2 / V3 N7 / Q1 / Q2 the user sees what is lost | holds, stronger | "which the cancel undoes" (K2 reverted) |
| V2 N5 / V3 N1 log folder, no git | holds | unchanged clauses |
| V2 Q3 discard rolls back | holds | PENDING line 13 unchanged |
| V3 M2 stale backup | holds | "Either way, delete the backup, …" |
| V3 N3 / V4 N1 / V6 N3 resume | holds | "reuses its AUDIT log and the backup it names" |
| V3 N6 outside moves and deletions | holds | APPLY principle unchanged |
| V3 N8 `upgrade-plan.md` named | holds | "the 06 park line and upgrade-plan.md" |
| V3 Q3 / V4 N3 / V5 M1 section 6 spared | holds | "or the foreign files this plan lists (section 6)" |
| V4 M1 no git branch | holds | `grep` of Step 0: no branch named |
| V4 K1, K3, K4 | hold | "never by a git reset…", "Never commit the backup", "Yes or cancel" |
| V5 M2 outside first | holds | "outside ones first" |
| V5 N2 / V6 Q1 foreign file written after PLAN | holds per the user's (b) | the show step says the cancel undoes it; `05` *Not known* |
| V6 N1, N2, N4, N5 | not taken, as [20] says | unchanged |

[20]'s rows are accurate as far as I checked. Its V5 M2 row says "as the backup has it → from the backup: the file comes back as the backup holds it; created ones still deleted". That is true, but it does not mention the parenthetical-scope point (N1).

## Walkthroughs (default backup; the agent reads only the text)
**(a) Yes.**
1. PLAN writes the plan and the park line, then STOPs.
2. APPLY takes the backup and names it in `upgrade-D1.log` before the first change. It lists the outside `.bak`s and created files.
3. AUDIT and CLEANUP run; the `Applied:` line names `upgrade-D1.log`. TELL THE USER asks for confirmation.
4. On yes: log it in D1's log; delete the backup (the outside `.bak` names are in the log, which still exists); delete the park line and the plan.

PASS.

**(b) Cancel, with outside files and a foreign file that appeared after PLAN.**
- *Setup:* the rule file was changed (it has a `.bak`). `.claude/settings.local.json` was created. Section 6 lists `othertool/`. `newtool.json` appeared in `.bemyagent/` after the backup.
- *Show:* the diff against the backup and the log's outside list, with "which the cancel undoes". `newtool.json` appears as new, so the user is told it goes, and can move it or withhold their go.
- *Restore, outside first:*
  1. the rule file comes back from its `.bak`;
  2. `settings.local.json` is deleted;
  3. `.bemyagent/` is restored from the backup;
  4. inside creations are deleted (`hooks/`, new templates, the AUDIT log, `newtool.json`);
  5. `othertool/` and the log folder are spared.
- *Finish:* log the rollback anew; delete the backup (outside `.bak` names come from context, V6 N1); delete the restored park line; delete the restored plan.

End state: equal to the start, except the log folder (on purpose) and `newtool.json` (gone, after warning). PASS, with N1 for a literal weak reader.

**(c) A resumed APPLY on another day.**
1. On D1, the backup is named in `upgrade-D1.log`, then the session crashes mid-APPLY.
2. On D2, PENDING finds no `Applied:` line, so the plan is incomplete: resume or discard. The user picks resume.
3. APPLY reuses "its AUDIT log and the backup it names". The agent finds `upgrade-D1.log` by search, the one naming a backup still in place, and keeps listing there.
4. AUDIT writes to the same log. CLEANUP writes "upgrade-<its date>.log", which is D1's.
5. A yes on D3 is logged in D1's log.

The lists are no longer split. PASS. Pre-existing edge: N2.

**(d) The old installed judge with a pending plan.** The old prompt (from 93b05ca, as V5 and V6 extracted it) counts a unit free only if no "blocked … holds" line names its milestone. The park line holds every milestone not done, from PLAN's STOP until yes, cancel or discard, so no unit is free and the old judge answers `{"ok": true}` (stop). Round 9 touches neither the park line nor the JSON. PASS.

## The executor's two questions
1. **The *Not known* entry for a foreign file that appears after PLAN: not wrong.**
   - The user chose (b), but recording the trade-off is what §6 CRITICAL asks for, and V6 noted that `05` named the narrowing without naming its consequence.
   - Two small imprecisions (N5):
     - "a cancel reverts it" is true only if the file changed after the backup; a file created before the backup and unchanged since is untouched.
     - "the show step warns the user first" is generic: the show step does not single out foreign files.
2. **N3 not recorded in `05`: not wrong.** It makes an existing ruling explicit; it is not a new decision or a rejected approach. *Rulings* already says "a resumed APPLY reuses the one its log names", which agrees with the new text. Optional alignment only.

## Must-fix
None.

## Notes
- **N1. Scope of "(created ones deleted)".**
  - *Problem:* the parenthetical directly follows "outside ones first". With "as the backup has it" gone, nothing else in the `Applied:` line implies mirroring the backup.
  - *Failure scenario:* a Haiku-class agent in a rules-only session (Step 4 item 7 lets the user delete `BEMYAGENT.md`) reads "put every file back from the backup, outside ones first (created ones deleted)". It deletes only the *outside* created files listed in the log, then copies the backup over `.bemyagent/` file by file. The AUDIT log lists only outside creations, so it never deletes inside ones. As a result:
    - the destination of an inside move stays, as a duplicate;
    - new templates stay;
    - a new hook script under `.bemyagent/hooks/` stays.
  - *Severity:* no data is lost. The show step's "which the cancel undoes" works against this reading, which is why this is a note.
  - *Fix, zero words:* "put every file back from the backup (created ones deleted), outside ones first". Same word count, the rules untouched.
- **N2. "One log per upgrade" is not guaranteed by a date-keyed name (pre-existing).**
  - *Failure scenario:* an upgrade is cancelled on D1 and its rollback is logged anew in `upgrade-D1.log`. A second attempt the same day names its backup in the same file. If that attempt crashes and is resumed, "the backup it names" finds two names. "Still in place" filters them only in PENDING's discard clause, not in APPLY's resume clause.
  - *Severity:* the stale backup was deleted by the first cancel, so an agent looking for it fails to find it and picks the existing one. Narrow.
- **N3. "which the cancel undoes" overclaims for the section 6 files and the conversation-log folder.** These may show in "what changed since the backup", but the cancel spares them. This errs on the safe side: the user expects more to be undone than is. They are not surprised by a loss, only possibly by a survivor.
- **N4. "ask the user to confirm" now has no object, right after "Never commit the backup".** A weak agent could word its question as just "Please confirm", and a user reading it straight after the backup sentence might take it as being about the backup. Context ("awaiting confirmation", "Yes or cancel") makes the upgrade reading the natural one. Low risk.
- **N5. `05` *Not known* imprecision:** see the first executor question. Optional: "a cancel reverts it if changed since the backup, or deletes it if new".
- The `05` bullet cites "VERIFY 6's Q1". That holds once `04_verify_6.md` is committed with the task (task verify files are tracked elsewhere in `work/`: 71 `04_verify` files in `git ls-files`). Make sure it lands.

## Readability for weak models (summary)
- N1 is the only round-9 wording a Haiku-class reader could plausibly execute wrongly. Its zero-cost fix is above.
- The merged delete and the bare "confirm" read unambiguously in context.
- "which the cancel undoes" is the clearest addition of the round.
