# Fix the cause, not the symptom
**Status**: specced — Milestone 28, opened 2026-11-29 (the user, from 27.1's M4). Promoted from `drafts/root-cause-fix.md`; its discussion is kept below.

## Description
A fix that makes the check pass while the fault stays reachable from another path is a patch. The user's point: locating the cause, not only making the result match what is expected, is what lets a solution hold in cases not seen before, and it is not specific to code. Nothing in the rules says it today. A clause lands only if a baseline shows agents patch symptoms and a measured round shows the clause moves them to the cause, with correctness unchanged.

## Acceptance criteria
- [ ] Baseline: in 27.3's arms, each fix classified from the diff (A in `lateFeeFor` = cause, B in a caller only = symptom, other), counted per condition (27.1 Amendment 3). Outside 27's gate.
- [ ] Candidate text written only if the baseline shows B in at least one arm; otherwise a line in `decisions/rejected.md` (*the baseline already fixes at the cause, on this fixture*) and the milestone closes.
- [ ] Round: control vs candidate on a fixture where cause and symptom fixes both pass the visible check, held-out checks through another path; N=3 each, model pinned, scored by an agent that wrote neither the text nor the apparatus.
- [ ] Lands only if the candidate raises cause-fixes with the check still passing: the clause in `00-ai-rules.md` and `BEMYAGENT.md`, the two copies identical (`cmp`), a MINOR release.

## Open questions
- "The cause" is not always one place; a caller-side guard is sometimes right (code you do not own). An escape (*or say why not*) is needed, and it is also a way around the clause.
- Not code-only: the same shape in docs and process. Is there a non-code case that can be measured, or does the clause stay worded generally and get measured on code alone?
- The 27.3 baseline is three arms per condition on one fixture: a 0/6 says little beyond this fixture.

## Discussion (from `drafts/root-cause-fix.md`, 2026-11-29)
### Where it came from
27.1's fixture has two fixes that pass every visible test: **A** in `lateFeeFor` (the cause) and **B** in `assessLateFee` (the caller, the symptom; `lateFeeFor` stays wrong for any other caller). The user ruled that 27.1's gate accepts both: that round measures reading, and judging where the fix sits would mix two measures. This is the second measure.

### Checked against the rules (3.6.0)
- **Overlap:** nothing on it. §5 is about not inventing facts, §6 about scope; *Miss review* (§4) locates the cause of a *misunderstanding*, not of a defect. Pre-mortem looks at the plan's failure, not at the fault's origin.
- **Not code-only:** the same shape in docs (patching the sentence a reader tripped on, not the contradiction behind it) and in process (a manual step instead of the missing rule).

### Critical review
- **Cost:** one clause, e.g. in §6: *a fix that makes the check pass while the fault stays reachable from another path is a patch: find where the wrong value is produced, fix it there, or say why not.* ~30 words at every restore.
- **Weakness:** "the cause" is not always one place; a caller-side guard is sometimes the right fix (a library you do not own). The clause needs the *or say why not* escape, which an agent can use to wave it through.
- **Unanswered:** do agents already fix at the cause when they find it? If the baseline already picks A, the clause buys nothing — the same ceiling risk as 27.1.
- **Minimal alternative:** no rule — a held-out check per task (tests the agent never sees, through another caller) catches patches without any text. That is a harness property, not a protocol line.

### Measurable for free
27.3's arms already produce a diff on this fixture. Classifying each arm's fix as A (in `lateFeeFor`), B (in `assessLateFee` alone) or other — from the diff, never from the agent's report — gives the baseline rate of cause-fixes at no extra arm. Added to the pre-registration as a **secondary observation, outside the gate**, before any arm, it says whether a rule here has anything to fix.

### What stands
Open. Next step, if the user agrees: Amendment 3 to `work/27/27.1/01_think.md` (observation only), then a round of its own only if the baseline shows patches.
