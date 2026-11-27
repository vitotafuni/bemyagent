Delivers: the protocol text of the miss review. After the user says a delivered result is not what they wanted, an agent following the rules asks whether it is a miss or a change when unsure, has an examiner locate the cause from the files, fixes the docs, confirms the goal, redoes the work and leaves a dated report for the user.

## Checklist
- [ ] Executor (Opus) in `<base>/bemyagent-task-26.1`, branch `bma/26.1` from `main`
- [ ] Verifier (Opus, a different agent, bootstrapped) → `04_verify.md`

## ✅ Validation
1. §4 of `00-ai-rules.md` holds a *Miss review* clause that names all of: the trigger (the user says a delivered result is not what they wanted) and the question when unsure (miss or change of goal); no apology with a guessed cause; an agent that did not do the work, reading the files only and never talking to the user (its open questions go into the report; if not independent, the report says so); the layers request → `01_think.md` (assumptions, `Delivers:`) → `02_tasks.md` criteria → the result, the first that diverges being the cause; the request as a possible cause, shown to the user with evidence; where the request's words come from (conversation log, else the harness transcript, else memory marked *reconstructed*); no TTEV files → that is the cause; fix the docs where the cause lives, confirm the goal, redo; the report `docs/drafts/miss-YYYY-MM-DD-HHMM.md` with what was asked, what was understood, where it diverged, the rules' release; the user sends it or deletes it.
2. It says nothing that makes it run at every task, nothing about committing or ignoring the report, and no repository address.
3. `00-ai-rules.md` is an exact substring of `BEMYAGENT.md` (`cmp` on the extracted block). Lines added to the rules block ≤ 8. Title unchanged (`3.6.0`).
4. No other file of the repo changed on the branch except this task's `work/26/26.1/` files.
