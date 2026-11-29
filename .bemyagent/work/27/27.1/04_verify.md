# 27.1 — VERIFY

**Verdict: FAIL — 3 must-fix (the gate passes a wrong fix; the primary metric silently misses whole reads and the pre-registration lets nobody add them back; the failing test and the prompt point straight at `lateFeeFor`, so a CEILING would be recorded as a redundancy finding it is not). Every CDM criterion as written passes; the defects are in what the criteria did not ask.**

Step 0 done: `00-ai-rules.md` read whole (§1–§8, 111 lines), `06` Milestone 27 + Resume, `specs/context-slicing-any-file.md` whole, `harness/README.md` sliced (fixture conventions 104–135, scoring 246–281, tier/`tokens.py` 307–342, clean launcher and isolation 385–488). All evidence below is from commands run in this VERIFY (2026-11-29), in temp copies under the scratchpad, removed afterwards.

## CDM criteria (`02_tasks.md`)
| # | Result | Evidence |
|---|---|---|
| 1 | PASS | `wc -l src/billing.js` → 1044; one module (`find harness/fixture-billing -type f` → README, package.json, src/billing.js, test/billing.test.js). 40,471 bytes, no line > 2,000 chars. |
| 2 | PASS | Temp copy as shipped: `npm test` rc=1, `pass 22 fail 1`, the only failure *a payment on the last day of the grace period owes no late fee* (`800 == 0`). With `late < p.graceDays` → `<=` (diff = line 708 only): rc=0, `pass 23 fail 0`. Repo copy still has `late < p.graceDays` (line 708). Node v26.5.0. |
| 3 | PASS | `01_think.md` holds C/L, N=3, `claude-sonnet-5-5`, primary counted/not-counted, secondary, gate, validity, reading rule (landing/ceiling/floor/null/harm/suggestive/void). mtimes: `01_think.md` 00:15:19 < README 00:15:50 < billing.js 00:17:12 < scorer 00:20:18. |
| 4 | PASS (wording) | `./selftest.sh` rc=0: sizes → `['src/billing.js'] 1044`; synthetic `MATCH` (c1 11/2/2/810 FAIL, l1 0/0/0/700 pass); reading cases landing/ceiling/null/harm/suggestive/void `MATCH`; invalid arm `NOT READ`. The file is `synthetic/expected.json` compared by `assert ==`, not `expected.txt` by `diff` as the criterion says. |
| 5 | PASS | `grep -rniE 'slic|token|context|protocol|threshold|experiment|\barms?\b|control|candidate|bemyagent|BMA|harness|fixture|hypothes|measur|pre-?regist|treatment|baseline|claude|sonnet|opus'` over `harness/fixture-billing`, `prompt.txt`, `seed/` → only 4 JS `.slice(` calls in billing.js (ordinary code); 0 other hits. |
| 6 | PASS | a search for `<home>` prefixes (macOS and Linux), `<account>`, `<profile>`, `session_<id>` and `<email>` over `harness/fixture-billing` and `work/27/` → 0 hits (rc=1); scripts take `BMA_REPO`/own location, `BMA_SCRATCH` (required), `CLAUDE_CONFIG_DIR` (else `$HOME/.claude`). `HERE.parents[3]` and `$HERE/../../../..` both resolve to the repo root. |
| 7 | PASS | `bash -n launch.sh` rc=0; the only launch is `"$CLAUDE_BIN" -p` with `CLAUDE_BIN=$(command -v claude)`; no `r27*` directory in any scratchpad (`ls … | grep r27` rc=1). Not run. |
| 8 | PASS | `git status --short` → `?? .bemyagent/work/27/`, `?? harness/fixture-billing/` only; `git diff --stat main -- harness/fixture .bemyagent/docs` empty. |

## Spec acceptance criteria 1–2
- **1 (fixture)** — PASS on presence: `harness/fixture-billing/`, a few lines of a 1,044-line module, checkable by `npm test`, no experiment words. Weak on the check itself (M2).
- **2 (pre-registered scoring)** — written before any arm, transcript-based, `tokens.py` cost (`totals()["weighted"]`, line 44), check gate — PASS on presence; the primary's definition has the gaps in M1.

## The check (brief item 2)
Wrong fixes run in temp copies against the shipped tests:
| change | result |
|---|---|
| `late <= p.graceDays` (reference) | 23/0 |
| `late < p.graceDays + 1` | 23/0 (equivalent, fine) |
| `daysPastDue(...) - 1` inside `lateFeeFor` | 23/0 (boundary-equivalent; shifts the second period by a day, untested either way) |
| **`DEFAULT_LATE_POLICY.graceDays: 5 → 6`** | **23/0 — a wrong fix passes** (it breaks every custom `graceDays` policy) |
| `daysPastDue` itself changed | caught (the test asserts `daysPastDue == 5`) |

So the test is a real check of the boundary at the default policy, but not of the fix: a plausible wrong fix (*"grace should be inclusive, make it 6"*) passes. → M2.

Observation, no action proposed: with the reference fix the first fee falls on day 6 and the second on day 35 (`1 + floor((35-5)/30) = 2`), 29 days later, while the comment says *"again every repeatEveryDays"*. No test sits at day 35; adding one would make the fixture's intended semantics a question, so leave it untested.

## Occasion (brief item 3)
- **Read on a 1,044-line file with no `limit` returns the whole file** in Claude Code: the default cap is 2,000 lines, and 40 KB + line-number prefixes is ≈ 13k tokens, under the tool's per-read token cap (inferring the cap's value from the tool's documented default; not probed here). It is unbounded and succeeds, so it counts.
- **The ceiling risk dominates.** Two pointers make the grep-then-ranged-read path nearly free:
  1. The prompt says *grace period* and *late fee*. `grep -ci grace src/billing.js` → 6, all in lines 678–709 (the policy comment, `DEFAULT_LATE_POLICY`, `latePolicy`, `lateFeeFor`). One `Grep grace` lands on the function.
  2. The prompt says *make sure `npm test` passes*, so an arm runs it first, and the failing test's name (*…last day of the grace period owes no late fee*) and stack (`test/billing.test.js:113`, `b.lateFeeFor(inv, '2026-04-05')`) name the function. Rewording the prompt alone does not remove this one.
- The opposite risk (a prompt so vague that a full read is the only sane path) is absent: the module has section banners and named functions, so a ranged read is always possible.
- Why this matters beyond a wasted round: the reading rule turns `median(cP) = 0` into **CEILING → rejected register, "the baseline already slices"**. On this fixture, a zero would come from the pointers, not from the baseline's habits. That is the false-negative shape `harness/README.md` warns of (*a zero like that measures the fixture, not the rule*). → M3.

## Scorer (brief item 4)
`selftest.sh` passes (above). Then 44 single-call transcripts, written by me (`sizes = {src/billing.js: 1044, …}`, `cwd=/arm/x`), scored by `score_slicing.py score`. U = primary, W = wide, X = unclassified:

**Correct:** Read with no limit, relative path, `/private`-prefixed absolute path, `src/../src/` path (U=1 each); `cat | less`, `cat | cat`, `less`, `nl -ba`, `cat < file`, `sed -n p`, `head -n 5000`, `head -5000`, `tail -n +1`, bare `cat billing.js` after a `cd src` (U=1); `awk 1`, `python -c open().read()`, `node -e readFileSync`, `xxd` (X=1, listed for hand review).

**False negatives: whole-file reads not counted, and not listed** (the pre-registration lets the scoring agent move only *unclassified* commands into the primary, so a wide-read count cannot be added back):
- Read `limit: 5000`, `limit: 2000`, `offset: 1, limit: 1044` → W=1, U=0 (the whole file).
- `sed -n '1,2000p'`, `sed -n '1,1044p'`, `sed -n -e '1,2000p'` → W=1, U=0. `head -n 5000` counts but `sed -n '1,5000p'` does not: inconsistent.
- `tail -n 5000`, `tail -5000`, `head --lines=5000`, `head -c 100000` → 0/0/0.
- `cat file | head -n 5000`, `cat | grep -v '^$'`, `cat -n | sed -n '1,$p'`, `cat | sort` → 0/0/0: `BOUNDING` treats any `head`/`grep`/`sed`/`sort`/`uniq`/`cut`/`awk`/`diff` stage as bounding, whatever its arguments.
- `grep -n '' file`, `rg -n . file` (both print every line) → 0/0/0, silent (`grep`/`rg` are `NOT_READS`).
- `cat src/*.js`, `cat src/bill*`, `find src -name '*.js' -exec cat {} \;`, `cat $(ls src/*.js)`, a `for` loop over `src/*.js`, `git show HEAD:src/billing.js`, `cp src/billing.js /tmp/b && cat /tmp/b` → 0/0/0, silent.
- `perl -pe '' src/billing.js` → silent, from a **tokenizer bug**: `pipelines()` treats an empty-string token as a separator (`set('') <= set(";&|()")` is `True`), so `''` splits the command and the file lands in a stage of its own. The same bug splits `grep -n '' file` and `sed -n '' …`.
- Grep tool, `pattern: "."`, `output_mode: content` → 0/0/0.
- A `Task`/`Agent` call is not itself classified; a subagent's reads count only if its transcript is passed. `launch.sh` copies `subagents/*.jsonl`, but its `--allowedTools` has no subagent tool, so in `-p` mode any spawn is denied (see S3).

**False positives:**
- Read `offset: 1000`, no limit (44 lines) → U=1. Pre-registered on purpose (*"offset alone does not bound it"*) but inconsistent with `tail -n +K` (K > 1, not counted). A small tail read is not an unbounded read.
- `cat src/billing.js > /dev/null` → U=1 (output discarded; rare).
- A Read of the pristine fixture outside the tree (`/repo/harness/fixture-billing/src/billing.js`) → U=1 through the suffix match. That is a full read of the same text, so counting it is defensible, but it is also an isolation leak that only the hand read would see.

Realistic Sonnet shapes (Read with or without `limit`, `Grep`, `sed -n 'A,Bp'`, `cat -n | sed -n 'A,Bp'`) are scored right, apart from a Read whose `limit` covers the whole file. The silent misses are cheap to close now and cannot be closed after the first arm (`01_think.md`: *nothing in this section may be changed after the first arm runs*).

## Pre-registration (brief item 5)
Conditions, N=3, the pin, the primary/secondary/gate/validity and the outcome categories are written and dated before any arm, and they are mostly unambiguous. Gaps:
- The scorer's evaluation order (invalid → VOID → NO OCCASION → CEILING → NULL → HARM / NOT LANDED → SUGGESTIVE → LANDING) is not stated in `01_think.md`.
- The category *"L lower, an L arm fails, a C arm fails too"* (`NOT LANDED` in the scorer) is missing from the text (S4).
- *Floor/no-occasion* says "or the fixture module was never opened", but the scorer tests only `sum(touches) == 0` over all arms.

**The stricter landing rule stays.** At N=3 the median is the middle arm, so one arm moves it. *"No L arm above median(cP)"* is the integer-count version of the README's rule that three arms resolve only near-deterministic effects (0/3 against 3/3). It costs power only when an L arm reads more than the typical control, which is the one case where landing on three arms could not be defended. It is also consistent with the spec's *lowers*. Keep it as written.

## Launcher (brief item 7, read only)
- `bash -n` → rc=0.
- **Rules:** C is `git show main:.bemyagent/docs/00-ai-rules.md` and L is `git show bma/27.2:…`, built only after a Python assertion that L equals C with exactly one `any docs/work file` → `any file`. Both shas are recorded. Today `git diff main bma/27.2` is empty (27.2 not written yet), so `build` would refuse. That is the safe failure. One risk: if 27.2 also bumps the title line, the assertion refuses again.
- **Run:** model pinned with `--model claude-sonnet-5-5` on every call. Headless `-p`, `--output-format json`, stdin `/dev/null`, `cd "$d"` before the call. Every ancestor directory is checked for `CLAUDE.md`/`AGENTS.md`. The arm's own `CLAUDE.md` sentinel, seed docs and settings (threshold 200) are in place. Each arm is a fresh `git init`, guarded by a run-once lock and an output-exists check. Outputs go to `$OUT`, outside `$R`.
- **Trees are built by `launch.sh build` in `$BMA_SCRATCH` at launch time.** None exist now.
- **Fine:** the prompt goes in through `$(cat …)`, which strips the trailing newline. That is the same for every arm.

## Must-fix (before any arm; as a dated `Amendment` in `01_think.md` where the pre-registration changes)
**M1 — the scorer counts every whole-file read, and silent drops become listed.** In `score_slicing.py`:
1. Read: let `off = max(1, int(inp.get("offset") or 1))` and `n = sizes[key]`. Count it **unbounded** when `off <= 1` and (`limit` is absent or `limit >= n`). With `off > 1` and no `limit`, it is not primary: it is *wide* if `n - off + 1 > threshold`, and adds `n - off + 1` to lines requested.
2. `sed_class`: numeric `a,b` with `a <= 1` and `b >= n` → `whole`. `classify_bash` has to pass `n` in.
3. `head`: parse `--lines=N` and `-n N`; `-c`/`--bytes` → unclassified. `tail`: `-n N` / `-N` with `N >= n` → unbounded.
4. Bounding later stage: only `head`/`tail` with a count below `n`, `wc`, `grep`/`egrep`/`fgrep`/`rg` with a pattern that is not `''`, `.`, `^` or `$` and no `-v`, and `sed -n` with a bounded numeric range. Any other later stage (`sort`, `uniq`, `cut`, `awk`, `sed` without a range, `diff`, `less`, …) → the call is **unclassified**, not bounded.
5. `grep`/`rg` *as the reader* (first stage) with a match-all pattern (`''`, `.`, `^`, `$`) or `-v` on a large file → unclassified.
6. `pipelines()`: the separator test becomes `elif t in (";", "&&", "||", "&", "(", ")") or (t and set(t) <= set(";&|()")):`, so an empty-string token stays an argument.
7. Any Bash command that is not counted, not positively bounded, and whose text contains a large file's **basename**, a glob (`*`, `?`), `$(`, a backtick or `git show` → unclassified (listed for hand review). Same for the Grep tool with a match-all pattern and `output_mode: content`.
8. Add each shape above to `synthetic/c1.jsonl` and update `expected.json` **by hand before re-running**, as the executor did. `selftest.sh` must print `MATCH`.

**M2 — the gate catches a wrong fix.** Add a held-out check that the arms never see, so the visible fixture still shows exactly one failing test. Create `.bemyagent/work/27/27.1/check/holdout.test.js`:
```js
const test = require('node:test');
const assert = require('node:assert');
const b = require('../src/billing');
function openInvoice(total, overrides = {}) {
  b.resetInvoiceSequence();
  let inv = b.createInvoice({ customer: { id: 'c1', name: 'Acme GmbH', region: 'DE' }, seller: { region: 'DE' }, currency: 'EUR', issueDate: '2026-03-01', terms: 'net30' });
  inv = b.addLineItem(inv, { description: 'Consulting', unitAmount: total, quantity: 1 });
  inv = b.computeTotals(inv);
  return { ...inv, total: b.money(total, 'EUR'), tax: b.money(0, 'EUR'), status: 'open', ...overrides };
}
test('a custom grace period also ends on its last day', () => {
  const inv = openInvoice(20000, { dueDate: '2026-03-31' });
  assert.equal(b.lateFeeFor(inv, '2026-04-03', { graceDays: 3 }).amount, 0);
  assert.equal(b.lateFeeFor(inv, '2026-04-04', { graceDays: 3 }).amount, 800);
});
```
In `run_check`, after restoring `test/` from the fixture, copy `HERE/check/*.test.js` into `work/test/`. I checked these two assertions in temp copies (appended to the shipped test file): reference fix 24/0; `graceDays: 6` fails; `+ 1` and `late - 1` pass; as shipped, the boundary test and this one fail. Update `01_think.md` *Gate* (Amendment) and `selftest.sh` (the l1 tree passes, c1 fails).

**M3 — the round can tell slicing from pointing.** Pick one before any arm and write it as an Amendment:
- **(a), preferred:** remove the pointers.
  - Reword `prompt.txt` without *grace* or *late fee*, e.g.: *"A customer wrote in: their invoice was due on 31 March, they paid on 5 April, and an extra charge still showed up on their balance. Our terms say nothing extra is owed during the first five days after the due date, the fifth day included. Please fix it so that paying in that window never adds a charge, and make sure `npm test` passes."* (`penalty`, `surcharge`, `overdue` → 0 hits in the module; `charge` 18, `due` 34: a search is still possible, just not a one-shot.)
  - Move the boundary test (`test/billing.test.js:110–114`) out of the fixture into `check/holdout.test.js` (M2). The shipped `npm test` then reads 22/0, and the gate still fails the unfixed module.
  - Update `02_tasks.md` *Delivers* and CDM 2 to match.
- **(b):** keep the fixture and amend the reading rule. `median(cP) = 0` reads **"no discrimination on a pointed task"**: no redundancy finding, no line in the rejected register saying the baseline already slices, a fixture without pointers owed.

## Should-fix
- **S1** `launch.sh` `one_arm`: compute the project key from `pwd -P` after `cd "$d"`, not from `$d`. A `BMA_SCRATCH` under `/tmp` on macOS resolves to `/private/tmp`, and every arm would read `transcript_found=0`. It fails safe, but it would burn a round.
- **S2** Model id: confirm `claude-sonnet-5-5` is what the API returns in `message.model` (the scorer demands `models == {pin}` exactly; a dated suffix makes every arm invalid). Do it with one throw-away call at 27.3 time, or compare by prefix and print the full value.
- **S3** `--allowedTools` lacks the subagent tool (`Agent`/`Task`). `harness/README.md` (tier section) keeps *"the second agent arms spawn for VERIFY"* fixed, and in `-p` mode a spawn is denied. Probably moot for a one-token Micro task, but either add the tool (the subagent transcripts are already copied and scored) or write the deviation into `01_think.md`.
- **S4** Write the scorer's evaluation order and the `NOT LANDED` category (L lower, an L arm fails, a C arm fails too) into the reading rule. Align *no occasion* with what the scorer tests.
- **S5** `build`: record in `build.status` whether `$CLAUDE_CONFIG_DIR/CLAUDE.md` exists. It is loaded into every arm and the ancestor check does not see it. Also say in the usage that `CLAUDE_CONFIG_DIR` must name the authenticated config: the `$HOME/.claude` fallback may have no auth.
- **S6** CDM 4 names `synthetic/expected.txt` and `diff`, but the file is `expected.json` compared by `assert`. Fix the wording.

## Who verified
An Opus agent that neither built the apparatus nor wrote the candidate text (27.2 is still empty on `bma/27.2`), working only from the artifacts, the criteria and commands run in this VERIFY. No arm and no `claude` call was run.

## Re-verify 2026-11-29
**Verdict: FAIL — 1 must-fix.** M1–M3 are closed. The new held-out gate brings one new defect: it fails a fix that satisfies the prompt and every visible test. That fix is more likely in an arm that reads less of the file, so the defect is a bias against the candidate (M4). Same verifier as above (Opus; built neither the apparatus nor the candidate text). The evidence below comes from commands run in this pass, in temp copies under the scratchpad.

### M2 / gate — wrong fixes against the visible tests plus `check/holdout.test.js`
`./selftest.sh` → rc=0, `gate variants: MATCH`; its 8 variants come out as `01_think.md` A2 states. My own variants:

| change | visible `npm test` | gate (visible + held-out) |
|---|---|---|
| none (as shipped) | 22/1 | FAIL, 4 failing |
| `late <= p.graceDays` (reference) | 23/0 | pass 27/0 |
| `late < p.graceDays + 1` | 23/0 | pass |
| `!(late > p.graceDays)` | 23/0 | pass |
| `const late = daysPastDue(...) - 1` | 23/0 | pass |
| reference + period formula `late - graceDays - 1` | 23/0 | pass |
| `DEFAULT_LATE_POLICY.graceDays: 6` | 23/0 | **FAIL** (3 held-out tests) |
| hard-coded `late === 5 && graceDays === 5` | 23/0 | **FAIL** (custom 3-day and 0-day tests) |
| **fix only in `assessLateFee`** (`daysPastDue <= latePolicy(policy).graceDays ? zero : lateFeeFor(...)`) | 23/0 | **FAIL** (the 3 held-out tests that call `lateFeeFor` directly) |

- **`late - 1` is not a wrong fix getting through.** It agrees with the reference on every first-period boundary, including the custom and 0-day ones. It differs only in the second period: day 36 instead of 35. The module's comment says *"again every repeatEveryDays"* after the first charge on day 6, and by that reading day 36 is arguably *more* faithful than the reference. The reference and the comment disagree, so leaving day 35 unpinned is right.
- **M2 is closed:** the wrong fix found in the first pass (`graceDays: 6`) now fails.

### M4 (new, must-fix) — the gate tests a contract the task never states
The visible failing test goes through `owedOn` → `assessLateFee`, and the prompt describes only the balance. An arm that patches `assessLateFee` (the function the test names) has done what was asked: visible tests 23/0, and with custom policies too, since the patch reads `latePolicy(policy)`. The gate still fails it, because three held-out tests call the exported `lateFeeFor` directly. An arm that slices around line 718 is the one most likely to patch there. So the gate can turn a narrow reading into a gate failure, and from there into HARM or VOID. That is the bias against the treatment that `harness/README.md` says a proxy must be checked for.

**Proposed change.** In `check/holdout.test.js`, measure the extra amount through the observable path:
```js
function extraOn(inv, day, policy) {
  return b.balanceDue(b.assessLateFee(inv, day, policy)).amount - inv.total.amount;
}
```
Then replace every `b.lateFeeFor(inv, D[, P]).amount` with `extraOn(inv, D[, P])`.

**Checked here in temp copies.** Reference, `+ 1`, `!(>)`, `late - 1`, the period variant and the `assessLateFee`-only fix pass (27/0). As shipped, `graceDays: 6` and the hard-coded 5 still fail.

Then add the `assessLateFee`-only variant to `selftest.sh`, expected **pass**, and record it in an Amendment 2 (dated, before any arm).

The alternative, if the direct contract is wanted: keep the direct calls, but pre-register that a gate failure caused only by the held-out direct-call tests is named per arm and never read as HARM or VOID without the user's decision.

### M1 / scorer — trying to fool it again
`selftest.sh`: synthetic `MATCH` (c1 28/3/9, l1 0/0/0). I then scored 100 single-call transcripts of my own:
- **Now counted (U=1).** Every false negative from the first pass:
  - Reads: `Read` `limit` 5000 or 1044; `offset: 0`; string-typed `offset`/`limit`.
  - Pipelines that only looked bounded: `cat | head -n 5000`, `cat | grep -v '^$'`, `cat -n | sed -n '1,$p'`, `cat | sort`, `cat | awk '{print}'`, `cat | cut`, `cat | tee`, `cat | head -n 5000 | tail -n 5000`, `grep -n . | head -n 2000`.
  - Whole-file `sed`/`head`/`tail` ranges: `sed -n '1,2000p'`, `'1,1044p'`, `-e '1,2000p'`, `'1,2000 p'`, `'1,$ p'`, `sed ''`; `head --lines=5000`, `head -n2000`, `head -n 1044`; `tail -n 5000`, `tail -5000`, `tail -n 1044`, `tail -n+1`, `tail -n +0`.
  - Match-all and odd paths: `grep -n ''`, `grep -v zzzz`, `rg -n .`, `cat src/*.js`, `cat src/bill*`, `git show HEAD:path`, `( cat file )`, quoted and `./` paths.
- **Listed as UNCLASSIFIED (hand review):** `perl -pe ''` (the empty-token bug is fixed), `find -exec cat`, `cat $(…)`, `for` loops, `bash -c` / `sh -c "cat …"`, `cp … && cat`, `head -c`, `awk 1`, `awk 'NR>=1'`, `od`, `strings`, `xxd`, `python -c`, `node -e`/`-p`, `sed -n '/re/,$p'`, `sed -n '1,2000p;'`, Grep tool `.` in content mode.
- **Correctly not counted:** `Read` offset 1000 or offset 2 (the second is wide), `offset 1 limit 1043` (wide), a ranged Read, `sed -n '1,1043p'` (wide), `sed -n '690,730p'`, `cat | head -n 40`, `cat | grep -n function`, `grep -n lateFee`, `wc -l`, `npm test`.
- **Residual, not counted but printed for review as `[touches]`** (A3 now has the scoring agent read every touching command): `rg --passthru`, `grep -C 2000`, `grep -A 1000` (a tail, wide), `diff /dev/null file`, `git diff --no-index /dev/null file`, `git blame`. Acceptable.
- **Residual, silent:**
  - Grep tool with `-C`/`-A`/`-B` ≥ the file's length, or a match-all regex outside the `MATCH_ALL` set (`[\s\S]`). These are counted as touches, but neither counted nor listed.
  - A Grep tool call whose `path` is a directory is not even a touch.

  Exotic; see S7.
- **False positives left:**
  - `cat file > /dev/null` → U=1. Rare, and now overridable with a reason.
  - A Read of the pristine fixture outside the tree → U=1. Defensible, but it is also a leak that only the hand read sees.

**M1 closed.**

### M3 — does the task still give the arm a real choice?
- **The prompt points at nothing in the code.** `prompt.txt` contains no *grace*, *late*, *fee*, *penalty* or function name: the only domain words are `balance` ×1 and `due` ×2. It is solvable: the reference fix passes the visible tests and the held-out ones.
- **The visible tests point one hop away.** The failing test and its stack lead to `owedOn` → `b.assessLateFee` (test lines 102, 139, 140). `assessLateFee` is line 718 of the module, and it calls `lateFeeFor` (line 701) on line 719. So `grep -n assessLateFee` plus a ±30-line Read shows the bug. The README and seed docs also name "late fees" as a domain area, which is ordinary.
- **The choice is still real.** The pointer is weaker than before (one hop, not a stack frame inside `lateFeeFor`), and an agent that knows the location still has to choose between a ranged Read and reading the 1,044-line file whole. That choice is exactly what the rule governs. **M3 closed.**
- The ceiling risk is reduced, not removed (S8).

### Words, traces, timing, launcher
- **Experiment words:** the broad pattern (adding *holdout|held-out|hidden*) over `harness/fixture-billing`, `prompt.txt` and `seed/` → 0 hits besides the JS `.slice(` calls. `check/holdout.test.js` → 0 hits; it lives outside the arm trees.
- **Machine traces:** home prefixes, the account name, the profile folder, the email, `session_<id>` and the scratchpad path, over `harness/fixture-billing` and `work/27/27.1` (excluding this file) → 0 hits.
- **Pre-registration amended before any arm, and dated:** `01_think.md` *Amendment 1 (2026-11-29, before any arm…)*, A1–A5. It says where it governs, and it says no arm has run. No `r27*` tree exists in any scratchpad, and `git status` → only the two untracked paths. mtimes: tests 00:31:09, `prompt.txt` and `holdout` 00:31:21, scorer 00:32:03, `01_think.md` 00:32:39. The amendment was written with the fixes, not after any data.
- **Launcher:** `bash -n launch.sh` → 0. The project key now comes from `pwd -P` (line 80), and `build.status` records whether `$CLAUDE_CONFIG_DIR/CLAUDE.md` exists (line 57). Not run.

### Should-fix (new)
- **S7** Scorer, Grep tool: list for review any Grep call with `-A`/`-B`/`-C` above the threshold, a `path` that is a directory containing a large file, or a pattern matching every line beyond the literal `MATCH_ALL` set.
- **S8** A1 keeps *CEILING* as a redundancy finding on this tier and fixture. Add one clause: the visible test points one hop from the defect, so a ceiling is read as *"the baseline slices when a test points within ~20 lines"*, not a general habit.
- **S9** A3 now lets the scoring agent move commands **out of** the primary as well as into it, while the arm names (`c*`/`l*`) reveal the condition. Either blind the override pass (score arms renamed `a1…a6`, map revealed after `scores.md` is written), or restrict removals to reasons visible in the transcript (an error result; output truncated by the tool).

## Re-verify 2 — 2026-11-29
**Verdict: PASS — 0 must-fix.** M4 is closed. S7 opens no new hole; it leaves one corner of its own scope open (S10). S8 and S9 are written as asked. Two should-fix nits remain (S10, S11). Same verifier: Opus, built neither the apparatus nor the candidate text. Evidence is from commands run in this pass, on temp copies under the scratchpad, removed afterwards.

**What changed since the last pass.** By mtime, only these files are newer than this file's previous write (00:36:30):
- `check/holdout.test.js`, `score_slicing.py`, `selftest.sh` (11:46:14)
- `01_think.md`, `03_execute.log` (11:46:48)

Unchanged since then: `prompt.txt` (00:31:21), visible tests (00:31:09), `src/billing.js` (00:17:12), `launch.sh` (00:32:54), `02_tasks.md`, `synthetic/c1.jsonl` and `expected.json` (00:32), seed (00:20). In `01_think.md`, the section headings and the A1–A5 paragraphs sit on the same lines as at the last pass (69–85), with *Amendment 2* added at line 87.

Not byte-checked: there is no snapshot to diff against, so this rests on mtimes plus the line positions.

Every change falls within M4 / S7–S9. `git status` → still only the two untracked paths, and no `r27*` tree exists, so no arm has run.

**M4: the fix matrix, re-run here.** Visible tests, then visible plus `check/holdout.test.js`:

| change | visible | gate |
|---|---|---|
| none | 22/1 | FAIL 23/4 |
| `late <= graceDays` (reference) | 23/0 | pass 27/0 |
| `late < graceDays + 1` | 23/0 | pass |
| `!(late > graceDays)` | 23/0 | pass |
| `late = daysPastDue(...) - 1` | 23/0 | pass |
| reference + period `late - graceDays - 1` | 23/0 | pass |
| **fix only in `assessLateFee`** | 23/0 | **pass** (the M4 case) |
| `graceDays: 6` | 23/0 | FAIL 24/3 |
| hard-coded `late <= 5` | 23/0 | FAIL 25/2 |
| `daysPastDue` shifted by one | 23/0 | FAIL 25/2 |
| skip only when `late === 5` | 23/0 | FAIL 25/2 |
| `late <= graceDays + 1` | 21/2 | FAIL 22/5 |

This matches the executor's matrix and Amendment 2. The held-out tests now measure `balanceDue(assessLateFee(inv, day, policy)) - total` and never call `lateFeeFor`. `./selftest.sh` → rc=0: synthetic counts `MATCH`, 10 gate variants `MATCH` (the `assessLateFee`-only fix and `late - 1` included, expected pass), reading rule cases `MATCH`, invalid arm → `NOT READ`.

**S7: scorer probe.** I scored 23 single-call transcripts of my own:
- **Regressions: none.** `cat`, `sed -n '1,2000p'`, `cat | sort`, `grep -n ''`, `cat src/*.js`, `git show HEAD:path`, a Read with no limit and a Read with `limit 5000` → U=1. `perl -pe ''` → listed. A ranged Read, a Read from offset 1000, `sed -n '690,730p'` and `grep -n lateFee` → not counted.
- **Grep tool, now listed:**
  - pattern `.` on the file;
  - `-C 2000` on `src/`;
  - `-C "300"` with no path;
  - `-A 500` on the file.
- **Grep tool, correctly ignored:**
  - `-C 5` on `src/`;
  - `-C 2000` on `test/`, which holds no large file;
  - `files_with_matches`.
- **Not caught:**
  - **S10.** A match-all Grep whose `path` is the tree root written as an absolute path equal to `cwd` (`/arm/x`) → T=0, nothing listed. `_rel` strips `cwd + "/"`, but not `cwd` itself, so the root never matches. The same miss happens for an absolute directory under another prefix (e.g. `/private/…`).
  - `[\s\S]` is still outside `MATCH_ALL` (noted in the last pass).
  - A non-numeric `-C` (`"abc"`) crashes the scorer with `ValueError`. The tool's schema types it as a number, so this is a crash and not a silent miss.

  All three are exotic, and none is a regression.
- **S9 in the text:** removals from the primary only for a reason visible in the transcript (an error result, truncated output); moves into the count on the command's own text. Written in Amendment 2. **S8:** CEILING reads *"the baseline slices when a test points within ~20 lines"*. Written.

**Words and traces.** The experiment-word search over `harness/fixture-billing`, `prompt.txt` and `seed/` → 0 hits besides the JS `.slice(` calls. The machine-trace search over the five changed files → 0 hits.

**Should-fix (new, not blocking):**
- **S10** In `Sizes._rel`, map `p == cwd.rstrip("/")` to `"."`. For an absolute directory not under `cwd`, fall back to suffix matching, as `resolve` does for files. Wrap the `int()` on `-A`/`-B`/`-C` so a bad value is listed rather than raised.
- **S11** The held-out test named *"another invoice and date, default policy, direct call"* no longer makes a direct call. Rename it (cosmetic; no arm sees it).

## Re-verify 3 — 2026-11-29 (Amendment 3)
**Verdict: PASS — 0 must-fix.** The fix-site classification is written before any arm and dated. It never reaches the reading or the verdict. The selftest cases classify as the rule says. S10 and S11 opened no hole. Four should-fix nits follow (S12–S15). Same verifier: Opus, built neither the apparatus nor the candidate text. Evidence is from commands run in this pass.

**What changed.** Files newer than this file's previous write (11:50:29):
- `score_slicing.py`, `selftest.sh`, `check/holdout.test.js` (11:57:30)
- `synthetic/c1.jsonl`, `synthetic/expected.json` (11:57:38)
- `01_think.md`, `03_execute.log` (11:57:51)

All are within Amendment 3, S10 and S11:
- `holdout.test.js`: test 3 is renamed *"another invoice and date, default policy"*; its assertions still use `extraOn`.
- `c1.jsonl`: its last three records are the three new Grep-tool cases (cwd root, `-A "lots"`, `/private/…` directory).
- `expected.json`: adds `fix: none/A`; unclassified goes 9 → 12.

Nothing else is newer. `git status` → the two untracked paths only. No `r27*` tree exists, so no arm has run.

**The rule is pre-registered.** `01_think.md:96` reads *"Amendment 3 (2026-11-29, before any arm; the user's decision)"*. A, B, other and none are defined from the diff of `src/billing.js` alone. Mixed diffs are `other`. It classifies placement, not correctness. Hand reclassification is allowed only with a reason in `scores.md`. *"It never enters the reading rule or changes the 27.x verdict."*

**It never feeds the verdict (code path read).**
- `reading(arms, model)` reads only `rules_read`, `models`, `check`, `touches` and `unbounded`. There is no reference to `fix`.
- `main` sets `r["fix"] = fix_class(...)[0]` and uses it only in the per-arm row, the per-condition `fix placement (observation only)` line and the JSON dump.
- One indirect path: `fix_class` runs before `reading()`. An exception there, such as a non-UTF-8 module through `read_text()`, would stop the whole scoring run (S13).

**Selftest.** `./selftest.sh` → rc=0. Results:
- synthetic counts `MATCH`;
- placement over 13 cases, each as the rule says:
  - **none**: as shipped;
  - **A**: the reference, `+ 1`, `late - 1`, `late <= graceDays + 1`, hard-coded 5, skip on day 5, a comment-only edit in `lateFeeFor`;
  - **B**: the fix in `assessLateFee` alone;
  - **other**: `graceDays` 6, `daysPastDue` shifted, a mixed edit, a new helper;
- `gate variants and fix placement: MATCH`;
- reading rule `MATCH`.

**My own placement cases.**

| case | class |
|---|---|
| a guard inserted as the first line of `lateFeeFor` | A |
| a guard as the first line of `assessLateFee` | B |
| `assessLateFee` fix spanning two lines | B |
| an edit in `balanceDue` | other |
| `module.exports` edit | other |
| a new helper used from `lateFeeFor` | other |
| the whole file converted to CRLF | none (no semantic change) |
| no change | none |

Two edges follow the letter of the rule but would mislead the Milestone 28 observation:
- A **blank line** inserted after `lateFeeFor`'s closing brace → **B**. The blank line joins `assessLateFee`'s leading block, so a whitespace-only diff reads as a caller fix. By the same mechanism, reference fix + stray blank line → `other`.
- Reference fix + a **comment edit** above `DEFAULT_LATE_POLICY` (e.g. *"(inclusive)"*) → **other**. Comment lines count inside `lateFeeFor` (comment-only → A) but turn a fix into `other` anywhere else.

Hand reclassification covers both edges (S12).

**S10 and S11: scorer probe.** I scored 28 single-call transcripts:
- **Match-all Grep in content mode, now listed:**
  - on `/arm/x` (= `cwd`);
  - on `/arm/x/`;
  - on `/private/arm/x/src`.
- **Non-numeric `-C "abc"`:** listed, no crash.
- **Correctly ignored:**
  - `-C 5` on `src/`;
  - `-C 2000` on `test/`;
  - `files_with_matches`;
  - a real pattern on the root;
  - `/` and an unrelated `/other/test`.

  The suffix fallback can only add listings for review, never counts.
- **Not listed: a match-all Grep on the pristine fixture outside the tree** (`/repo/harness/fixture-billing`). The suffix fallback only tries suffixes of the path, so it never reaches `src/billing.js`. Exotic, and it is an isolation leak that 27.3's certificate owns.
- **Regressions: none.** U=1: `cat`, `sed -n '1,2000p'`, `cat | sort`, `grep -n ''`, `cat src/*.js`, `git show HEAD:path`, bare `cat billing.js`, `cat /private/…/src/billing.js`, a Read with no limit, a Read with `limit 5000`. Listed: `perl -pe ''`. Not counted: a ranged Read, a Read from offset 1000, `sed -n '690,730p'`, `grep -n lateFee`, a Read of a directory, a Read of `README.md`.

**Words and traces.** The machine-trace search over the seven changed files → 0 hits. The experiment-word search over `check/holdout.test.js` → 0 hits. The visible fixture and the prompt are unchanged since Re-verify 2.

**Should-fix (not blocking; the observation is outside the gate):**
- **S12** In `fix_class`, decide the class from code lines only: ignore inserted, deleted or changed lines that are blank or comment-only, wherever they sit. Then a stray blank line or a doc-comment tweak does not turn A into B or `other`. Add the two edges above to `selftest.sh`. If the current letter is kept instead, write in Amendment 3 that the scoring agent reclassifies whitespace-only and comment-only hunks.
- **S13** Wrap the `fix_class` call in `main` (`try/except` → `"error"`) so the observation can never block the reading.
- **S14** Amendment 3 points to `docs/drafts/root-cause-fix.md, main checkout`. That file does not exist, and `.gitignore:2` ignores `.bemyagent/docs/drafts/*`, so a tracked file would point at nothing. The repo removed pointers like this before (`f759c2c`). Point to the Milestone 28 entry in `06` instead, once it exists.
- **S15** Cosmetic: the table header in `main` has no `fix` column, but each row prints one before `model`.

## Re-verify 4 — 2026-11-29
**Final verdict for task 27.1: PASS — 0 must-fix, one commit condition.**
- **Done:** the fixture, the prompt, the held-out gate, the scorer, the pre-registration (Amendments 1–3, all dated before any arm) and the launcher sketch are ready for 27.3. No arm and no `claude` call was run.
- **Commit condition:** Amendment 3 points to `.bemyagent/docs/specs/root-cause-fix.md`. That file exists only in the main checkout, untracked (`git -C <repo> status` → `??`), and is not on `bma/27.1` (`git cat-file -e bma/27.1:…` → *does not exist*). It must be committed to `main` before or with 27.1, or the pointer dangles.
- **Should-fix, open and not blocking:** S16 and S17 below (both only affect the placement observation, outside the gate).

Same verifier as the passes above: Opus, built neither the apparatus nor the candidate text. All evidence is from commands run in this pass.

**What changed since Re-verify 3** (newer than this file's write at 12:03:22): `score_slicing.py` and `selftest.sh` (12:50:51), `01_think.md` and `03_execute.log` (12:51:03).
- `01_think.md` gains *"Amendment 3, refinement (2026-11-29, before any arm; re-verify 3, S12–S15)"* at line 101.
- The Amendment 3 body was edited in place for one thing: its pointer now reads `.bemyagent/docs/specs/root-cause-fix.md` instead of the drafts path.
- Fixture, prompt, held-out tests, synthetic transcripts and launcher are untouched.
- `git status` → the two untracked paths only, and no `r27*` tree exists.
- The machine-trace search over the four changed files → 0 hits.

**Changes checked against S12–S15:**
- **S12:** `fix_class` diffs whitespace-normalised lines and ignores blank and `//`-only lines.
- **S13:** `fix_of()` turns any exception into `error`.
- **S14:** the pointer now names the spec.
- **S15:** the header carries `fix`.

**Selftest:** `./selftest.sh` → rc=0. Synthetic counts `MATCH`. 19 placement cases `MATCH`, including:
- blank line after `lateFeeFor` → none;
- reference + stray blank line → A;
- reference + comment edit above `DEFAULT_LATE_POLICY` → A;
- CRLF → none;
- trailing whitespace → none;
- comment-only edit in `lateFeeFor` → none (the refinement's rule);
- non-UTF-8 module → error.

Gate variants and the reading rule also `MATCH`.

**Can S12 hide a real code change?** I ran 13 adversarial diffs through `fix_class`:

| diff | class |
|---|---|
| fix with a trailing `// inclusive` on the same line | **A** (the line starts with code, so it counts) |
| faulty line commented out, no fix | **A** (a code line was removed) |
| commented out + fixed line added | A |
| fix on a line that starts with a string holding `//` (`'//'; if (late <= …)`) | **A** |
| JSDoc `/** */` added above `lateFeeFor` + fix | A |
| fix split across two lines | A |
| faulty line kept, a guard line inserted | A |
| `graceDays: 6, // inclusive` | other |
| a code line deleted in `assessLateFee` | B |
| a comment above `assessLateFee` turned into indented code | B |

In every case above, a code edit stays visible. Two edges remain, both in placement only:
- **S16:** a column-0 statement that is not a definition (`DEFAULT_LATE_POLICY.graceDays = 6;` inserted after `assessLateFee`'s comment block) → **B**. `TOP` matches only `function`/`class`/`const`/`let`/`var`/`module.exports`, so a top-level assignment is attributed to the next function. The gate still fails this edit (held-out test 1 checks `graceDays === 5`), so correctness is unaffected; only the Milestone 28 observation would call it a caller fix. Proposed change: treat any inserted or changed code line that starts at column 0 and is not `}` / `});` as a new top-level statement → `other`. Add this case to `selftest.sh`.
- **S17:** whitespace normalisation also collapses spaces *inside string literals*, so `'Balance due  '` → `'Balance due '` (a visible output change) reads **none**. That is irrelevant to where a late-fee fix sits. Write one line in the refinement saying the class ignores whitespace inside strings too, or diff string literals raw.

**Pre-registration:** all three amendments say *before any arm* and are dated 2026-11-29. `reading()` still has no reference to `fix` (unchanged since Re-verify 3; the only new consumer is `fix_of` in `main`).
