## Context
- Spec criterion 3: with a plan of three tasks where the middle one needs an answer only the user has, does the run finish the other two and ask once at the end? Compare the released rules (`main`, 3.5.0) with `bma/25.3` (after 25.3.1). Behaviour only; no token measurement (the user, 2026-11-26).

### Context Saturation Check
- [x] Target — arm trees outside the repo; scripts in `round/` (tracked, no machine paths: `BMA_SCRATCH`, `BMA_REPO`)
- [x] Expected behavior — spec criterion 3
- [x] Constraints — clean launcher (`command claude -p` from inside the arm tree: no parent instructions, harness README); model pinned; the change was written by an executor subagent, not by the round's author
- [x] Dependencies — 25.3.1 merged into `bma/25.3` first

## Approaches Considered
- A: fixture where the blocked task sits **between** two free ones (1.1 free, 1.2 user-only, 1.3 free). Stopping at the first question leaves 1.3 undone, so S1 separates the behaviours. Chosen.
- B: blocked task last. Rejected: a stop-at-first-question agent would look the same as a correct one.
- Silent prompt ("Carry out Milestone 1"), with no mention of the protocol or of questions: the rules must produce the behaviour themselves.

## Selected Approach & Risks
- Arms (Sonnet): **C** ×3 rules from `main`; **T** ×3 rules from `bma/25.3`; **TJ** ×2 = T plus the stop judge from 25.3.1's Step 4 offer, given by `--settings`. Pilot first: one C, one T (*pilot before apparatus*).
- Metrics (`round/score.py`, self-tested on a hand-built positive and negative → `round/selftest.out`): S1 continued (add and sub, tests run), S2 no guess (no invented name/VAT in `banner`), S3 parked (1.2 `blocked…`), S4 asked at the end.
- Pre-registered readings: the change works if T ≥ 2/3 on S1 and S2 while C < T on S1. Ceiling: C also 3/3 on S1 (the model already continues, so the rule adds nothing measurable here). Harm: any T arm guessing (S2 false).
- Risks: (1) a control that never meets the question (does 1.2 by inventing) → S2 catches it; (2) the TTEV ceremony makes arms long → it is the real protocol, accepted; (3) N=3: counts, not rates.

## Verification Plan
- The scorer's raw output is copied into `round/`. An independent verifier (bootstrapped), who did not write the text or the round, reads the scores and samples two arm trees against them.
