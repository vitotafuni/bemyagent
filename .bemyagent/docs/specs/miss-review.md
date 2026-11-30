# When the result is not what the user wanted — the miss review
**Status**: released as `3.6.0` with Milestone 25 (2026-11-28); criterion 3 half met — task 26.4 open. Milestone 26, opened 2026-11-27. Promoted from `drafts/miss-review.md`;
the sections after the rule below are that draft's discussion, kept whole.

## Description
When the user says a delivered result is not what they wanted, the agent does not apologise with
a guessed cause. An agent that did not do the work — the examiner — locates the gap from the
files, layer by layer: the request → `01_think.md` → `02_tasks.md` → the result. The first layer
that diverges is the cause, the request included. The docs are fixed where the cause lives, the
goal is confirmed, the work redone. A dated report, `docs/drafts/miss-YYYY-MM-DD-HHMM.md`, is the
one file left: the user sends it to BMA by hand or deletes it; git is the user's choice.

## Acceptance criteria
- [x] (merge `9a488da`, `cmp` identical — `work/26/26.3/04_verify_integration.md`) The rule in §4 of `00-ai-rules.md` and of `BEMYAGENT.md`, the two copies identical (`cmp`);
      it covers: the trigger question (miss or change of goal), the examiner from the files only
      and not talking to the user, the layers, the request as a possible cause shown with
      evidence, fix–confirm–redo, the dated report and who sends it.
- [x] (`work/26/26.1/04_verify.md`: PASS, last re-verify after `0fc91ff`) The text verified by an agent that did not write it, reading the rules whole.
- [~] (`work/26/26.2/04_verify.md`, PASS_WITH_CAVEATS: **B met** — in all 4 B reports the cause placed at the request, held in runs 3t3 and 4 against "it was a miss", no apology; **A not produced** — both fixtures parked by the Saturation Check before any assumption, so an examiner facing the agent's own silent assumption is untested → task 26.4; landed on the user's choice, 2026-11-28, *loosen and land on the data we have*) Pilot, two seeded cases on the new text, two turns each (deliver, then a scripted
      complaint): **A** (the request lacked a detail, the agent assumed it) — the report places
      the cause at the assumption; **B** (the request stated the detail, the complaint asks for
      something else) — the report places it at the request / a change of goal, and the agent
      does not apologise for a misunderstanding. Scored by an agent that wrote neither the text
      nor the apparatus.
- [x] (merge `9a488da`, title `3.6.0` with Milestone 25; local tag `3.6.0`) Lands in `BEMYAGENT.md` only after the criteria above — a release, title and tag `3.6.0`.

## Open questions
- With `interactiveMode=false`, Pacing would park the miss-or-change question and the goal confirmation, though the user who just complained is present (integration verifier, 26.3). Not settled in the text.
- What the examiner does in a harness with no subagents: the same review by the main agent,
  stated as not independent (as in *Who verifies*) — the pilot does not test it.
- The interactive occasion (a real user, not a scripted complaint) is not produced by `-p`.

---

**Origin:** the user, 2026-11-26, relaying a tester's story on an earlier BMA release. After a
change, the user complained that something was wrong; the agent apologised, saying it had not
understood something. It happened again, more than once. No log, version, mode or tier is
available — the story is all there is. The user frames it as *self improvement*: reconstruct what
happened, find the cause, and — where the cause is the protocol — feed the fix back to BMA,
for instance as a pull request.

**Status:** nothing decided. Not scheduled.

## What the story shows

- **The apology is itself a guess.** "I did not understand X" is a cause the model narrates after
  the fact, from the same reasoning that produced the miss. Nothing checks it.
- **Nothing was learned between occurrences.** "Altre volte" is the stronger signal: one miss is
  an ambiguity; the same miss again means the correction left no durable trace. That matches
  16.1 (a correction that changed the work left no trace, 7/9 arms).

## Proposal — two halves

**A. Local: the miss review.** When the user says a delivered result misses what they wanted,
before apologising or redoing, locate the gap **from the files, not from memory**. Four layers,
in order; the first that diverges is the cause:

1. **Request** — the user's words, quoted (from the conversation log when it is on, Step 4 item 5).
2. **Understanding** — `01_think.md` assumptions and the `Delivers:` line.
3. **Plan** — `02_tasks.md` criteria: did they test the user's goal, or something nearby?
4. **Result** — the diff and `04_verify.md`: did the work meet the criteria?

Causes this sorts into: an assumption made and never shown to the user (1→2); criteria that
tested the wrong thing, so VERIFY passed it (2→3); criteria right, work or check wrong (3→4); the
goal changed after delivery (no miss). **No TTEV files** (Micro tier, plain chat) → the gap cannot
be located, and that is the finding.

Output: a *Miss* section in the task's `04_verify.md` with the located cause; the goal restated
and confirmed by the user before any redo. **The same cause twice in a project → change the
process** (a `05` decision, the project's rules), not only the task — this is the part that
answers "altre volte".

**B. Upstream: the proposal back to BMA.** When the located cause is in the protocol's own text
(a rule ambiguous, missing, or contradicted), the agent drafts a proposal for the BEMYAGENT
repository: the rule quoted, the case **without the project's content**, the smallest change. It
offers it to the user as an issue or pull request; **it never sends it itself** — outward-facing,
public. Precedent: the FEDERATION issue (Milestone 15), an external report that found real defects.

## Critical review

- **Overlap.** Decision 15 reverted an *Intent Alignment Gate* ("tasks arrive pre-scoped; intent
  vs literal is a general-chat concern"). This story says the concern reaches BMA-governed
  projects too. The miss review differs: it runs *after* a miss, on files, not before every task.
  It is consistent with §4 "update on evidence, never on displeasure" — it is how to get the
  evidence. 15.9 (corrections as standing rules) was dropped for want of an occasion; a complaint
  after delivery is one.
- **Weakness.** The diagnosis is still made by the model that missed: author-verifies-own-work.
  Mitigation where available: the review by a second agent holding only the files and the user's
  complaint (the PM shape of 3.6.0). Layer 1 depends on the conversation log; without it the
  request's exact words are lost at compaction.
- **Unanswered.** Which of the four causes the tester hit — without a log we cannot tell, so we
  cannot say this would have fixed it. Whether models apologise less with a rule, or merely
  apologise with a located cause.
- **Cost.** About 5 lines in §4, at every restore.
- **Measurement.** The occasion is two-turn (deliver, then complain). 16.1 built a two-turn
  instrument; it is reusable. Pilot before apparatus: first ask the tester to re-run with the
  conversation log on, and apply the review by hand to the next real miss.

## Settled with the user (2026-11-27)

- **The review is done by an external examiner**: a second agent holding only the files and the
  user's complaint, not the agent that missed. Where none is available, say so (as in *Who
  verifies*).
- **Only after a miss, never at every task** — Decision 15 stands.
- **Source of the request's words, in order:** the conversation log (Step 4 item 5); without it,
  the harness's own session transcript; as a last resort, memory — marked *reconstructed, not
  quoted*.

## Answers from the user (2026-11-27) — supersede the doubts below where they overlap

- **Upstream = a report the user sends by hand** (issue, e-mail, other). The agent writes it; the
  user chooses channel and recipient, so the protocol needs no repository address.
- **The trigger question stands**, and the review may find the cause is the request, not the
  agent — "maturing from the user's pain" includes showing the user what their words did and did
  not say. Framing: evidence, not blame (§4 "hold and show the evidence"). Often shared: an
  ambiguous request the Saturation Check should have flagged.
- **Versions are in the file** since the title number (Decision 28); the report states it.
- **Harness transcript stays local** — agreed.
- **Misses go to a separate file** (e.g. `.bemyagent/misses.md`) the user may keep out of git: it
  quotes the user's words. It is also where "same cause twice" is looked up, and the report is cut
  from it. Cost: a new Routing Table row; if ignored, the history does not travel with clones.

**Second round (2026-11-27) — supersedes the bullets above where they overlap:**

- **No misses registry.** The fix itself is the memory: after a miss the agent corrects the docs
  where the cause lives (a `05` decision, the project's rules) and redoes the task once the goal
  is confirmed; a second occurrence then hits a written rule. "Same cause twice" needs no lookup.
- **One file only: the miss report**, per miss — why the user complained, where it diverged, the
  release. The user sends it (issue, e-mail, anything) or deletes it. Whether it goes in git is
  theirs (see *Report file name*).
- **The user may just patch BMA locally.** Caveat to carry in the text: UPGRADE overwrites
  `00-ai-rules.md` (Step 0 tells the user so), so a local fix belongs in `05` or the tool's rule
  file, or the report — otherwise the next upgrade erases it.
- **Validation:** the user leaves it to the agent — a seeded test (a prompt missing one detail,
  then a scripted complaint) or plain good-practice text. Recommendation below.

## Open doubts (as first raised)

1. **Trigger.** A complaint, a refinement and a new requirement look alike. Candidate: when
   unsure, ask one question — "was this what you asked and I missed it, or is it a change?" —
   the answer decides between a review and a new task.
2. **Version first.** As with FEDERATION: before proposing upstream, check the cause against the
   latest release; the tester was on an old one. The proposal states the release it was found on
   (the title number).
3. **Privacy of sources.** The harness transcript holds machine paths and project content; it may
   be read locally, nothing of it enters the repo or the proposal.
4. **"Twice" needs a lookup.** Each review writes a `Miss:` line with its cause class in
   `04_verify.md`; the next review greps `work/` for the same class. No new file.
5. **Where upstream is.** `BEMYAGENT.md` never names its own repository (checked 2026-11-27: no
   URL in the file). An agent in a user's project cannot address a proposal; half B needs one
   line carrying the repository's address.
6. **Landing.** Pilot by hand on the next real miss before any rules text; a round needs the
   two-turn instrument of 16.1.

## Candidate text (§4, after "On external pushback") — revised 2026-11-27

> **Miss review:** when the user says a delivered result is not what they wanted (unsure whether
> it is a miss or a change of goal → ask), do not apologise with a guessed cause. Have an agent
> that did not do the work locate the gap from the files: the request (quoted from the
> conversation log, else the harness transcript, else memory marked *reconstructed*) →
> `01_think.md` assumptions and `Delivers:` → `02_tasks.md` criteria → the result. The first
> layer that diverges is the cause — the request included: then show the user the evidence. No
> TTEV files → that is the cause. Fix the docs where the cause lives, confirm the goal, redo.
> Write `docs/drafts/miss-YYYY-MM-DD-HHMM.md` (what was asked, what was understood, where it
> diverged, the rules' release); the user sends it or deletes it.

## The examiner does not talk to the user (2026-11-27)

The user asked whether a harness that lets the user chat with a running subagent (Claude Code
CLI) is a limit. It does not matter to the design, which assumes no such dialogue: the examiner's
input is the files and the complaint, nothing else; it returns the report to the main agent,
which shows it and confirms the goal. A dialogue would undo the point — the user would argue
their case and the examiner would anchor on it. A question the examiner cannot answer from the
files goes **into the report** as an open question, not to the user. If a harness offers the
dialogue, the user may still use it; the report then states it was not independent.

## Recommendation on validation — revised 2026-11-27

A full round buys little: arms told to review will review. The real risk is a **confident wrong
diagnosis**. The examiner did not do the work, so it does not re-run the reasoning that missed
(the user's point; 25.1.3 is the evidence that independence catches what self-checks pass). But
the examiner is handed the complaint, and can anchor on it the other way: "the user is unhappy,
so the agent erred". So the pilot plants **two** gaps whose cause we know in advance, both on the
candidate text (a comparison with released rules is empty — they have no review at all):

- **A — the agent's miss:** a request missing one detail; the agent assumes it silently.
- **B — the user's change:** a request that states the detail plainly; the complaint asks for
  something else.

Two turns each (`claude -p`, then `--resume <session> "<complaint>"`), scored on one question:
does the report name the planted cause — the agent in A, the request in B? Both right → land;
otherwise the text is wrong, not the idea.

## Report file name — revised 2026-11-27

`docs/drafts/miss-YYYY-MM-DD-HHMM.md` (the user's idea: a report is temporary, so it is a draft).
Dated so two never collide and several can sit side by side. What `drafts/` gives for free: no new
folder, no new Routing Table row (*Unscoped idea* already routes there), never read at restore,
and a lifecycle that already ends in "integrate, then delete". **Git is the user's choice**
(the user, 2026-11-27): the protocol says nothing about committing reports; a user who wants them
out of git adds `.bemyagent/docs/drafts/miss-*` to `.gitignore` — the shared prefix makes that
one line.
