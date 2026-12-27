# AI Usage Log

## 27 Dec 2026 · Local report verification

Codex resumed after an interrupted Windows verification, restarted verification on loopback and added `scripts/check-local-report.mjs` and reviewer instructions. The checker reads local outputs and compares them with the test definitions. It leaves the scoring rules, dataset and historical reports intact.

## 26 Dec 2026 · Tracking and provider review

Codex inspected the server, persistence, browser request code and selected tests. It reproduced a demo quota race, an order stream opening after logout, an uncancelled weather response and an invented price reaching chat. It added regression cases, introduced a shared subscription lifecycle, corrected the prompt cuisine list and wired the existing discovery checker into chat. The new provider test uses scripted replies and real loopback MCP. No third-party repository code was added. Attribution, migration history, data and old evaluation artifacts are unchanged. The work makes no claim of independent origin or competition clearance.

## 26 Dec 2026 · Ordering and reviewer demonstration

Codex read the existing implementation before making changes. This work is a refactor of an existing project and cannot be described as an independently authored clean-room implementation. The owner reported that the origin and reuse permissions remain uncertain and authorized changes to the schema. Historical attribution, earlier migrations and recorded benchmark evidence remain in place.

The engineering review covered manual coverage, the shared vocabulary, policy module split, group validation fixes, new discovery indexes, deterministic integration setup and an isolated nine-tool exercise. No competing code was imported here. No hashes or commit records were fabricated. Verification results and the initial fixture failures are recorded in [VERIFICATION.md](VERIFICATION.md).

## 26 Dec 2026 · Codex review

Codex reviewed the starting archive against public source revisions. The [provenance record](PROVENANCE.md) documents shared code and the limits of the available history. Earlier session notes cannot establish original authorship.

Codex implemented a local chat price and ETA comparison, an offline report and catalogue checks, plus a Windows demo port override after a bind failure. No changes to scoring, mandatory tools, dataset, production dependencies or attribution. See [verification](VERIFICATION.md) for checks. Owner review and reuse clearance remain pending.

> **Owner / Maintainer:** Suyash  
> Honest record of AI-assisted work documented in this repository. All code and documentation remain subject to human review and verification before submission. See [PROVENANCE.md](PROVENANCE.md) for upstream repository notes.

## Summary of AI-Assisted Work

| Phase / Date | Assistant / Tool | Scope | Human Review & Verification |
|---|---|---|---|
| **Backend foundation (P1)** | AI coding assistant (earlier upstream history) | Express 5, Prisma 7, PostgreSQL migrations, Argon2id auth, eval token endpoint, city coordinates, isolated menu read | Verified with unit & disposable PostgreSQL integration tests; dataset kept ignored |
| **Commerce & Checkout (P2)** | AI coding assistant (earlier upstream history) | Discovery filters, single-restaurant cart, advisory locks, `xmin` snapshot confirmations, `> ₹2,000` 2-stage approval, timestamp lifecycle simulator | Verified against concurrent races, rollback, ABA price edit, and replay cases |
| **Remote MCP Server (P3)** | AI coding assistant (earlier upstream history) | Official `@modelcontextprotocol/sdk` Streamable HTTP `/mcp`, 8 mandatory tools + supplementary `edit_cart`, Host/Origin hardening | Verified with real MCP SDK client tests & standalone `scripts/check-mcp.mjs` |
| **Genie Agent & Chat SSE (P4)** | AI coding assistant (earlier upstream history) | Loopback 90s bearer MCP client, Gemini adapter (`gemini-3.5-flash-lite`), consent state machine, POST SSE, durable receipt recovery | Verified with scripted provider tests, live Gemini smoke, and receipt recovery tests |
| **Frontend & Genie Street UI (P5)** | AI coding assistant + image-generator (earlier upstream history) | React 19 / Vite 6 SPA under `web/`, Genie Street palette/layout, original mascot illustrations (`web/public/assets/PROVENANCE.md`) | Verified responsive viewports (`1440×900`, `768×900`, `390×844`, `320×700`), production bundle, and auth/chat/checkout flows |
| **Evaluations & Reliability (P6–P8)** | AI coding assistant (earlier upstream history) | Disposable-PG benchmark harness, metering observer, Gemini retry/pacing, course discovery fixes | Live eval evidence preserved under `evals/evidence/` |
| **Preferences, SSE, Voice, Hinglish, Groups, Context (P9–P14)** | AI coding assistant (earlier upstream history) | Preference memory, live order SSE, Web Speech voice (`en-IN`/`hi-IN`), Hindi/Hinglish/Devanagari parsing, multi-account group ordering, time + opt-in Open-Meteo context | Verified across 29 test files; `WEATHER_ENABLED=false` default |
| **Hardening & Genie v2 (P15–P23 + v2)** | AI coding assistant (earlier upstream history) | Single-origin serving, `Dockerfile`, compound allergy/budget fixes, policy-gated multi-step tool loop (`genie-v2-agent`) | Live eval `docs/gemini-report.md` (**32/40**, 0 violations) + `docs/case-27-retry.md` (**Pass**) |
| **Local Edition Additions** | AI coding assistant | Bounded keyless local planner (`server/genie/local.ts`), Windows embedded-PG demo launcher (`scripts/windows-demo.mjs`, `Start-Genie.cmd`), display-only integer bill split (`web/src/utils/split.ts`, `BasketDetails.tsx`), Explore page sorting, `scripts/check-mcp.mjs`, `evals/local.ts` | Verified in saved logs: **155/155** unit, **144/144** integration (2 live skips), **2/2** live Gemini smoke, **33/40** local eval (`$0`, 0 violations) |
| **26 Dec 2026 — Full Audit & Doc Rewrite** | Antigravity (Gemini Helium, High) | Audited all 33 `.md` files, checked links/static security, created `docs/PROVENANCE.md`, filled empty `AI_LOG.md` & `VERIFICATION.md`, rewrote project markdown docs cleanly | **Honest limitation:** No `node_modules/` installed and Node `v22.18.0` on host (project targets Node 24); no new tests or live Gemini runs executed during this doc-rewrite turn |

## Rules Followed for AI Usage

- No API keys, passwords, bearer tokens, or private dataset contents pasted into public docs or source code.
- No fake tests, fabricated eval scores, or silent fallback mock data.
- See [source and asset credits](PROVENANCE.md) for the origin of the downloaded workspace.
- Suyash must review and be able to explain every submitted module, security invariant, and eval result before any competition submission.

## Group request isolation and live demo

Codex changed web/src/api/group-client.ts and group-stream.ts with regression coverage in tests/group-frontend.test.ts. Removed shared pending list requests, bounded event records to 131072 UTF-16 code units and checked cancellation during dispatch. Used running screens at the owner's request because approved mockups were absent. Configured Gemini in ignored .env.local. Rotate the chat-exposed credential. See VERIFICATION.md for results and PROVENANCE.md for source disclosures. No authorship determination.

## Responsive navigation and checkout

Codex reviewed selected frontend and test files. Reworked drawer lifecycle, chat approval selection and expiry, rebuilt checkout and commerce unit cases and extended frontend timing coverage. Local Chrome automation reproduced the stuck desktop dialog before the fix. No attribution or migration changes. Full manual review remains open.

## Publication of the review copy

Suyash confirmed publication rights and accepted attribution. Codex assembled a separate allowlisted submission tree with no raw dataset or local environment file. The public history starts with 28 labeled topical imports in four pushes. These record packaging of an existing archive. A fresh Windows clone revealed newline conversion in migration files, leading to a separate Git attributes fix. No SQL was rewritten. Hosting and competition eligibility remain separate from GitHub publication.

## Hosted release

Codex checked the free plan, applied Prisma migrations and verified the catalogue on Neon. An initial Neon project disappeared from the account listing after seeding. A dedicated replacement was provisioned and verified. Render uses the replacement. The separate Render database was left unused. Public browser and MCP checks used synthetic accounts. The deployed runtime revision is dd8bf7d. See VERIFICATION.md.

## Reviewer walkthrough update

Codex revised the README, set the GitHub homepage, added an explicit hosted mode to the two-client MCP preview check and rebuilt the tool activity UI. Added three activity regression tests and enabled automatic unit test discovery. Reproduced a stale group restaurant selection in Chrome and fixed the group form. These changes do not establish independent authorship for shared files.

Codex added a read-only recovery path for malformed first-step search responses, strengthened Hindi catalogue verification, and cancelled pending order lookups on unmount or identity change. The public provider failure and subsequent tests are recorded in VERIFICATION.md.

Codex verified the hosted search and lookup fix and updated Explore to request the default page immediately after clearing filters. The local Chrome test checked the same query before and after the change.
Codex verified revision 173d74d through the public app, health endpoints and nine MCP tools. The following evidence commit changes documentation only.

Codex updated group workspace lifecycle and review state, exercised simultaneous invite revocation and joining, fixed the cross-city fixture, and strengthened event stream assertions. The public documentation distinguishes omitted archive reports from included evidence.

Codex corrected the hosted demo instructions and drafted the three-line description. No application code changed.

Codex added MCP boundary and recovery tests, checked replay of a synthetic Gemini signature and added an opt-in alternative search after empty provider results. The updated chat test verifies the two-portion budget, absence of further provider calls and unchanged cart. The model evaluation and independent MCP scenarios are separate measurements.

Codex enforced the approved external MCP spending cap inside the cart write transaction, updated discovery limits and tested rejection and reset behavior. React now builds separately for browser cache reuse. No billing settings or credentials changed.

Codex added a read-only usual-dish path using completed personal orders and current MCP results, deferred Gemini SDK loading and added bounded gateway retries to two GET paths. It also added the local metrics and Inspector instructions to the README. Live provider calls were excluded from testing.

Codex rewrote the README around the hosted Render demo, MCP Inspector, measured local evaluation and setup instructions. Source and asset credits remain in PROVENANCE.md. No runtime changes.

Codex consolidated public documentation. Detailed benchmarking and review worksheets remain local. Source attribution and the AI assistance record remain public. Eleven files were still pending a full manual read at the last inventory. No runtime code changed.

Codex carried discovery limits into Genie basket writes, extended read-only history questions and added browser and integration verification. The first full run exposed an obsolete over-budget expectation and two fixture signup rate limits. Updated the expectation to require explicit consent to raise the limit and used isolated account fixtures. The repeat database suite passed 174 checks, skipped two optional provider checks and failed none.
