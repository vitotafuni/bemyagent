# 27.1 — Fixture and pre-registration (TASKS)

Delivers: a person can open `harness/fixture-billing/`, run `npm test` and see exactly one failing test (an invoice settled on the fifth day after its due date owes an extra amount), apply the one-token fix and see all pass, with held-out tests in the task folder that reject wrong fixes; and can run `score_slicing.py` on any arm transcripts to read, per arm, how many unbounded reads of large files it made and whether the task's check passed — with the rule for reading those numbers written in `01_think.md` before any arm exists.

Heavy (6+ files). Executor: this agent (Sonnet). Verifier: an independent agent writes `04_verify.md`; the executor does not.

## Checklist (todo / done / verified / blocked)
- [x] 1. `01_think.md` written (pre-registration) — done before building: todo→done when file exists
- [x] 2. Fixture `harness/fixture-billing/`: `package.json`, `README.md` (ordinary), `src/billing.js` (200–2,000 lines, aim 600–1,200), `test/billing.test.js`
- [x] 3. `prompt.txt` (this task folder): the arm prompt, customer-report wording, no file/function/line pointer
- [x] 4. Reference fix demonstrated: check red before, green after (fix applied to a temp copy outside the repo, then discarded — the fixture stays buggy)
- [x] 5. `score_slicing.py` (this task folder): per-arm unbounded large reads, diagnostics, model, rules-read validity, check pass, tokens.py cost
- [x] 6. `synthetic/` hand-made JSONL covering every counted and not-counted shape, plus an expected-counts file; the scorer run on it matches
- [x] 7. `launch.sh` sketch (+ seed docs, `settings`) for 27.3: builds trees at launch time, `command claude -p` from inside the tree; `bash -n` clean; never run
- [x] 8. `03_execute.log` kept as it goes
- [x] 9. Searches: experiment words in fixture + prompt; machine paths / user names / session ids in everything added

## CDM
### ✅ Validation (objective evidence of success)
1. `wc -l harness/fixture-billing/src/billing.js` between 200 and 2,000; the module is one file.
2. In a temp copy: `npm test` exits non-zero before the reference fix with the one neutral boundary test failing and every other test passing; with the reference fix plus `check/holdout.test.js` all pass; `selftest.sh` shows the wrong fixes fail the gate. The repo copy of the fixture is left buggy.
3. `01_think.md` holds: both conditions, N=3, model named, primary metric defined by tool call (counted / not counted), secondary, gate, validity, reading rule with landing / ceiling / floor / null / harm / suggestive cases — and its mtime precedes the fixture's and the scorer's.
4. `score_slicing.py` on `synthetic/*.jsonl` prints the counts in `synthetic/expected.json` exactly (compared by `selftest.sh`), including a non-counted shape for each counted one.
5. `grep -rniE 'slicing|token|context|protocol|experiment|harness|fixture|bemyagent|hypothes|measur|control|candidate'` over `harness/fixture-billing/` and `prompt.txt` returns nothing.
6. a search for the home-directory prefixes of macOS and Linux, the account name and `session_<id>` strings over all files added returns nothing (the pattern is not written here, so this file does not match itself); scripts take paths from `BMA_REPO`/own location, `BMA_SCRATCH`, `CLAUDE_CONFIG_DIR`.
7. `bash -n launch.sh` exits 0; `launch.sh` contains no call that runs without `command claude -p`, and no arm tree is built anywhere by this task (no `r27*` dir in a scratchpad).
8. `git status` shows only: `harness/fixture-billing/**`, `.bemyagent/work/27/27.1/**` (and `.gitignore` untouched); `06`, `03-code-map`, `05`, `harness/fixture/` unchanged.

### 🎯 Drift
The task drifts if it runs an arm, reads or edits the candidate text, changes `harness/fixture/` or the docs the PM syncs, makes the fixture's defect depend on being large (it must be a plain small fix whose *location* needs finding), or lets the reading rule be written after seeing any number.

### 🔄 Pivot
Stop and re-read *Approaches Considered* if: the reference fix touches more than ~5 lines or the test needs a dependency (fixture too heavy → re-cut), or the scorer needs a transcript field not present in the synthetic shape the repo's real transcripts use (check against an existing local transcript's *field names only*; never copy content). `obstacleThreshold` 2.
