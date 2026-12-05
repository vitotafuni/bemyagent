PASS_WITH_CAVEATS — dee1c11 and 6041832 do what they claim. Every mechanical check passes: UPGRADE is 935 words, at the limit; the rules copies are equal and untouched; the title is 3.6.0; the judge JSON parses; there are no trailers and no traces. "Above its title" reads unambiguously for the shipped `06` template, and no other path names the park line's position. No must-fix. One caveat for the user: the T5 fix has no behavioural check yet (C1). Four notes follow it.

Verifier: an independent agent that wrote neither commit. It held only the repo, the pilot scores (`score-final.md`, `score-opencode*.md`, `score-claude.md`, in the pilot folder in the base) and the brief. The user's approval of 2026-12-05 was taken from the brief and `05`; it was not checked against a conversation log. No pilot or agent CLI was run.

## Mechanical
| Check | Command → result | Verdict |
|---|---|---|
| UPGRADE words | `sed -n 12,27p BEMYAGENT.md \| wc -w` → 935 (f9a5686: 933). Line 12 = `1. **UPGRADE**`, line 27 = TELL THE USER, line 28 = `2. **BROWNFIELD**` | PASS (= 935) |
| Rules copies | `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md \| cmp - .bemyagent/docs/00-ai-rules.md` → rc 0; `git diff --stat f9a5686 HEAD -- .bemyagent/docs/00-ai-rules.md` → empty | PASS |
| Title | `00-ai-rules.md` line 1 and `BEMYAGENT.md` line 38: `BEMYAGENT 3.6.0` | PASS |
| Judge JSON | the `{"hooks"` line of Step 4 item 6, leading spaces stripped, `json.load` → OK; prompt names `06` and `upgrade-plan.md`, no line position | PASS |
| Diff | `git diff f9a5686 HEAD -- BEMYAGENT.md` → two hunks only: PLAN `, above its title` (+3), TELL THE USER `written into` → `in` (−1) | PASS |
| Scope | `git diff --stat f9a5686 HEAD` → `BEMYAGENT.md`, `05`, `work/29/29.1/` (`02`, `03`, `04_verify.md`, `_2`–`_5`) | PASS |
| Trailers | `git log -1 --format=%B <c> \| grep -ciE 'co-authored\|claude-session\|generated with'` → 0 for dee1c11 and 6041832 | PASS |
| Traces | added lines grepped for home roots, `/private/`, `/var/folders`, `/tmp/`, the account name, an email pattern, the scratch folder name → three hits, all grep-pattern word lists in `04_verify_3`/`_4`/`_5` written with `<account>`, `<domain>`, `<host>`; the account name itself → 0; pilot out-folder names and timestamps → 0 | PASS |

## Step 0 read as a weak model would
- **"as the first line of `06`, above its title".** The shipped `06` template opens with `# Implementation plan` on line 1, then a blockquote. "First line" and "above its title" name the same place, and the second phrase answers the pilot's misreading (line 4, under the title and the blockquote) and the two haiku remarks that line 1 above the `#` title "looks wrong" (`score-final.md`, T5). Unambiguous.
- **A `06` with no title.** "First line" still governs; "above its title" is vacuous. No conflict.
- **Front matter.** Neither the template nor any rule gives `06` front matter. A user's `06` with YAML front matter would get the park line above `---`; no protocol path reads front matter, so nothing breaks in the protocol. Not worth words.
- **PENDING discard.** "the user deletes the plan and its park line": names no position. Consistent.
- **CLEANUP / the `Applied:` line.** "Keep the `06` park line"; "delete upgrade-plan.md, the backup, then the 06 park line": by name, not by position. A line-1 park line is easier to find; nothing deletes "the first line". Consistent.
- **Rules §2.0.** "the `06` park line stays": no position. Quick Resume (§2.1) reads `06` and meets the blocked line first, which is the intent. Consistent.
- **Stop judge prompt.** Reads the whole of `06` and looks for `blocked … holds`; position-free. The pilot shows the old judge found the line even on line 4. Consistent.
- **TELL THE USER trim.** "protocol files (`00-ai-rules.md`, templates) are **overwritten** by this step. Anything of your own in them is lost." "Them" can only be the protocol files of the sentence before; the next sentence's "project files" are introduced after it. "In them" covers what "written into them" covered (anything the user put there). No change of meaning.

## Regression table [26]
| Row | Still met? | Evidence |
|---|---|---|
| park line is line 1 of `06` | yes | PLAN text above; template line 1 is the title |
| park line from PLAN's STOP to yes / cancel / discard | yes | "until confirmed, cancelled or discarded" byte-identical after the line text; CLEANUP and the fenced line unchanged |
| park line format | yes | backtick span unchanged in the diff |
| PENDING discard | yes | line 13 not in the diff |
| V10 N7 deletion order | yes | line 25 not in the diff |
| judge: reads `06`, stops on plan, JSON valid, changed prompt shown | yes | JSON parses; PLAN section 7 unchanged in the hunk |
| rules equal, untouched, 3.6.0 | yes | `cmp` 0; empty diff of `00-ai-rules.md` |
| TELL THE USER trim | yes | see above |
| CDM 14 ≤ 935 | yes | 935 |
| rulings in `05` | yes | two new bullets in Decision 36 |
| V11 C1 recorded | yes | known-limit bullet |

Missing from [26]: V9 N3 (UNPOPULATED marker pushed to line 2 by the park line), accepted in [23] as "unchanged". [26] says rows not listed "hold through text left byte-identical", but V9 N3 lives in the sentence that changed. It still holds (N1), so this is a bookkeeping gap only.

## `05` bullets against the evidence
- **T5 bullet.** "Haiku, one run, the old stop judge … wrote the `06` park line on line 4, under the title; the stop judge still found it": `score-final.md` T5 says line 4, under the title and the blockquote; the 3.6.0 judge read Milestone 2 as held twice. Accurate. "+3 words … TELL THE USER 'written'" matches the diff. "Rules §2.0, the judge prompt and the `Applied:` line name no position" verified above.
- **Known-limit bullet.** "cancel is offered (rules §2.0) but its steps are improvised": the score has 4 of 4 F-short offering cancel, 3 with improvised or undescribed steps (N3). "the pilot copied the `Applied:` line whole in 8 runs of 8": `score-final.md` table, "`Applied:` line whole … 8 of 8". Accurate.

## Caveat (for the user)
- **C1. The T5 fix is untested.** T5 is n=1 (`score-final.md` Ap8), and the score recommends the fix "checked by an A-old haiku regression run and a J control". Round 15 lands the text without it; `05` does not claim otherwise. Decide: land as is, or run the A-old haiku arm (from the user's shell) first.

## Notes
- **N1. UNPOPULATED `06` (V9 N3, unchanged in effect).** If `06` opens with `> ⚠️ UNPOPULATED — …` and then the title, a reader may put the park line at line 1 (marker pushed to line 2, §2.0's anchored search misses it) or between marker and title ("above its title" but not "first line"). Either way §2.0's pending-upgrade check already stops work in that window. No fix.
- **N2. [26] bookkeeping.** Add V9 N3 to the table as "holds, see VERIFY 12 N1", or leave it.
- **N3. Known-limit bullet, two small overreaches.** "its steps are improvised" is 3 of 4 in the evidence, not all; "since it is fenced" is causal on a small sample (opencode 2 of 2 after the fence against 0 of 2 before; Claude 3 of 3 whole before it too). Optional: "mostly improvised (3 of 4)", "since it was fenced".
- **N4. Resume block.** `01`'s candidate *Resume block* ("three lines at the top of `06`") will have to choose a place relative to the park line now pinned above the title (already noted in VERIFY 9 N3). Nothing to do in 29.1.
