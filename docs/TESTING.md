# Testing & Evaluation Guide

> Archive files referenced by name are omitted from this public checkout. See the [review inventory](SOURCE_REVIEW.md) for current source comparisons.

> **Owner / Maintainer:** Suyash  
> For exact saved results and current-machine audit status, see [VERIFICATION.md](VERIFICATION.md). Raw outputs live in unit-results.txt (archive file `unit-results.txt`), integration-results.txt (archive file `integration-results.txt`), gemini-smoke.txt (archive file `gemini-smoke.txt`), local-eval.json (archive file `local-eval.json`), gemini-report.md (archive file `gemini-report.md`), and case-27-retry.md (archive file `case-27-retry.md`).

## Review checks

After building, run `npm.cmd run verify:db` with disposable PostgreSQL or use the Windows verification command in [VERIFICATION.md](VERIFICATION.md#tracking-and-provider-review). Look for the demo admission, blocked order read and provider prose tests. The latter uses a scripted incorrect price, a filter change after search and an accurate reply. `node --test tests/context.test.ts` checks response cancellation. `npm.cmd run test:review` also checks cuisine coverage against the dataset. These checks do not change the scoring of cases 4, 5, 15, 20, 29, 34 and 39.

Run `npm run review:windows` on Windows x64, or `npm run review:mcp` against a disposable test database. [The walkthrough](REVIEW.md) describes the independent five-step MCP exercise. Run it separately from the scored local evaluation. The group checkout suite deletes a synthetic guest profile in its disposable schema to verify that a missing profile blocks checkout, preserves the subtotal and withholds private reasons.

`npm run test:review` uses the local catalogue with no server or database. It checks all 120 restaurant projections, 3,000 dish ETAs via a chord-length calculation, exact and one-rupee-over totals, and 108,000 dish/diet/exclusion combinations. These are assertions within tests, not separate evaluation cases. Expected policy values use raw labels. The loader and city coordinates remain shared. Report tests check escaping, latency percentiles, case counting and duplicate rejection.

The local runner writes paired HTML and JSON files under `.local/` with the same UTC timestamp. Filter the HTML by misses or policy findings and expand individual cases. An attempted violation is counted separately even if nothing was exposed or committed. The original success criteria remain unchanged.

## 1. Quick Commands

```bash
# Windows x64 all-in-one (pins Node 24 + embedded PG inside .local/)
npm run demo:windows -- --verify

# Standard Node 24 + disposable PostgreSQL (TEST_DATABASE_URL required)
npm run verify           # build:prod + typecheck + npm test (unit suites)
npm run verify:db        # tests/*.integration.ts + evals/harness.test.ts
npm run eval:local       # 40 supplied cases in keyless local mode ($0)
npm run eval -- --mode full --run <name>   # live Gemini eval (disposable PG)
npm run audit:data       # verify data/twiggy_genie_v1/ integrity
node scripts/check-mcp.mjs  # live SDK check while demo runs on 127.0.0.1:3197
```

## 2. Test Suite Inventory (29 Files in `tests/` + `evals/harness.test.ts`)

### Unit & Frontend Suites (`npm test` — **155/155 passed** in `unit-results.txt`)
| File | Covers |
|---|---|
| `tests/policy.test.ts` | Diets (`veg`, `jain`, `eggetarian`, `nonveg`), 7 canonical allergens, aliases, unknowns, `restaurantForAgent` injection stripping, `reviewTotal` `> ₹2,000` boundary, Haversine ETA |
| `tests/http.test.ts` | Input validation, city normalization, budget 0, coordinate clearing, signup password bounds, config & test-DB isolation |
| `tests/commerce.test.ts` | Discovery filters, word-boundary restaurant match, cart quantity/ownership schemas |
| `tests/checkout.test.ts` | Opaque approval schema, order ID validation, persisted lifecycle progression, non-regressive events |
| `tests/local.test.ts` | Keyless local planner: ambiguous consent rejections, no-write guardrails, ranking, party vs. delivery, multilingual follow-ups, `splitBill` exact sum |
| `tests/genie-language.test.ts` | Course parsing, budget scopes, compound allergy boundaries (P22 A–D), redaction, `eggetarian` narrowing |
| `tests/genie-hinglish.test.ts` | Devanagari matras & `०–९` numerals, language detection, Hinglish discovery/budget/mutations/consent, `hi-IN` TTS locale |
| `tests/genie-intent.test.ts` | Suites A–G: broad discovery, ordinals, deltas, bypass refusal, `semanticIntentSchema`, `isSafeModelProse`, monotonic merge, withdrawal |
| `tests/genie-provider.test.ts` | Gemini retry (`429`/`503`), daily quota stop, abort/deadline sharing, 8 RPM pacing, token usage metering |
| `tests/genie-preferences.test.ts` | Per-order preference frequency/recency tie-breaks and memory routing |
| `tests/order-events.test.ts` | SSE frame parser, split UTF-8/CRLF, dedup, `OrderStreamManager` retries, `401`/`404` handling, clean teardown |
| `tests/voice-speech.test.ts` | Feature detection, recognition lifecycle, timeout aborts, locale switch abort, mutual exclusion, never auto-submitting safety text |
| `tests/group.test.ts` | Strict Zod schemas & privacy allowlists for foundation, basket, checkout, and group SSE |
| `tests/group-frontend.test.ts` | 43-char `/groups/join#<token>` fragment parser & group SSE frame validator |
| `tests/context.test.ts` | `Asia/Kolkata` boundaries, rain/snow/hot/cool WMO classification, Open-Meteo bounds/freshness/cache/cooldown |
| `tests/frontend.test.ts` | Chat SSE decoding, truncated-done recovery, foreign-frame rejection, paginated order history |
| `tests/frontend-serving.test.ts` | Single-origin static caching (`immutable` vs. `no-cache`), safe SPA fallback, `/live` vs. `/health` |

### PostgreSQL, MCP & End-to-End Integration Suites (`verify:db` — **144/144 passed, 2 live skips** in `integration-results.txt`)
| File | Covers |
|---|---|
| `tests/postgres.integration.ts` | Migration/seed idempotency, `/health` drift rejection, auth cookies, eval isolation, search/menu/cart locks, `xmin` ABA invalidation, `₹1,999`/`₹2,000`/`₹2,001` boundaries, rollbacks, lifecycle concurrency |
| `tests/mcp.integration.ts` | Official SDK client, 9 tools, Bearer enforcement, Host/Origin checks, `edit_cart` atomic swap, concurrent races, response-loss recovery, all 8 injected descriptions excluded |
| `tests/genie.integration.ts` | Account bearer lifecycle, prompt-bound consent, replay, staged high-value checkout, stranded claim recovery, hostile model proposals, `max_eta_minutes`, unavailable Cases `4/5/15/20/29/34/39` |
| `tests/chat.integration.ts` | HTTP chat SSE live progress, disconnect durability, compound budget/allergy/eggetarian flows, drain rejection, opt-in live Gemini smoke |
| `tests/genie-hinglish.integration.ts` | Multilingual checkout, allergy enforcement, H03 discovery, negated cancellation |
| `tests/genie-intent.integration.ts` | Multi-step v2 discovery/edit/budget rejection, bypass refusal, parallel `set_chat_filters` ordering, loop dedup, `max_eta_minutes` outside `CartGuard` |
| `tests/order-events.integration.ts` | Order SSE auth/404, progression, cancel push, logout revocation, concurrent admission limits |
| `tests/group.integration.ts` | Group creation, invite digest/rotation/revocation, rejoin/remove rules, expiry vs. join races |
| `tests/group-basket.integration.ts` | Collaborative basket, individual diet/allergens, privacy masking, budgets, cross-city menu |
| `tests/group-checkout.integration.ts` | Deadlock-free multi-user checkout, deadline recheck, `> ₹2,000` 2-stage, `order_status` SSE, drain |
| `tests/context.integration.ts` | Contextual recommendations via real MCP with graceful degradation |
| `evals/harness.test.ts` | Raw profile loading, provenance hash, disposable non-5432 DB safety, metering observer, SSE frame checks |

## 3. Evaluation Runners

- **`evals/local.ts`** — Deterministic `$0` benchmark over all 40 supplied cases (saved: **33/40, 0 violations, 429 ms avg**).
- **`evals/run.ts`** — Full live Gemini runner with fresh disposable schema per run, pacing, token/USD metering, violation taxonomy (`attempted` / `exposed` / `committed`), and manifest provenance.
- **`evals/hinglish-live.ts`**, **`evals/real-world.ts`** — Targeted multilingual and real-world multi-turn suites.

## 4. Recommended Additions (From Competitor Audit)

See COMPETITOR_ANALYSIS.md (archive file `COMPETITOR_ANALYSIS.md`):
- Add dedicated `tests/redteam.test.ts` covering all 8 injected descriptions, SQLi/XSS, CSRF, IDOR, replay, and allergen bypass probes.
- Add 20 held-out adversarial multi-turn/Hinglish intents separate from official 40-case totals.
- Add Case 20 prose dish-name grounding check (`"Pav Puri"` vs. `"Pav Bhaji"`) and Case 4 vague-query clarification test.

## 5. Historical Evidence Reports

Preserved unchanged under `evals/evidence/` (upstream checkpoints) and `docs/`:
- `docs/gemini-report.md` (**32/40**, `0` violations) + `docs/case-27-retry.md` (**Pass**)
- `evals/evidence/REPORT.md` (P6-E `30/40`), `RELEASE_REPORT.md` (P16-B `32/40`), `HINGLISH_REPORT.md` (`7/8`), `HINGLISH_H03_REGRESSION.md` (`H03` pass), `HINGLISH_RELEASE_REPORT.md` (`8/8`)

The group client rerun reproduced local misses 4, 5, 15, 20, 29, 34 and 39. The availability check found no matching dish in the requested city for each. Keep all seven in the denominator. See [browser verification](VERIFICATION.md#group-client-and-browser-verification).

For mobile regression testing open Menu or Basket at 390px. Escape should restore focus. Reopen and widen to 1179px, then 1180px. The modal should persist at 1179 and close at 1180. Return to mobile and verify both close buttons. Approval clock tests now include the last millisecond before expiry.

## Fifteen additional MCP scenarios

Run `npm run build` then `node --test --test-name-pattern="Reviewer:" tests/mcp.integration.ts` with the supplied catalogue and a disposable loopback TEST_DATABASE_URL. The tests use fresh identities and the HTTP transport. They cover three price boundaries, an ETA boundary, five rejection and recovery paths, three exact basket caps, a rejected edit, a cleared and rebuilt basket and an injected restaurant description during checkout. These are independent scenarios, not the organizers' private tasks.

## Readiness and repeat preferences

Run `node --test tests/startup.test.ts` for simulated gateway status codes, cancellation and read-only phrasing. Run `npm run build` then `node --test --test-name-pattern="only completed owned" tests/genie.integration.ts` with disposable test PostgreSQL. This fixture checks account isolation, a previous order at Sweet Corner 85, an unmatched restaurant and a first visit. It verifies that the cart stays empty.
