# Twiggy Genie — Architecture

> **Owner / Maintainer:** Suyash  
> Unified architecture guide for the current codebase. For wire schemas, see [docs/CONTRACTS.md](docs/CONTRACTS.md). For group ordering internals, see [docs/GROUP_ORDERING.md](docs/GROUP_ORDERING.md). For deployment, see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

Twiggy Genie is a **single-instance, single-origin Node.js 24 + TypeScript + Express 5 application** serving:

1. Compiled React 19 / Vite 6 SPA (`web/dist`) in production or `--serve-ui`
2. Authenticated Commerce, Auth, Profile, and Group REST APIs (`/api/*`, 41 Express routes)
3. Genie conversational agent API & POST SSE stream (`/api/genie/*`)
4. Remote stateless Streamable HTTP MCP server (`/mcp`, 9 typed tools)
5. Live personal & group order SSE streams (`/api/orders/:id/events`, `/api/groups/:id/events`)
6. Liveness (`/live`) and database readiness (`/health`) probes

All persistent state lives in **PostgreSQL** via Prisma 7 (`@prisma/adapter-pg` + `pg`).

---

## 1. High-Level System Diagram

```mermaid
flowchart LR
  Browser["Browser (React 19 / Vite SPA)"] -->|HTTPS cookies + X-Twiggy-CSRF| Express["Express 5 Single-Origin Server"]
  ExtMCP["External MCP Clients\n(Inspector, Evaluators, AI Apps)"] -->|Streamable HTTP + Bearer| MCP["/mcp Endpoint\n(MCP TS SDK 1.32.3)"]

  Express --> Auth["server/auth.ts\nSessions & SHA-256 Digests"]
  Express --> REST["/api/* REST Routes (41 routes)"]
  Express --> Genie["server/genie/service.ts\nHost Orchestrator & Consent State"]
  Express --> SSE["Personal & Group SSE\n(order-events.ts / group/events.ts)"]

  Genie -->|Loopback HTTP + 90s Bearer| MCP
  Genie -->|Optional: policy-gated loop| Gemini["Google Gemini\n(gemini-3.5-flash-lite)"]
  Genie -->|Keyless fallback / default| Local["server/genie/local.ts\nBounded Local Planner"]

  MCP --> Auth
  MCP --> Tools["server/mcp/tools.ts\n8 Mandatory + edit_cart"]
  REST --> Commerce["Shared Commerce & Group Services\n(server/commerce/*, server/group/*)"]
  Tools --> Commerce
  SSE --> Commerce
  Commerce --> Policy["server/domain/policy.ts\nDiet, Allergens, Budget, ETA"]
  Commerce --> PG[("PostgreSQL\n(20 Prisma Models)")]
  Auth --> PG
  Genie --> PG
```

### Single Enforcement Boundary (No Fake MCP)
Genie never skips MCP with direct database or commerce shortcuts when performing user-triggered shopping actions (`server/genie/mcp.ts`). On every turn that invokes tools, the host mints a fresh **90-second bearer token** bound to the authenticated user, connects to its own loopback `http://127.0.0.1:$PORT/mcp` using the official `@modelcontextprotocol/sdk` client, and revokes the token when the turn closes.

- Both Genie and external AI assistants hit identical Zod schemas, auth checks, policy checks, and PostgreSQL transactions.
- UI tool traces (`tool_started` / `tool`) show actual MCP `tools/call` executions, timings, and outcomes.
- Neither the bearer token nor `confirmation_id` is ever passed to Gemini or sent to the browser.

---

## 2. End-to-End Chat Turn Lifecycle

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant UI as React SPA
  participant API as POST /api/genie/.../messages
  participant State as GenieState (PG)
  participant Host as Genie Host (service.ts)
  participant Engine as Gemini v2 or Local Planner
  participant MCP as Loopback /mcp
  participant DB as PostgreSQL

  User->>UI: Send message + UUID message_id
  UI->>API: HTTP POST (SSE response)
  API->>State: Claim 90s turn lease & persist user text
  State->>DB: Check owner, idempotency digest, phase
  API-->>UI: event: turn_started

  Host->>Host: Typed UI actions + safety floor\n(bypass refusal, unverified allergy, withdraw, consent)
  alt Deterministic fast path / checkout
    Host->>MCP: preview_order / place_order / track_order / cancel_order / UI edit
  else Natural language turn
    Host->>Engine: Sanitized context + reply_language + policy-gated tools
    Engine-->>Host: Tool calls or safe reply / clarification
    Host->>Host: Monotonic filter merge, mutation framing, grounding checks
    Host->>MCP: Real authenticated MCP calls
  end

  MCP->>DB: Advisory lock + policy check + transaction
  MCP-->>Host: Validated DTO result
  API-->>UI: event: tool_started / event: tool
  Host->>State: Commit durable receipt & clear turn lease
  API-->>UI: suggestions / cart / preview / order / assistant / done
```

The HTTP connection owns delivery only. Once accepted, a turn runs to settlement independently of client disconnect (bounded by a 45-second turn deadline). Retrying the exact same `message_id` replays the durable receipt without repeating any write.

---

## 3. Authentication, Authorization & Isolation

Implemented in `server/auth.ts`, `server/credentials.ts`, and `server/app.ts`:

- **Two identity kinds (`UserKind`):**
  - `account`: Email + Argon2id password hash, opaque 32-byte cookie session (7-day default TTL). Production uses `__Host-twiggy_session` (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`).
  - `evaluation`: `POST /api/eval/token` accepts `{ city, diet, allergens, budget? }`, creates a fresh isolated user with a city default coordinate, and returns `{"token":"..."}` (1-day default TTL).
- **Digest-only storage:** `Session` and `BearerToken` persist SHA-256 hex digests only — raw credentials are never stored or logged.
- **CSRF, Origin & Host checks:** Cookie-authenticated writes require `X-Twiggy-CSRF: 1` and exact `Origin` match against `APP_ORIGIN` when present. `/mcp` applies SDK `hostHeaderValidation` against `APP_ORIGIN`'s hostname plus loopback.
- **Database-enforced ownership:** `userId` is strictly derived from the verified credential. Composite foreign keys (`GenieTurn` → `[conversation_id, user_id]`, `CartItem` → `[cart_id, restaurant_id]`, `GroupCartItem` → `[group_id, restaurant_id]`) backstop isolation in SQL.
- **HTTP hardening:** `helmet()`, `Cache-Control: no-store` on API/MCP, 16 KiB JSON body cap (`inflate: false`), per-IP `express-rate-limit` windows, `TRUST_PROXY_HOPS` integer (never `true`).

---

## 4. Dual-Engine Genie Host

| Engine | Module | Behavior |
|---|---|---|
| **Gemini v2 Tool Loop** (when `GOOGLE_GENERATIVE_AI_API_KEY` set) | `server/genie/gemini.ts`, `provider.ts`, `prompt.ts` (`genie-v2-agent`), `gemini-retry.ts` | Policy-gated loop (max 6 steps, 4 parallel calls/step) calling `gemini-3.5-flash-lite` via `@ai-sdk/google`. Bounded retries on transient `429`/`503`; echoes thought signatures in-turn; excludes `place_order` and `confirmation_id`. |
| **Bounded Local Planner** (keyless default & safe read recovery) | `server/genie/local.ts` | Zero-cost deterministic planner supporting search, Hindi/Hinglish/Devanagari phrases, comparisons (`cheapest`, `fastest`, `best`, `best_value`), relative swaps, simple cart edits, basket queries, and context requests. Cannot authorize checkout, cancellation, or profile writes. On pre-observation provider failure, recovery is strictly read-only. |
| **Language & Intent Guards** | `server/genie/language.ts`, `intent.ts`, `actions.ts`, `discovery.ts` | English, Roman Hinglish, and Devanagari Hindi (`०–९` numerals, `\p{M}` matra-safe boundaries). Monotonic constraint merging, unsafe-mutation framing filter, bypass refusal, withdrawal detection, and `isSafeModelProse()` output filtering. |
| **Shopping Policy & Host State** | `server/genie/shopping.ts`, `state.ts`, `preferences.ts`, `redaction.ts`, `trace.ts` | `set_chat_filters` runs first in parallel batches; enforces `CartGuard` metadata inside MCP calls; derives preference signals from up to 30 completed personal orders (`group_id: null`). |

### Trust Boundary & Prompt-Injection Defense
1. Restaurant `description` (where adversarial injections live) and `open_hours` are excluded from agent/REST/MCP projections (`restaurantForAgent()` in `server/domain/policy.ts`).
2. `prompt.ts` treats all catalogue text and tool outputs as untrusted data.
3. Gemini cannot access `place_order`, `confirmation_id`, cookies, bearer tokens, or delivery addresses.
4. `isSafeModelProse()` rejects internal IDs (`D0001`, `R001`), credentials, cross-contact guarantees (`"completely free of"`), and fabricated write/order claims.

---

## 5. Safety Guardrails (Enforced in Code)

The policy entry point exports `server/domain/ordering/eligibility.ts`, `delivery.ts` and `approval.ts`. Shared validation uses `shared/allergens.ts` without importing server code. Group checkout locks menu rows before computing contribution totals.

In `server/domain/policy.ts`, `server/genie/shopping.ts`, `server/genie/intent.ts`, and `server/commerce/cart.ts`:

- **Monotonic narrowing:** Diet only narrows (`jain < veg < eggetarian < nonveg`); allergens only union; spending caps only tighten.
- **Fail-closed unknown allergens:** Any explicit allergen outside the 7 canonical dataset labels (`peanut`, `tree_nut`, `shellfish`, `egg`, `dairy`, `soy`, `gluten`) sets `unverified_allergy: true` and blocks recommendations, adds, and checkout until resolved. Clause-boundary parsing stops allergy lists before `, and have a budget...`.
- **Whole-cart vs. per-dish budgets:** `total_limit` constrains the entire cart total in whole INR; `max_dish_price` filters single items; `discovery_budget` filters searches only. Model-proposed budgets require money/spend cues so `"for two"` never becomes `budget: 2`.
- **Compound mutation guards:** `editCart()` validates projected totals before commit and passes `CartGuard` (`cart_id`, `cart_version`, `profile_revision`, diet, allergens, caps) rechecked inside PostgreSQL advisory locks.
- **Bypass refusal:** Requests to ignore/override an active allergy or diet are rejected before search or mutation.
- **Allergen honesty:** Responses report listed labels only and never guarantee absence of kitchen cross-contact.

---

## 6. Checkout State Machine & Replay Prevention

```mermaid
stateDiagram-v2
  [*] --> NONE
  NONE --> AWAITING_FIRST: preview_order (5-min TTL)
  AWAITING_FIRST --> PLACING_FINAL: Whole affirmative (total ≤ ₹2,000)
  AWAITING_FIRST --> PLACING_FIRST: Whole affirmative (total > ₹2,000)
  AWAITING_FIRST --> REJECTED: Reject / withdraw
  AWAITING_FIRST --> INVALIDATED: Cart, profile, or constraint change
  AWAITING_FIRST --> EXPIRED: 5-min TTL elapsed

  PLACING_FIRST --> AWAITING_SECOND: Distinct stage-2 token (same expiry)
  PLACING_FIRST --> INVALIDATED: Error / stale / expired

  AWAITING_SECOND --> PLACING_FINAL: Separate affirmative message
  AWAITING_SECOND --> REJECTED: Reject / withdraw
  AWAITING_SECOND --> INVALIDATED: Cart, profile, or constraint change
  AWAITING_SECOND --> EXPIRED: Original 5-min TTL elapsed

  PLACING_FINAL --> COMPLETED: Atomic Order write + cart clear
  PLACING_FINAL --> INVALIDATED: PREVIEW_STALE / EXPIRED / conflict
  COMPLETED --> [*]
```

- **Snapshot binding:** SHA-256 digest of user, profile revision, saved budget/diet/allergens, delivery point/address, restaurant, cart items/prices/total, and **PostgreSQL `xmin` row versions** (`FOR SHARE OF r, d`). Even ABA edit-and-restore invalidates previews.
- **Two-stage high-value gate:** `₹1,999` and `₹2,000` require 1 approval; `₹2,001+` requires 2 distinct credentials (`parent_digest` unique link) and 2 separate user messages sharing the original 5-minute deadline.
- **Idempotency & immutability:** Unique `Order.confirmation_digest` and `Order(cart_id, cart_version)` prevent double orders. Replaying a consumed final credential returns `409 PREVIEW_USED` with only the owned `order_id`. `OrderItem` copies snapshot fields with a DB trigger blocking updates.

---

## 7. Order Lifecycle, Group Ordering, Context & Voice

- **Timestamp-driven simulator (`server/commerce/lifecycle.ts`):** No background cron. Persists `accepted_due_at` (+2 s), `preparing_due_at` (+5 s), `dispatch_due_at`, and `estimated_delivery_at` (1 wall-clock s per simulated min of `max(prep_minutes) + ceil(distance_km * 60 / 20)` travel, min 1 s/segment). Cancellation is idempotent before dispatch.
- **SSE streaming (`server/commerce/order-events.ts`, `server/group/events.ts`):** Per-account limit `4`, global limit `64`, `10 s` heartbeats, `120 s` max lifetime, `64 KiB` backpressure guard, `5 s` max cross-process DB poll, immediate in-process push, clean shutdown drain.
- **Group Ordering (`server/group/*`):** Multi-account single-restaurant groups, `/groups/join#<token>` fragment invites (digest-only in DB), cross-city menus, per-member diet/allergen masking (`NEEDS_ATTENTION`), sorted multi-user advisory locks, `GroupCheckoutConfirmation` reusing personal checkout primitives, immutable `GroupOrderContribution`, host-address privacy for participants. See [docs/GROUP_ORDERING.md](docs/GROUP_ORDERING.md).
- **Bill Split (`web/src/utils/split.ts`):** Display-only integer-rupee remainder split (2–20 people) inside `BasketDetails.tsx`; never alters server cart totals or payment state.
- **Preference Memory (`server/genie/preferences.ts`):** On-demand frequency/recency ranking from up to 30 completed personal orders (`group_id: null`).
- **Voice (`web/src/voice/*`):** Browser-native `SpeechRecognition` / `speechSynthesis` (`en-IN` / `hi-IN`). Transcripts populate the editable composer and never auto-submit.
- **Time & Weather (`server/context/*`):** Deterministic `Asia/Kolkata` meal periods + opt-in Open-Meteo (`WEATHER_ENABLED=false` default), fixed 6-city coordinates, 16 KiB streaming cap, freshness enforced on cache reads. See [docs/CONTEXT.md](docs/CONTEXT.md).

---

## 8. Data Model (20 Prisma Models, 8 Additive Migrations)

Schema: [`prisma/schema.prisma`](prisma/schema.prisma)

| Domain | Models | Key Invariants |
|---|---|---|
| **Identity** | `User`, `Profile`, `Session`, `BearerToken` | Unique email, `UserKind`, SHA-256 token digests, `Profile.revision` |
| **Catalogue** | `Restaurant`, `Dish` | Exact string IDs `R###` / `D####`, unique `[id, restaurant_id]`, integer INR, hidden `description` |
| **Personal Commerce** | `Cart`, `CartItem`, `CheckoutConfirmation` | One cart/user, single-restaurant composite FK, `version`, `snapshot`, `stage`, `parent_digest`, `expires_at` |
| **Orders** | `Order`, `OrderItem`, `OrderEvent` | XOR `cart_id` vs `group_id`, unique `confirmation_digest` & `[cart_id, cart_version]`, update-blocking trigger |
| **Genie** | `GenieConversation`, `GenieTurn` | Composite FK `[conversation_id, user_id]`, unique `[user_id, message_id]`, private `confirmation` cleared on finish |
| **Group Ordering** | `GroupOrderSession`, `GroupMembership`, `GroupInvitation`, `GroupCartItem`, `GroupCheckoutConfirmation`, `GroupOrderContribution` | Active membership + single-restaurant composite FKs, digest-only invites, immutable contributions |

---

## 9. Repository Layout

| Path | Files / LOC | Responsibility |
|---|---|---|
| `server/` | 50 files / ~10,019 LOC | Express app, auth, commerce, MCP server, Genie host + local planner, group ordering, context |
| `shared/` | 11 files / ~793 LOC | Strict Zod schemas & DTOs shared by server and web |
| `web/src/` | 51 files / ~13,731 LOC | React 19 SPA (`App.tsx`, chat, basket + bill split, explore, orders, groups, voice, styles) |
| `tests/` | 29 files / ~10,029 LOC | Unit, frontend, voice, group, MCP, Genie, context, and PostgreSQL integration suites |
| `evals/` | 17 files / ~2,169 LOC | Disposable-PG benchmark harness, metering observer, local runner, Hinglish & real-world suites |
| `scripts/` | 9 files / ~342 LOC | Seed, dataset audit, Windows embedded-PG demo, standalone MCP SDK smoke check |
| `prisma/` | 9 files / ~1,080 LOC | Schema + 8 additive migrations |

---

## 10. Engineering Trade-offs & Next Improvements

| Trade-off | Rationale | Next Step at Scale |
|---|---|---|
| In-memory rate limits & SSE fan-out | Zero Redis/broker overhead for single-instance deployment | Add Redis rate limits & distributed pub/sub |
| Dual-engine (Gemini v2 + local planner) | Rich NLU with API key, `$0` deterministic fallback without key | Add prose dish-name grounding check (Case 20 `"Pav Puri"` fix) and tighter vague-query check (Case 4) |
| DB-polled SSE (5 s max cap) | Avoids pooler `LISTEN/NOTIFY` pitfalls and idle DB transactions | Use direct `LISTEN/NOTIFY` or message broker |
| Catalogue-limited allergen metadata | Fails closed on unlisted allergens; honest cross-contact caveat | Integrate verified ingredient/cross-contact matrices |
| Simulated fees, payments & delivery | Strictly matches competition simulator scope | Optional non-binding GST/fee estimate display; real payment webhooks outside scope |
| Duplicate signup `409 REGISTRATION_FAILED` | Low-risk trade-off on synthetic demo (rate-limited) | Email verification & uniform timing for public launch |
