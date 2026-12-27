# Submission review · 26 December 2026

> Archive files referenced by name are omitted from this public checkout. See the [review inventory](SOURCE_REVIEW.md) for current source comparisons.

**Hold the solo-originality claim until the source history and permitted reuse are resolved.** This review records observable similarities. It cannot determine authorship, copying direction, permission, or a competition ruling. It leaves attribution unchanged pending the owner's confirmation.

## What a reviewer can verify

1. The saved Gemini run (archive file `gemini-report.md`) and retry (archive file `case-27-retry.md`) name the exact public revision `3e12cab8a4e73fae795acdda20c3de062c993f4d`. The [existing origin statement](PROVENANCE.md) names another repository. That URL could not be verified anonymously. The local archive has no Git history. A shared starter, prior collaboration, a fork or a repository rename could affect interpretation.
2. Before these changes **145 of 173 source files matched** that snapshot at identical paths after CRLF normalization. They account for **29,540 of 37,928 lines** in the selected files. These are counts of whole files, not a plagiarism percentage. Even changed files share substantial blocks. See the inventory below.
3. All ten files in the local evals/evidence directory matched Git blobs at those paths, as did the avatar and waving mascot JPEGs. Distinguish historical evidence from fresh runs. Retain source and asset credits. No repository-wide LICENSE or COPYING file was found in that snapshot. Confirm explicit reuse terms and competition eligibility before redistribution.
4. The earlier eight-project audit omitted the closest match. Its comparative claims and student scores were not validated by running those projects. The sample has 40 tasks but only 13 distinct phrasings. Keep the full denominator and label retries separately. A public URL for this edition remains unverified.

| Scope before changes | Equal / reviewed files |
|---|---:|
| Server | 44 / 47 |
| Shared | 10 / 10 |
| Prisma | 8 / 8 |
| Web including entry and config | 38 / 53 |
| Tests | 26 / 29 |
| Evals | 10 / 13 |
| Scripts | 6 / 9 |
| Root code and launcher | 3 / 4 |

## Nine snapshots and feature decisions

The source links below identify the revisions inspected. Counts are exact local file matches anywhere in each selected source set. No other snapshot matched an eight-line window under the method below. Shorter or translated overlap can go undetected.

| Repository | Compared files | Matches | Relevant feature or finding |
|---|---:|---:|---|
| [Vishal-Mandal](https://github.com/Vishal-Mandal/TwiggyGenie/tree/dca4c68d1d1c5d14b36960ed6a910fb611d96da2) | 45 | 0 | Tool call cards and a carousel. This app already has a trace and suggestion cards. |
| [Makarand-Kulkarni1](https://github.com/Makarand-Kulkarni1/twiggy-genie/tree/f534da55fec042032df95930eda782fde20d5bdf) | 66 | 0 | Theme switching. Optional polish. |
| [Pavithran030](https://github.com/Pavithran030/Twiggy-Genie/tree/77a3ba87dcdf823ecadeee3ac45ad4e2783938fb) | 62 | 0 | Evidence dashboard and security probes inspired the local review workflow. |
| [mohankrishnat-1830](https://github.com/mohankrishnat-1830/twiggy-genie/tree/ced2fd5ab53f3030541eb02ca68bb1be3b0130ab) | 37 | 0 | Ranking tests and repeat ordering. Local chat now quantifies the trade-off between displayed options. |
| [karthikeyan5002](https://github.com/karthikeyan5002/twiggy-genie/tree/cdbc1b739fadfccd73b6895bdbf9fdb56b893f8c) | 55 | 0 | Separate checker and red-team tests motivated independent expected values for catalogue policy tests. |
| [Chittalasailu](https://github.com/Chittalasailu/twiggy-genie/tree/368641c8abe39821fb5125ef7b2fbf4b2b847929) | 41 | 0 | Repeat last order. Reordering requires fresh availability, price and restriction checks. |
| [Aayushh-Anand](https://github.com/Aayushh-Anand/twiggy-genie/tree/7d79273f478297f6ef7bfbbebe3036f76e7ea801) | 120 | 0 | Multiple report formats inspired paired local HTML and JSON. |
| another public implementation at revision `3e12cab8a4e73fae795acdda20c3de062c993f4d` | 162 | 145 | Extensive baseline overlap including checkout, UI and tests. |
| [Sakethram14](https://github.com/Sakethram14/twiggy-genie/tree/29030a9b7848722d480ede330d006357abd97dd5) | 97 | 0 | Exclusion explanations and reorder. Avoid exposing suppressed dishes through Genie. |

## What to demonstrate and what to resolve

- Preserve the original archive, obtain the original history and any starter terms, and document authorship or permission by component. Verify the rules with the organizer. If reuse is ineligible, replace affected work independently before submission. Renaming identifiers or manufacturing commits does not establish independent creation.
- Walk through the local planner's displayed price and ETA deltas, then run the offline policy tests and open the local report. The report is generated from the same scored rows as JSON. It includes no customer prompts or raw tool arguments. Review it locally before sharing. No live model or public deployment was used for this run.
- Inspect cases 4 and 39. The scorer asks for a vegetarian dosa in Delhi on the follow-up. Even before filters the city has zero dosa entries. Cases 5, 15, 20, 29 and 34 also lack the requested items under the inventory check. Preserve all seven misses. Add feasible follow-ups as separate regressions if measuring recovery.
- Focused implementation review covered local discovery, ranking, server policy, eval execution and reporting, schema isolation and the launcher. Two raw schema statements in evals/runtime.ts use a generated UUID-derived identifier and a disposable loopback target. The browser stores pending recovery state and delivery acknowledgements. Check shared-device recovery before a public demo. Live provider grounding, history scanning and public hosting remain unverified.

## Inventory method and scope

The comparison was automated across every selected line, with selective manual review. It is not a manual semantic audit of every line. The inventory captures the starting workspace, so later edits and additions are intentionally absent. External repositories were shallow Git snapshots outside the project. No external application code was run or imported.

For each pinned revision use git ls-tree -r --name-only HEAD, then read selected blobs with git archive or git show. Local roots were server, shared, web, prisma, tests, evals, scripts and top-level code. Source suffixes were ts, tsx, js, jsx, mjs, py, css, sql, prisma, cmd and html plus the root Dockerfile. Exclude dependencies, build outputs, generated clients, minified/vendor code, data, reports and lockfiles. Compare bytes after CRLF to LF conversion. Separately discard lines with fewer than eight trimmed bytes, strip ASCII whitespace, then intersect sets of sliding eight-line sequences per local file against the repository-wide union. Windows overlap and are not unique line counts. For the additional historical evidence and asset checks compare unmodified Git blob IDs.

| Starting file | Lines | Same path in the compared project | Matching windows |
|---|---:|---|---:|
| Dockerfile | 32 | equal | 22 |
| Start-Genie.cmd | 6 | absent | 0 |
| evals/cases.ts | 92 | equal | 68 |
| evals/evaluate.ts | 242 | equal | 199 |
| evals/harness.test.ts | 200 | equal | 159 |
| evals/hinglish-h03-regression.ts | 119 | equal | 89 |
| evals/hinglish-live.ts | 242 | equal | 192 |
| evals/judge.ts | 118 | equal | 91 |
| evals/local.ts | 28 | absent | 0 |
| evals/observe.ts | 72 | equal | 48 |
| evals/pacing.ts | 25 | equal | 12 |
| evals/real-world.ts | 387 | equal | 300 |
| evals/report.ts | 95 | equal | 75 |
| evals/run.ts | 160 | different | 94 |
| evals/runtime.ts | 159 | different | 111 |
| neon.ts | 20 | equal | 8 |
| prisma.config.ts | 10 | equal | 0 |
| prisma/migrations/20261221123000_backend_foundation/migration.sql | 154 | equal | 104 |
| prisma/migrations/20261222100000_commerce_cart/migration.sql | 41 | equal | 23 |
| prisma/migrations/20261222110000_checkout_orders/migration.sql | 154 | equal | 102 |
| prisma/migrations/20261222120000_genie_foundation/migration.sql | 49 | equal | 31 |
| prisma/migrations/20261222130000_group_ordering_foundation/migration.sql | 104 | equal | 70 |
| prisma/migrations/20261222140000_group_ordering_basket/migration.sql | 31 | equal | 16 |
| prisma/migrations/20261222150000_group_ordering_checkout/migration.sql | 109 | equal | 74 |
| prisma/schema.prisma | 428 | equal | 319 |
| scripts/audit.ts | 34 | equal | 22 |
| scripts/catalogue.ts | 84 | equal | 56 |
| scripts/check-availability.mjs | 20 | absent | 0 |
| scripts/check-mcp.mjs | 45 | absent | 0 |
| scripts/demo.ts | 14 | equal | 6 |
| scripts/genie-smoke.ts | 12 | equal | 2 |
| scripts/load.ts | 10 | equal | 1 |
| scripts/seed.ts | 40 | equal | 21 |
| scripts/windows-demo.mjs | 74 | absent | 0 |
| server/app.ts | 370 | equal | 275 |
| server/auth.ts | 189 | equal | 136 |
| server/commerce/cart.ts | 209 | equal | 147 |
| server/commerce/catalogue.ts | 126 | equal | 90 |
| server/commerce/checkout.ts | 177 | equal | 125 |
| server/commerce/lifecycle.ts | 45 | equal | 27 |
| server/commerce/order-events.ts | 285 | equal | 198 |
| server/commerce/orders.ts | 104 | equal | 73 |
| server/commerce/user-transaction.ts | 9 | equal | 0 |
| server/config.ts | 43 | equal | 27 |
| server/context/recommendations.ts | 267 | equal | 199 |
| server/context/time.ts | 73 | equal | 46 |
| server/context/weather.ts | 294 | equal | 215 |
| server/credentials.ts | 10 | equal | 0 |
| server/db.ts | 26 | equal | 13 |
| server/domain/policy.ts | 98 | equal | 65 |
| server/errors.ts | 50 | equal | 30 |
| server/genie/actions.ts | 645 | equal | 476 |
| server/genie/chat.ts | 157 | equal | 112 |
| server/genie/discovery.ts | 45 | equal | 26 |
| server/genie/execution-budget.ts | 39 | equal | 23 |
| server/genie/gemini-retry.ts | 59 | equal | 40 |
| server/genie/gemini.ts | 168 | equal | 126 |
| server/genie/intent.ts | 685 | equal | 516 |
| server/genie/language.ts | 1107 | equal | 874 |
| server/genie/local.ts | 60 | absent | 0 |
| server/genie/mcp.ts | 54 | equal | 34 |
| server/genie/preferences.ts | 53 | equal | 33 |
| server/genie/prompt.ts | 29 | equal | 17 |
| server/genie/provider.ts | 377 | equal | 280 |
| server/genie/redaction.ts | 16 | equal | 7 |
| server/genie/service.ts | 1438 | different | 903 |
| server/genie/shopping.ts | 48 | equal | 30 |
| server/genie/state.ts | 261 | equal | 190 |
| server/genie/trace.ts | 30 | equal | 15 |
| server/group/basket.ts | 599 | equal | 436 |
| server/group/checkout.ts | 448 | equal | 327 |
| server/group/events.ts | 328 | equal | 231 |
| server/group/menu.ts | 55 | equal | 32 |
| server/group/service.ts | 482 | equal | 341 |
| server/group/transaction.ts | 124 | equal | 84 |
| server/index.ts | 57 | different | 23 |
| server/mcp/client.ts | 44 | equal | 27 |
| server/mcp/results.ts | 28 | equal | 14 |
| server/mcp/tools.ts | 86 | equal | 64 |
| server/mcp/transport.ts | 63 | equal | 41 |
| server/profiles.ts | 55 | equal | 33 |
| shared/chat.ts | 44 | equal | 27 |
| shared/checkout.ts | 7 | equal | 0 |
| shared/commerce.ts | 52 | equal | 31 |
| shared/context.ts | 63 | equal | 43 |
| shared/genie-cart.ts | 11 | equal | 2 |
| shared/genie.ts | 130 | equal | 100 |
| shared/group.ts | 311 | equal | 237 |
| shared/http.ts | 48 | equal | 34 |
| shared/mcp.ts | 84 | equal | 62 |
| shared/orders.ts | 26 | equal | 12 |
| tests/chat.integration.ts | 1060 | different | 870 |
| tests/checkout.test.ts | 39 | equal | 24 |
| tests/commerce.test.ts | 39 | equal | 24 |
| tests/context.integration.ts | 306 | equal | 243 |
| tests/context.test.ts | 381 | equal | 298 |
| tests/frontend-serving.test.ts | 215 | equal | 162 |
| tests/frontend.test.ts | 116 | equal | 86 |
| tests/genie-hinglish.integration.ts | 158 | equal | 111 |
| tests/genie-hinglish.test.ts | 511 | equal | 417 |
| tests/genie-intent.integration.ts | 346 | equal | 252 |
| tests/genie-intent.test.ts | 426 | equal | 329 |
| tests/genie-language.test.ts | 231 | equal | 181 |
| tests/genie-preferences.test.ts | 46 | equal | 29 |
| tests/genie-provider.test.ts | 140 | equal | 113 |
| tests/genie.integration.ts | 872 | different | 636 |
| tests/group-basket.integration.ts | 369 | equal | 288 |
| tests/group-checkout.integration.ts | 659 | equal | 521 |
| tests/group-frontend.test.ts | 39 | equal | 22 |
| tests/group.integration.ts | 412 | equal | 298 |
| tests/group.test.ts | 230 | equal | 182 |
| tests/http.test.ts | 76 | equal | 49 |
| tests/local.test.ts | 45 | absent | 0 |
| tests/mcp.integration.ts | 571 | equal | 480 |
| tests/order-events.integration.ts | 405 | equal | 300 |
| tests/order-events.test.ts | 325 | equal | 233 |
| tests/policy.test.ts | 78 | equal | 55 |
| tests/postgres.integration.ts | 1117 | equal | 896 |
| tests/test-database.ts | 24 | equal | 9 |
| tests/voice-speech.test.ts | 731 | equal | 527 |
| web/index.html | 14 | different | 0 |
| web/src/App.tsx | 1685 | equal | 1282 |
| web/src/api/client.ts | 252 | equal | 167 |
| web/src/api/group-client.ts | 241 | equal | 166 |
| web/src/api/group-stream.ts | 180 | equal | 125 |
| web/src/api/order-history.ts | 40 | equal | 27 |
| web/src/api/order-stream.ts | 379 | equal | 257 |
| web/src/api/sse.ts | 137 | equal | 91 |
| web/src/components/auth/AuthView.tsx | 363 | different | 203 |
| web/src/components/basket/BasketDetails.tsx | 25 | absent | 0 |
| web/src/components/basket/BasketPanel.tsx | 249 | different | 129 |
| web/src/components/chat/ActiveChatView.tsx | 155 | equal | 123 |
| web/src/components/chat/ChatComposer.tsx | 273 | equal | 181 |
| web/src/components/chat/ChatMessage.tsx | 437 | equal | 299 |
| web/src/components/chat/ConstraintsStrip.tsx | 126 | equal | 84 |
| web/src/components/chat/DishSuggestionCard.tsx | 48 | different | 17 |
| web/src/components/chat/PreviewCard.tsx | 159 | equal | 102 |
| web/src/components/chat/ToolTrace.tsx | 229 | equal | 155 |
| web/src/components/chat/WelcomeView.tsx | 161 | different | 61 |
| web/src/components/explore/ExploreView.tsx | 456 | different | 278 |
| web/src/components/groups/GroupCreateForm.tsx | 176 | equal | 109 |
| web/src/components/groups/GroupJoinCard.tsx | 48 | equal | 26 |
| web/src/components/groups/GroupOrdersView.tsx | 298 | equal | 208 |
| web/src/components/groups/GroupWorkspace.tsx | 856 | equal | 575 |
| web/src/components/layout/AppHeader.tsx | 94 | equal | 62 |
| web/src/components/layout/MobileDrawer.tsx | 61 | equal | 37 |
| web/src/components/layout/Sidebar.tsx | 194 | different | 130 |
| web/src/components/orders/DeliveryCelebration.tsx | 190 | equal | 120 |
| web/src/components/orders/OrderTrackingCard.tsx | 241 | equal | 157 |
| web/src/components/orders/OrdersView.tsx | 347 | equal | 242 |
| web/src/components/profile/PreferencesView.tsx | 357 | equal | 236 |
| web/src/components/ui/Badge.tsx | 14 | equal | 2 |
| web/src/components/ui/BrandMark.tsx | 10 | different | 0 |
| web/src/components/ui/Button.tsx | 34 | equal | 18 |
| web/src/components/ui/Card.tsx | 12 | equal | 1 |
| web/src/components/ui/FoodArt.tsx | 7 | absent | 0 |
| web/src/components/ui/Input.tsx | 39 | equal | 17 |
| web/src/components/ui/Mascot.tsx | 5 | different | 0 |
| web/src/components/ui/index.ts | 6 | equal | 0 |
| web/src/main.tsx | 15 | different | 0 |
| web/src/styles/components.css | 2604 | different | 1862 |
| web/src/styles/global.css | 111 | equal | 60 |
| web/src/styles/group.css | 253 | equal | 182 |
| web/src/styles/layout.css | 430 | equal | 311 |
| web/src/styles/supper.css | 206 | absent | 0 |
| web/src/styles/tokens.css | 64 | equal | 48 |
| web/src/types/contracts.ts | 125 | equal | 94 |
| web/src/utils/format.ts | 91 | equal | 59 |
| web/src/utils/group-invite.ts | 23 | equal | 7 |
| web/src/utils/split.ts | 7 | absent | 0 |
| web/src/voice/speech.ts | 1056 | equal | 753 |
| web/src/voice/useVoiceControls.ts | 162 | equal | 106 |
| web/vite.config.ts | 15 | equal | 3 |
