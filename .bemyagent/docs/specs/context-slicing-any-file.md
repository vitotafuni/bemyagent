# Context Slicing for any file — the surviving part of an external token-hygiene proposal
**Status**: todo — Milestone 27, opened 2026-11-28 (the user: *proviamo*). Promoted from `drafts/token-hygiene.md`; the sections after the open questions are that draft's discussion, kept whole.

## Description
*Context Slicing* in §3 today covers "any docs/work file" above `contextSlicingThreshold`: grep, expand, full read last. A source file is outside it, so nothing in the rules says how to read a large one. The candidate widens the scope to **any file**: a two-word change, no new setting, no new THINK field. It lands only if a measured round shows that agents read less of large files with it and do the task as well.

## Acceptance criteria
- [ ] Fixture in `harness/`: one task that needs a few lines of a source module above the threshold (> 200 lines), with the answer checkable by a command. No experiment words in the fixture (`harness/README.md`).
- [ ] Pre-registered scoring written before any arm runs: unbounded reads of files above the threshold, counted from the transcript (never from what the agent reports); cache-weighted cost via `harness/tokens.py`; the task's check passes.
- [ ] Round: control (rules as released) vs candidate, N=3 each, model pinned, scored by an agent that wrote neither the text nor the apparatus.
- [ ] Lands only if the candidate lowers unbounded large reads with correctness unchanged: then the rule in §3 of `00-ai-rules.md` and `BEMYAGENT.md`, the two copies identical (`cmp`), a MINOR release. Otherwise a line in `decisions/rejected.md` and nothing changes.

## Open questions
- Harnesses already page large reads (Claude Code's Read stops at 2,000 lines): the gain may sit only in the 200–2,000-line band. The fixture should have a module in that band.
- The threshold counts lines; a minified file has few lines and many bytes (`specs/restore-integrity.md` item 3 proposes bytes).
- Does "grep the relevant sections" fit code, where the right unit is a function, not ~20–30 lines? Seen only if the arms show it.

## Discussion (from `drafts/token-hygiene.md`, 2026-11-28)
## What it proposes
- **Settings:** two new keys: `cliOutputProxy` (`auto|strict|off`) and `compactWorkLogs` (bool).
- **B:** `01_think.md` lists target files with line ranges (`file:Lstart-Lend`); a full read above `contextSlicingThreshold` must be justified, else it is a "violation" logged in `03`.
- **C1:** telegraphic `03_execute.log` (`step | cmd | exit`). Claimed: −50–60% of `03`, −3–6% of output tokens.
- **C2:** in VERIFY, output filtered by a CLI proxy (rtk, snip) must be re-read raw (`recall`/`bypass`) before a presence PASS, tagged `[raw]`/`[recall:<id>]`.
- **§4:** no external model router in the core, since the PM + subagents topology routes natively.

## Checked against `00-ai-rules.md` (3.6.0)
- **The quoted "current" clauses are not our text.** The diffs in B and C patch lines we do not have.
  - `03_execute.log` is already `command → result → next intended action`.
  - The Saturation Check and Symbiotic Validation read differently.
  - The default `contextSlicingThreshold` is 200, not 300.
- **§4 asks for something already there.** The PM session (§8.5) and `autoModelSwitching` (§4) exist since 3.6.0. Nothing to add.
- **C1 misreads `03`.** `03` is a handoff file too:
  - Quick Resume reads its last entry.
  - Pacing parks a unit on "the next intended action in its `03_execute.log`".
  - The format is already short, and the next-action field is the one thing compression must not drop.
  - The savings figures (75–85% of output = code; 3–6%) have no source.
  - It costs a new setting for a few percent, unmeasured. **Ruled out.**
- **C2 guards a mostly theoretical case.** "Evidence of absence never supports a PASS of presence" + "Read the output" already turn a line hidden by a filter into a missing line, so a FAIL, not a false PASS. A false PASS needs a filter that hides an error while exit is 0.
  - It also names tool commands (`recall`, `bypass`) in a protocol the proposal itself calls tool-agnostic.
  - The rtk/snip commands were not checked here (user-supplied premise).
  - **Parked**, unless someone runs BMA behind such a proxy. Then one generic clause would do: *output a tool filtered or truncated is not evidence — re-run it unfiltered*.
- **B has one real point.** *Context Slicing* applies to "any docs/work file", so **code files are outside it**: nothing in the rules says how to read a 2,000-line source file.
  - The proposed form is weak:
    - line ranges written in THINK go stale as soon as EXECUTE edits the file;
    - a "violation logged in `03`" is the agent reporting on itself, which is not verifiable;
    - it adds a THINK obligation to every task.

## What stands
- **Minimal alternative (candidate):** widen Context Slicing from "any docs/work file" to "any file": a two-word change, no new key, no new THINK field.
- **Measure before landing:** harness fixture with a > 200-line module, control vs patch, N=3. Score:
  - unbounded reads of files above the threshold, counted in the transcript (not self-reported);
  - cache-weighted cost via `tokens.py`;
  - task correctness unchanged.
- **Open question:** do current harnesses already cap or page large reads (Claude Code's Read stops at 2,000 lines)? If so, the gain sits in the 200–2,000-line band only.
