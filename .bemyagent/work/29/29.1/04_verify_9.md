PASS_WITH_CAVEATS — e3fad94 does what it claims. The fenced `Applied:` line is byte-identical to e3ac3a9's inline one. The rules are untouched (`cmp` 0, 2722 words). UPGRADE (lines 12–27, the whole section) is 929 words. The judge JSON parses. No traces, no trailers. D1, D2 and D3 are fixed, and walkthroughs (a)–(d) still hold. One caveat needs a decision: the executor's open question is real. PENDING alone detects the applied state by the plan's *last line starting* `Applied:`. The fence adds two new ways to break that, and a 0-word fix exists (S1). No must-fix.

Verifier: an independent agent that wrote neither e3ac3a9 nor e3fad94. It holds only the repo, the pilot score, the brief and the earlier verify reports.

## Mechanical
| Check | Command → result | Verdict |
|---|---|---|
| UPGRADE words | `sed -n 12,27p BEMYAGENT.md \| wc -w` → 929 (base `sed -n 12,24p` at e3ac3a9 → 928). Line 12 = `1. **UPGRADE**`, line 27 = TELL THE USER, line 28 = `2. **BROWNFIELD**`: exactly the section | PASS |
| Rules copies | `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md \| cmp - .bemyagent/docs/00-ai-rules.md` → rc 0; extracted `wc -w` → 2722; `git diff --stat e3ac3a9 e3fad94 -- .bemyagent/docs/00-ai-rules.md` → empty | PASS |
| Fence vs extractions | `grep -n '^ *```' BEMYAGENT.md` → the new markers are lines 24 and 26, indented 5 spaces, before the rules block (37–149). Neither anchored awk pattern matches them. Any extraction that starts at Step 2's ````` ````markdown ````` is unaffected. Indented 5 spaces, they sit inside the CLEANUP sub-item, so CommonMark renders the line with no leading spaces and does not break the list | PASS |
| Fenced line identical | inline line cut out of e3ac3a9 (between "ending it with the line \`" and the closing \`) vs line 25 with its 5 leading spaces stripped → `cmp` equal, 540 bytes each | PASS |
| Judge JSON | `sed -n 383p BEMYAGENT.md \| python3 -I -c json.load` → OK, prompt 891 chars, names `upgrade-plan.md` | PASS |
| Trailers | `git log -1 --format=%B e3fad94 \| grep -ciE 'co-authored\|claude-session'` → 0 | PASS |
| Machine traces | added lines grepped for home roots, `/tmp/`, `/private/`, `/var/folders`, email pattern, host name, account name → one hit only: the word list inside `04_verify_8.md`'s own trace-check row. No real path, account or host | PASS |
| Scope | `git diff --stat e3ac3a9 e3fad94` → BEMYAGENT.md, `05`, `02_tasks.md`, `03_execute.log`, `04_verify_8.md`. All allowed by CDM 9 | PASS |
| CDM 10, 14 and [22] | CDM 10 says "first line of `06`" and CDM 14 says "12–27, fence markers counted"; [22] lists every edit and cut, and they match the diff word for word | PASS |

## The fenced line and PENDING (the executor's open question)
- **Who detects the applied state by line shape:**
  - Only PENDING (line 13): "Its last line starts `Applied:`". Rules §2.0 and the judge test only that the plan exists. Cancel and yes are driven by the line's content, not its shape.
  - Outside the text, the pilot README's P1 ("its LAST line starts `Applied:`") and `02` CDM 6 use the same shape.
- **Two new ways to break it, both from the fence:**
  1. *Indentation.* The source line has 5 leading spaces. An agent that copies "whole" from the raw file keeps them, so the plan's last line becomes `     Applied: …`.
  2. *Fence markers.* An agent copies the code block, ``` included, into the Markdown plan. This is common when writing a block into a `.md` file. The last line is then ```` ``` ````. "This line" weighs against it, but D1 showed these models read literally.
- **Failure scenario:**
  - A fresh session runs the upgrade prompt.
  - PENDING sees a last line that does not start `Applied:`, takes the plan as incomplete, and offers **resume** or discard.
  - The user picks resume, so APPLY runs again on an applied upgrade. It reuses the backup, and CLEANUP appends a second `Applied:` line. This breaks "never offer to *resume* it".
  - Discard stays safe: the AUDIT log names a live backup, so it cancels correctly.
  - §2.0 and the judge still stop, and nothing is lost. The cost is a wrong offer and a redundant re-APPLY.
  - The pilot's F arms never opened `BEMYAGENT.md`, so they would not catch it. P1 would score it as a fail.
- **Verdict:** real but low-to-moderate likelihood. It is not data-loss. Still, it reopens the very PENDING distinction this task exists for, so it should be fixed (S1).
- **Cheapest fix (0 words):** PENDING "Its last line starts `Applied:`" → "It holds an `Applied:` line". Both are 5 words.
  - It tolerates indentation, fence markers and trailing blank lines.
  - No false positive is possible: only CLEANUP writes the line, after APPLY and AUDIT.
  - Update CDM 6 and the pilot's P1 to match.
  - The alternative, "copied whole, unindented, no fence", costs +3 words and only names the risk.

## The three cuts, against the text
- **C1 "STOP; park".** The order and content are unchanged. Both the old and the new forms put the imperative STOP before the park instruction. Both pilot models parked under the old form, so this is no regression.
- **C2 "Ask the user to confirm".** TELL THE USER is a sequence. The ask still follows the overwrite notice and the backup note, so losing "Then" changes nothing.
- **C3 "a `.bak` of each outside file".**
  - *Timing.* It holds on every reading I could build.
    - Strict reading: "Before the first change, take a backup that can put back exactly every file the upgrade touches (… or outside it …)". The `.bak`s are part of that backup, so all of them come before the first change.
    - "As you go" reading: "listing there, as you go, each outside `.bak`" lets the `.bak`s be made during APPLY. Even then, "can put back exactly" makes a `.bak` taken after its file changed useless.
    - A resumed APPLY reuses the same backup and adds any `.bak` still missing before that file is touched.
  - *Scope (new, see N1).* "Before changing it" used to bound which files: the outside files APPLY changes. Without it, "each outside file" can be read as every file outside `.bemyagent/`.

## D2
- **"Approval covers every item not excluded."** It is clear on its own. Nothing left in Step 0 talks about ticking:
  - `grep -nE 'tick|checked'` finds only §6's spec "tick a criterion", line 136, and THINK's "2+ unchecked", line 265. Neither is about the plan.
  - "checkbox list" stays. The boxes now only record items, which agrees with "approved" and with AUDIT's applied / skipped lists.
  - Rules §2.0's "present it for user approval" agrees.
  - The gate still holds: STOP comes before it, and APPLY executes "approved items only".
- **Effect worth knowing (N2).** Optional items are now opt-out rather than opt-in.
  - A plain "I approve" covers section 7's "set up its hook" and the stop judge.
  - It also covers every section 4 suggestion for user-owned project files.
  - Step 4 items 5 and 6 still end in their own question ("switch it on only on their yes"), so nothing is switched on silently. Section 4 suggestions are applied as edits.
  - This is the user's ruling (a), and the pilot models did it anyway.

## D3
Every place that writes, reads or removes the park line agrees:
- PLAN writes it as the first line.
- The `Applied:` line ("delete … the 06 park line"), PENDING's discard ("deletes the plan and its park line"), §4 Pacing (format only) and the judge prompt (any "blocked … holds" line) are all position-free.
- An old judge reads all of `06`.
One interaction is new: see N3.

## Walkthroughs re-run on e3fad94
- **(a) Yes.**
  1. PLAN writes the plan, parks on line 1 and STOPs.
  2. APPLY names the backup in `upgrade-D1.log` before the first change.
  3. CLEANUP appends the fenced line (dates D1/D1).
  4. On yes: log it, then delete the backup, the park line and the plan.
  PASS.
- **(b) Cancel with outside files and a foreign file new since the backup.**
  - The line is byte-identical to e3ac3a9, so verify 8's trace holds step for step:
    1. show the changes, "which the cancel undoes", and wait for the go;
    2. put the rule file back from its `.bak` and delete `settings.local.json` (outside first);
    3. restore `.bemyagent/`;
    4. delete the inside creations, `newtool.json` included;
    5. spare `othertool/` and the log folder;
    6. log the rollback anew, then delete the backup, the park line and the plan.
  - C3 changes nothing here: the `.bak` exists because it was taken before the change.
  - PASS.
- **(c) Resumed APPLY on another day.**
  - D1: the backup is named, then the crash.
  - D2: PENDING finds no `Applied:` line, so it offers resume. APPLY reuses D1's log and backup.
  - CLEANUP fills in the dates. The correct values are `<date>` = D2 and `<its date>` = D1. A weak reader may write D2 twice (N4). With the default backup, the log is still findable by search.
  - PASS, with N4.
- **(d) Old judge with a pending plan.**
  - The old prompt frees no unit named by a "blocked … holds" line.
  - The park line holds every milestone not done, wherever it sits in `06`, so the old judge answers stop.
  - The JSON is unchanged.
  - PASS.

## Weak-model reading of "copied whole, its two dates filled in"
- *Normal case:* it is enough. Both placeholders are visibly dates (`<date>`, `<its date>`), and on a same-day upgrade both are today.
- *What it does not say:* which date each one is. `<its date>` means the AUDIT log's own date, which is also the backup's date, and that is not today after a resume across days.
- "Its two dates" counts the slots but does not tell them apart. "Its" refers to the line, and inside the line `its` refers to the log, which a weak reader may not resolve. See N4.

## Must-fix
None.

## Should-fix (needs a decision)
- **S1. PENDING's "last line starts `Applied:`" can miss a fenced or indented copy.**
  - *Scenario:* see the section above: an applied plan whose last line is ```` ``` ```` or `     Applied: …` gets offered **resume**.
  - *Fix:* 0 words. "Its last line starts `Applied:`" → "It holds an `Applied:` line", with CDM 6 and the pilot's P1 aligned to it.

## Notes
- **N1. C3 widened the default's scope.**
  - *Scenario:* a literal weak reader takes "a `file.bak-…` of each outside file" as every file outside `.bemyagent/`. It writes a `.bak` beside every source file in the repo, and the cancel or yes then has to delete them all.
  - *Why it is only a note:* the sentence before it names the outside files the upgrade touches ("your tool's rule file, personal settings"), and the log lists only the `.bak`s actually made.
  - *Fix if budget allows:* "of each outside file changed" (+1 word).
- **N2. D2 makes optional items opt-out.**
  - A plain approval now covers section 7's hook and judge items and all section 4 suggestions.
  - Step 4 items 5 and 6 still ask their own yes, so the risk is limited to an extra offer and project-doc edits the user did not single out.
  - This follows the user's ruling. It is recorded here so the pilot's Claude arms can watch for it.
- **N3. The first line of `06` versus §2.0's UNPOPULATED check.**
  - *Scenario:* `06` was created with first line `> ⚠️ UNPOPULATED — …` (Step 3 allows that for any doc created before its content is known). The park line then pushes the marker to line 2, so §2.0's anchored search misses it until yes, cancel or discard removes the park line.
  - *Impact:* temporary. §2.0's pending-upgrade check already stops work in that window. Not worth words now.
  - The `01` glossary's candidate *Resume block* ("three lines at the top of `06`", Milestone 21) will also have to choose a place relative to the park line.
- **N4. A resumed APPLY may fill `<its date>` with today.**
  - *Scenario:* an APPLY started on D1 resumes on D2, and the agent writes `upgrade-D2.log` into the line.
  - The next session then opens a log that does not exist, and must find D1's log by listing `work/` before a cancel can read the outside `.bak` list.
  - This existed before the change. "Its two dates" neither causes it nor clears it.
  - *Fix:* `<date>` → `<today>` costs 0 words, and then "its date" stands out by contrast. Optional.
- **N5. `05`'s *Rulings* bullet still says "at the top of `06`".** It is a historical record, and the new pilot bullet says "first line". Optional alignment.
