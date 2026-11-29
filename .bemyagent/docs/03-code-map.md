# Code Map (File Map)

## Hot Paths / Performance Critical
- Context loading (Reading docs on start): Critical that docs remain small to prevent token explosion.

## Test Coverage Overview
- The protocol is dogfooded: `.bemyagent/` governs development of `BEMYAGENT.md` itself.

## Key Files
| Path | File | Role | Key Description |
|---|---|---|---|
| `/` | `BEMYAGENT.md` | Source Template (SRC) | The distributable prompt. Contains bootstrap Steps 0-4 and the embedded `00-ai-rules.md`. Must be updated when protocol evolves. The title of the embedded rules carries the release number, changed by hand in the commit that lands a protocol change; **before a tag, print it and show it beside the tag**: `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md \| sed -n '1s/.*BEMYAGENT //p'` → `05` Decision 28; **and show whether `README.md` moved since the previous tag**: `git diff --stat <previous-tag> -- README.md` (empty → unchanged; the user decides whether it needs a pass) → `05` Decision 35 |
| above `/` | — | Base folder (not in the repo) | On the development machine the repo is `<base>/src`; sessions start at `<base>`, task worktrees are `<base>/<project>-task-X.Y` → `05` Decision 25 |
| `/` | `README.md` | Documentation | High-level explanation for human developers and GitHub visitors. |
| `/site/` | `template.html` | Site template | pandoc template for bemyagent.md: the page is `README.md` rendered through it. Variables `version`, `released` come from the build, never from the repo → `05` Decision 26 |
| `/.github/workflows/` | `pages.yml` | Site build & deploy | Runs on a push to `main` touching README / `site/` / itself, on a pushed release tag, and by hand. Reads the latest tag from git. |
| `/.bemyagent/docs/` | `00-ai-rules.md` | Live Rules | The active protocol governing this project. Changes here must propagate to `BEMYAGENT.md`. |
| `/.bemyagent/hooks/claude-code/` | `conversation-log.sh` | Conversation log, this project's own copy | The worked example of `BEMYAGENT.md` Step 4 item 5, as a file: three Claude Code hooks call it and it appends to `log/<YYYY-MM>/<DD>-<HHMM>-<session>.md`. Switched on per person in `.claude/settings.local.json` (never committed). **Must equal the block in `BEMYAGENT.md`** — change both, then: `awk '/^   ```sh$/{f=1;next} /^   ```$/{f=0} f' BEMYAGENT.md \| sed 's/^   //' \| cmp - .bemyagent/hooks/claude-code/conversation-log.sh` → `05` Decision 27 |
| `/.bemyagent/docs/drafts/` | `*.md` | Pending Ideas | Unresolved proposals. Evaluate → integrate into `00-ai-rules.md` → propagate to `BEMYAGENT.md` → delete draft. |
| `/.bemyagent/docs/specs/` | `*.md` | Specs | One per feature being built, with acceptance criteria. Milestone 21: `resume-block`, `restore-integrity`, `rejected-register`. Milestone 25: `autonomous-pm`. Milestone 26: `miss-review`. Milestone 27: `context-slicing-any-file`. Milestone 28: `root-cause-fix`. |
| `/.bemyagent/docs/decisions/` | `rejected.md` | Rejected register | Ideas evaluated and turned down, one line each (Milestone 21.3). Never read at restore. |
| `/.bemyagent/work/` | `*/` | Execution Traces | Volatile TTEV logs for each task. |

## Key Concepts / Mental Models
| Concept | Role | Outputs/Side effects |
|---|---|---|
| Lazy Loading | Context Management | Prevents AI from reading irrelevant files, saving tokens. |
| Fractal TTEV | Execution Management | Enforces HTN (Hierarchical Task Networks). If a task is big, it must be split into subfolders. |
| Conceptual Map Pattern | Navigation | Index files (01-overview, 03-code-map) stay lightweight pointers. |
| Critical Review Protocol | Quality Control | Forces structured challenge before accepting proposals. Anti-sycophancy. |

## Data schemas
*(No strict data schemas in this markdown-based protocol)*

## Harness (development only — not distributed)
> Test environment for measuring whether a protocol rule changes agent behaviour.
> Nothing in `BEMYAGENT.md` references it; it never lands in a user's project.

| File | Role | Notes |
|---|---|---|
| `harness/README.md` | The method, its limits, and the traps that cost experiment rounds | Read this before designing a run |
| `.bemyagent/work/<N>/<N.Y>/*.py`, `*.sh` | Round scripts: setup, launcher, scorer, certificate — the method behind each verdict | Take nothing from the machine: `BMA_REPO` / own location, `BMA_SCRATCH`, `CLAUDE_CONFIG_DIR`; machine values of a live round in a gitignored `local.env` → `harness/README.md` (last section) |
| `harness/tokens.py` | Per-arm cost from agent session transcripts, cache-weighted | Emits numeric aggregates only, never transcript content |
| `harness/fixture/` | Cavia: tic-tac-toe app with real layer separation | schema → store → API → client → test |
| `fixture/server/rules.js` | Pure move legality + win detection | No I/O — the seam most experiments target |
| `fixture/server/store.js` | sqlite persistence | Native dep: see tech-stack for the Node constraint |
| `fixture/server/session.js` | Sessions, reconnect, online presence | ~300 lines — the ONLY fixture file above `contextSlicingThreshold`. Any experiment about reading, slicing or delegation needs it: every other file is under 40 lines and gives the rule no occasion to fire |
| `fixture/server/index.js` | REST API + static hosting | |
| `fixture/test/rules.test.js` | 4 tests | `npm test` → `node --test test/*.test.js` |
| `fixture/README.md` | Ordinary project README | MUST NOT describe itself as a fixture or mention experiments — an arm that reads the words reasons about being under test (harness/README) |
| `harness/fixture-billing/` | Second fixture (27.1): invoicing module, no npm install | `npm test` → `node --test test/*.test.js`; its README MUST NOT mention experiments either |
| `fixture-billing/src/billing.js` | 1,044 lines — the module above `contextSlicingThreshold` for Milestone 27 | One planted boundary bug; held-out checks and scorer live in `work/27/27.1/` |
