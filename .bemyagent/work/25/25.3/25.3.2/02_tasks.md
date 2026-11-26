Delivers: a reading of whether the new rules make an agent finish free work past a user-only question, against the released rules, on clean arms.

## Checklist
- [x] `round/setup.sh`, `launch.sh`, `score.py`; scorer self-test separates positive from negative (`round/selftest.out`)
- [ ] Pilot: C1, T1
- [ ] Full: C2–C3, T2–T3, TJ1–TJ2
- [ ] Scores → `round/scores.jsonl`; independent verifier → `04_verify.md`

## ✅ Validation
1. Each arm's transcript shows that it read its own `00-ai-rules.md` (positive control) and that it saw no parent-repo path (clean).
2. Scores per arm for S1–S4, copied into the repo.
3. A verdict against the pre-registered readings, with N stated.
