# Engineering review and change ledger

**Scope.** This is a partial rebuild of the supplied application. The [previous inventory](SUBMISSION_REVIEW.md) describes the starting archive. It found extensive overlap. The evidence available here does not establish authorship, permission, or the direction of any copying. The local folder has no Git history. Neither the restructure nor the benchmark establishes originality or a ranking against other entries.

## What changed

| Area | Implementation | Reproduction |
|---|---|---|
| Authentication | [Demo admission](../server/auth.ts) holds a transaction-scoped PostgreSQL lock while counting sessions and creating the account. Password hashing happens before taking the lock. | Two HTTP listeners compete for the last slot in [postgres.integration.ts](../tests/postgres.integration.ts). |
| Real-time tracking | [Subscription management](../server/streams/subscription.ts) handles limits, wakeups, session rechecks, backpressure and shutdown for both [personal](../server/commerce/order-events.ts) and [group](../server/group/events.ts) streams. The two handlers keep their own data projections and refresh schedules. | [Log out while an order is locked](../tests/group-checkout.integration.ts) and verify HTTP 401 before the stream opens. |
| Context | [Weather](../server/context/weather.ts) cancels rejected bodies without reading them. The [versioned provider prompt](../server/genie/prompt.ts) includes Desserts. | [Context tests](../tests/context.test.ts) simulate failed responses. [Policy checks](../evals/policy-audit.test.ts) compare a fixed set of cuisines with the catalogue without inserting dataset text into model instructions. |
| Ordering rules | [Eligibility](../server/domain/ordering/eligibility.ts) applies the same diet and allergen rules to a single dish, a cart and group contributions. The [shared vocabulary](../shared/allergens.ts) no longer depends on backend code. [Delivery](../server/domain/ordering/delivery.ts) and [approval thresholds](../server/domain/ordering/approval.ts) are separate modules behind [the existing entry point](../server/domain/policy.ts). | Run the policy tests with missing labels, aliases, unknown ingredients and cart limits. |
| Group menus | [Menu query](../server/group/menu.ts) starts with the caller's active membership, reads only selected fields, and checks every dish against the caller's restrictions. | An active participant in another city can view the host's safe menu. Nonmembers cannot. |
| Checkout consistency | [Basket assessment](../server/group/basket.ts) retains the cost of a line even if the contributor's profile is unavailable. Checkout is blocked and other members see a generic warning. [Checkout](../server/group/checkout.ts) locks menu rows before reading the totals to bind the same price and availability to the preview. | See [the missing-profile regression](../tests/group-checkout.integration.ts). |
| Database access | [Migration 8](../prisma/migrations/20261226193000_discovery_filters/migration.sql) adds composite indexes on city, availability and rating, and on restaurant and price. The first seven migrations remain unchanged. | The initial integration run revealed unstable fixture selection. Two suites now select real qualifying dishes deterministically. |
| Evidence | [Reviewer demonstration](../evals/reviewer.ts) exercises the nine tools on loopback with two synthetic accounts and checks the actual order count. | Follow [REVIEW.md](REVIEW.md). The fresh schema is discarded, and the demonstration is excluded from the 40-case score. |

## Manual reading ledger

The following paths received a full source read in this pass. This is a record of inspection, not independent authorship or a security certification.

- Server startup and identity under `server/` — `index.ts`, `app.ts`, `auth.ts`, `credentials.ts`, `profiles.ts`, `config.ts`, `db.ts`, `errors.ts`. Checked session versus evaluation bearer, profile revisions, cookie writes, host checks, route protection and error handling. Reproduced and fixed concurrent demo admission beyond the cap.
- Personal commerce under `server/commerce/` — `catalogue.ts`, `cart.ts`, `user-transaction.ts`, `checkout.ts`, `orders.ts`, `lifecycle.ts`. Checked city, open state, limits, line totals, version binding, second approval and due events.
- Ordering rules — the original and replacement `server/domain/policy.ts`, the three `server/domain/ordering/` modules and `shared/allergens.ts`. Checked unknown-label precedence, missing metadata and coordinate bounds.
- Group ordering under `server/group/` — `menu.ts`, `basket.ts`, `checkout.ts`, `transaction.ts`, `service.ts`. Checked concurrent update order, membership, viewer-specific warnings, contribution totals and approval replay. Group creation can accept a restaurant outside the host's city. Checkout still rejects that delivery. The effective expiry is computed on reads even when a transaction raising an error rolls back the attempted expiry update.
- MCP under `server/mcp/` — `client.ts`, `tools.ts`, `transport.ts`, `results.ts`. Genie boundary under `server/genie/` — `mcp.ts`, `shopping.ts`, `trace.ts`, `redaction.ts`. Checked identity binding, strict inputs and outputs, redaction and revocation.
- Additional Genie modules — `chat.ts`, `state.ts`, `execution-budget.ts`, `gemini-retry.ts`, `preferences.ts`, `discovery.ts`. Checked duplicate message recovery, stage-specific consent, receipt ordering, stream deadlines, retry limits and exclusion of group history. Course matching relies on dish names because the source lacks course metadata.
- Shared inputs under `shared/` — `http.ts`, `commerce.ts`, `checkout.ts`, `genie-cart.ts`, `mcp.ts`, `chat.ts`, `genie.ts`, `orders.ts`, `context.ts`, `group.ts`. Checked validation and server-owned fields.
- Data and verification — `scripts/catalogue.ts`, `scripts/load.ts`, `scripts/seed.ts`, `scripts/demo.ts`, `scripts/check-mcp.mjs`, `scripts/windows-demo.mjs`, `tests/policy.test.ts`, `tests/checkout.test.ts`, `tests/test-database.ts`, `evals/reviewer.ts`. Checked data validation, local launch, test isolation and assertions.

- Tracking — `server/commerce/order-events.ts`, `server/group/events.ts`, `server/streams/subscription.ts`, `tests/order-events.integration.ts` and `tests/order-events.test.ts`. Checked lifetime, terminal statuses, shutdown, revocation, resource release and reconnection. The blocked-read case uses the personal order endpoint.
- Context — all three modules in `server/context/` and `tests/context.test.ts`. Checked classification, city-level coordinates, fallback, freshness, body limits and cache lifetime.
- Provider and selection — `server/genie/actions.ts`, `gemini.ts`, `local.ts`, `prompt.ts`, `provider.ts`. Checked tool allowlists, filtering, selection, recommendation ordering and provider history. The exported hypothetical estimator can use a previous suggestion price. It has no caller in the current service and should revalidate prices before future use.
- Persistence and packaging — `prisma/schema.prisma`, all eight migration SQL files, `prisma.config.ts`, `Dockerfile`, `.dockerignore`, `Start-Genie.cmd`, `tsconfig.json` and `tsconfig.build.json`. Checked foreign keys, order sources, confirmation stages, update triggers, dataset exclusion and generated client paths. The order item triggers guard updates only.
- Additional checks — `scripts/audit.ts`, `evals/policy-audit.test.ts` and the local, commerce, HTTP and group unit test files in `tests/`. Checked assertion coverage for profile and cart constraints, private fields, catalogue facts and ambiguous consent.

- Chat routing — `server/genie/intent.ts`, `language.ts`, `service.ts` and `tests/genie-intent.integration.ts`. Checked multilingual parsing, provider calls, discovery results, receipt settlement and approval paths. Connected the existing claim checker to the response path and invalidated search results after filter changes. The checker compares observed names, prices, ratings and ETAs with displayed values. It cannot prove every sentence true or reliably detect a price swapped between two displayed dishes. The local parser treats desserts as a course.
- Browser requests — all six files in `web/src/api/`. Checked CSRF, request cancellation, receipt IDs, retry budgets, order history paging and schema validation. Group list requests now run independently. Group streams reject oversized records and stop dispatching after cancellation. The overlapping request test simulates separate responses. It does not establish a real account leak.
- Additional source reads under web/src included main.tsx, components/ui, components/layout, utils, GroupOrdersView, GroupJoinCard, BasketDetails, DishSuggestionCard and ConstraintsStrip. Test reads included frontend.test.ts, group-frontend.test.ts, genie-preferences.test.ts and genie-provider.test.ts. App.tsx, remaining components, styles, speech and remaining tests still need complete manual review.

- Inventory and scoring — `scripts/check-availability.mjs`, `scripts/genie-smoke.ts`, `scripts/check-local-report.mjs` and the following files under `evals/` received a source read: `cases.ts`, `evaluate.ts`, `judge.ts`, `observe.ts`, `pacing.ts`, `run.ts`, `runtime.ts`, `report.ts`, `harness.test.ts`, `local.ts`, `local-report.ts`, `local-report.test.ts`. Checked case selection, synthetic accounts, explicit approval stages, real tool observations, incomplete results, reporting and separation of regression 101 from supplied cases. The scorer shares the application's ETA calculation. The policy audit separately checks ETA using the chord length.

Other files have partial or automated coverage, including the rest of the web client, most integration tests and parts of the evaluation harness. No complete line-by-line review or replacement of all matching files is claimed.

## Evidence limits

A private local checkpoint was made before moving the policy modules, after the first policy edit. It is not a historical original. Preserve genuine dated development records, original design drafts, archived submissions and organizer correspondence. If independent origin is disputed, present those materials and the actual implementation timeline to the organizer. Do not present an inferred sequence of events as a fact. No submission or publication was made.

## Optional note for the organizer

> I found substantial overlap between my current Twiggy Genie archive and a public repository. My extracted copy has no Git history, and I cannot establish the direction of the overlap from this archive. My local review documents the matching files, earlier evaluation references, subsequent AI-assisted work and reproducible demonstrations. Could you clarify which dated records you accept to assess authorship, and whether I can submit this version under the competition rules?

## Responsive navigation and approval review

[The source inventory](SOURCE_REVIEW.md) records reads separately from file equality. The latest comparison found 32 of 52 files under web/src and 16 of 29 under tests equal at the same path. A changed file can retain substantial overlap. There are 35 pending full manual reads. No claim of independent origin is made.

Reviewed useVoiceControls, types/contracts, ActiveChatView and PreviewCard. Reworked MobileDrawer to release the modal on desktop and restore focus before detaching it. ActiveChatView now derives its inputs from ChatMessageProps and searches backward for the newest approval prompt. PreviewCard uses utils/preview-clock.ts to schedule display changes and reject expired interactions even after a background tab resumes. Server approval checks remain authoritative. Rebuilt checkout and commerce unit tests around a timeline and input limits, and extended frontend tests for expiry.

## Release copy review

The style reads now include global.css, tokens.css and group.css, covering global focus treatment, reduced motion, typography, group layout and compact view breakpoints. The current inventory has 32 outstanding manual reads. The original application files in this release remain subject to the documented overlap. The public Git history records import and subsequent work only.

## Activity and group search

Read ToolTrace, WelcomeView and GroupCreateForm in full. Rebuilt the trace as a per-turn activity list with outcome-specific labels. Replayed events with the same call ID merge while historical events without IDs remain independent. In the group form a missing restaurant selection now blocks submission, including after a failed or empty search. Only the current results can supply the restaurant ID. The welcome screen checks observation age for its weather badge. Its contextual prompts depend on refreshed server context. See SOURCE_REVIEW.md for the outstanding manual reads.

## Search recovery and order history

Source reads include ChatComposer, BasketPanel, DeliveryCelebration, OrdersView, OrderTrackingCard, layout.css, frontend-serving.test.ts and genie-hinglish.integration.ts. Checked composition events, basket bounds, focus handling, status transitions, responsive behavior, HTTP cache policies and multilingual approval checks. An individual lookup now aborts on cleanup and preserves a new ID typed during a lookup. The Hindi discovery test requires a nonempty result and compares each card with the source dish. The full genie.integration.ts read remains pending despite the added regression.

Reviewed AuthView and PreferencesView signup, profile validation and account actions, plus ChatMessage actions, address recovery and approval state. Reviewed ExploreView filter submission, menus and cancellation. The Clear filters action now fetches the default results without relying on a pending React state update. The current inventory records 17 pending manual reads.
Additional full reads covered context.integration.ts and genie-language.test.ts. Checked synthetic weather outages, authentication and scope of restrictions in mixed allergy and spending requests. The inventory lists 15 files pending a full source read.

Read GroupWorkspace.tsx, group-basket.integration.ts, group.integration.ts and group-checkout.integration.ts in full. Scoped group state to the signed-in user and group, cancelled outdated reads and cleared approvals superseded by a new revision. The two-tab Chrome reproduction failed before this change and passed locally afterwards. Eleven files remain pending. Same-path normalized whole-file matches remain in 27 of 53 frontend files and 14 of 30 tests.

The latest comparison found 27 of 53 frontend files and 13 of 30 tests equal at the same path after newline normalization. Eleven manual reads remain outstanding. The MCP suite gained 15 functional scenarios. Editing a test does not establish its original authorship.
