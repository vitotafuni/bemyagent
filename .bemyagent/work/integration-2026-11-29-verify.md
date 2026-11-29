# Integration VERIFY — `bma/integration-2026-11-29` (2026-11-29)

**Verdict: PASS_WITH_CAVEATS — 0 must-fix.** The merge holds exactly the four branches, nothing of 27.2. Every cross-reference resolves. Each branch's own checks pass on the merged tree. The caveats are status text in `06` that the merge made stale, and `03` entries owed to the post-merge sync (§8.3). None of them is a defect in the merged content.

**Who verified:** an Opus subagent (§8.5). It did none of the four branches and wrote none of their verifications. It read `00-ai-rules.md` whole, then `03`, the `06` slices (Resume here, rows 21.1, 21.3, 22.3, 27.1, 27.2, Milestone 28) and `05` Decisions 33–35. All evidence below comes from commands run in this pass. Scratch output went to the session scratchpad, outside the repo.

## 1. The diff is exactly the union of the four branches
- `git log`: HEAD `ad99d3e`. Four `--no-ff` merges on `1afb0c9` (= `main`), in order 27.1 (`dced478`), 21.3 (`7dfbd8e`), 21.1 (`518c03b`), 22.3 (`e4e5fcc`). Each branch is 1 commit on `399861b` (`git rev-list --count`).
- File sets: `git diff --name-only main..HEAD` (42 files) equals the sorted union of `git diff --name-only 399861b..bma/<x>` (23 + 5 + 8 + 6 = 42). No file is in two branches. No branch file was touched by `main`'s `1afb0c9`: the intersection with `399861b..main` is empty.
- Content: for each of the 42 paths, the blob at `HEAD` equals the blob at `bma/<x>` (`git rev-parse`; 0 differences).
- Totals: `main..HEAD` gives 3602 insertions and 98 deletions. The four branches sum to 2860+352+256+134 = 3602 and 0+62+35+1 = 98.
- No conflict resolution: `git diff-tree --cc` is empty for all four merge commits.
- 27.2 is absent. `bma/27.2` is not an ancestor of HEAD. `00-ai-rules.md` and `BEMYAGENT.md` match `main` (`git diff --quiet main HEAD` → identical). The title reads `BEMYAGENT 3.6.0`. *Context Slicing* still says "any docs/work file" (1 hit in each file). `work/27/` holds only `27.1`.

## 2. The embedded rules equal the live rules
`awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md | cmp - .bemyagent/docs/00-ai-rules.md` → silent (equal). The printed release number is `3.6.0`.

## 3. Cross-references
- **27.1 Amendment 3** (`01_think.md:97`) points to `.bemyagent/docs/specs/root-cause-fix.md`. The file exists and is tracked (committed in `1afb0c9`). No stale `drafts/root-cause-fix` pointer is left outside `04_verify.md`, which only records the history.
- **21.3 anchors**: 115 cites in the Evidence column + 2 in Status cells = 117 in the register, and `specs/rejected-register.md` has 5. That makes **122**, as `04_verify.md` says.
  - Each cite was checked with `grep -cF` against the merged `05`/`06`/`work/`/`specs/`: 105 cites on tracked files, every count 1.
  - The 12 `drafts/` cites (gitignored, absent from the worktree) were checked in the main checkout: every count 1.
  - No `05:N`/`06:N` cites and no `@commit:` cites remain. One cite carries the `(source changed …)` mark.
- **Decision 33 ↔ 27.1**: `check/holdout.test.js:15` goes through `balanceDue(assessLateFee(...))`. The fix-site classification (A/B/other) is outside the gate, and the selftest shows this.
- **Decision 34 ↔ 21.3**: the citation format is `<file> "<anchor>"`, and the header carries the rule *never deleted, mark `(source changed …)`*. Matches.
- **Decision 35 ↔ 22.3**: `pages.yml` builds *Releases* with `for-each-ref --sort=-version:refname`, showing each tag's subject. `template.html` prints it. The pre-tag README clause is already in `03` (on `main`). Matches.

## 4. The branches' own checks after the merge
- **27.1 `selftest.sh`**: rc 0. All 29 placement/gate expectations match, plus "synthetic counts: MATCH", "gate variants and fix placement: MATCH" and "reading rule cases: MATCH". Every reading prints its expected label. The script runs no `claude`: it reads synthetic transcripts and works in a `mktemp` dir.
- **21.1 `selftest.sh`**: I read it whole first. It runs only `score.py` and `certificate.py` on synthetic trees and transcripts, and no `claude` (a grep of the helpers finds only `git`/`npm` in `setup.py`). It needs one built arm, so I ran `setup.py q103` with `BMA_SCRATCH` set to the scratchpad. Then the selftest gave rc 0, **99 PASS, 0 mismatches**. This matches `03_execute.log` [31] and `03h` (99/0 after M1–M4).
- **22.3**:
  - `pages.yml` parses (PyYAML; jobs `build`, `deploy`; triggers: push to `main` + tags `[0-9]+.[0-9]+.[0-9]+`, `workflow_dispatch`).
  - I ran the build step's own text locally against the repo's tags. It gives version `3.6.0` · `2026-11-28` and 22 `<li>` lines, newest first. The leading `<tag> — ` is stripped.
  - The PM's name guard (added after VERIFY, `03_execute.log:27`, not re-checked by an independent agent before now) was tested on a toy repo. A tag `1.0.0<x>` is dropped, and `<`, `>`, `&` in subjects are escaped.
  - Not seen: a pandoc render (pandoc is not installed here; 22.3's verifier rendered it with pandoc 3.1.1 in docker) and a run on GitHub. No workflow was triggered.

## 5. `06` statuses against the verdict lines
| Unit | `06` says | Verify file says | Agree? |
|---|---|---|---|
| 27.1 | verified **PASS**, re-verify 4, 0 must-fix | `04_verify.md:342` "Final verdict for task 27.1: PASS — 0 must-fix, one commit condition" | yes |
| 21.3 | verified **PASS_WITH_CAVEATS**, re-verify 4, 0 must-fix, 122 anchors | `04_verify.md:337` "PASS_WITH_CAVEATS — 0 must-fix"; `:360` 122 cites | yes |
| 21.1 | lead: apparatus cleared for the pilot and the nine (`03h` Re-check M1–M4: PASS, 0 must-fix) | `03h:91` "Verdict: PASS. … the nine arms are now cleared" | yes, but see C1 |
| 22.3 | verified **PASS_WITH_CAVEATS**, caveat 1 closed by the PM's name guard | `04_verify.md:2` "PASS_WITH_CAVEATS … No must-fix" | yes |

## 6. Machine traces
- I grepped the 3644 added lines of `git diff main..HEAD` for the account name, `/Users/`, `/home/`, `me-gitlab`, the config folder name, the user's email and domain, `/var/folders`, UUID-shaped strings and `session_<id>`. Real traces found: **0**.
- The hits are all generic: search patterns written into verify notes, the regexes of `certificate.py`, the macOS `/private/tmp` spelling handled by code, `~/.claude*` test globs, and the public repo URL that `template.html` already carries.
- The four commits use the author identity the user kept in 21.6. Commit messages contain no paths.

## Caveats (not must-fix: the PM's text, to fix when it lands on `main`)
- **C1** The `06` row 21.1 ends with the superseded verdict: "selftest 95/0; re-verify (Fable) **PASS_WITH_CAVEATS**: pilot q900 cleared, the nine not". It contradicts the row's lead and `03h:91`. The selftest now gives 99/0.
- **C2** All four rows and the *Resume here* lines say "uncommitted on `bma/<x>`". They are committed and merged. Also stale in *Resume here*:
  - Milestone 21: "21.1 … Reader fixes N1–N7 still to do" and "21.3: a must-fix list from its verifier not yet applied". Both are done on the branches.
  - The commit conditions are now met: 27.1 "commit after `specs/root-cause-fix.md` reaches `main`" and 21.3 "Decision 34 must reach `main` before the merge" (both in `1afb0c9`).
- **C3** The `03` sync is owed (§8.3, post-merge on `main`). `harness/fixture-billing/` (27.1) has no row in the Harness table, and `specs/root-cause-fix.md` (Milestone 28) is missing from the Specs list (`grep -c` → 0 for both).
- **C4** Not seen by anyone: the 22.3 page on GitHub. The pandoc render was not repeated here.

**Must-fix: 0.**

> 2026-11-30: the unpushed commits were rewritten to drop attribution trailers (messages only, trees identical). The hashes above are the pre-rewrite ones; map them by subject with `git log --oneline origin/main..main`.
