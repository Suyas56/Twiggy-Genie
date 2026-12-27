# Interface Contracts

> **Owner / Maintainer:** Suyash  
> Authoritative source of truth: `server/app.ts`, `server/genie/chat.ts`, `server/mcp/tools.ts`, and `shared/*.ts`. Never leak bearer tokens, session cookies, or raw `confirmation_id` values into model context, UI traces, or logs.

## 1. Health, Auth & Profile HTTP

Cookie-authenticated writes (including signup, login, demo, logout) require `X-Twiggy-CSRF: 1` and exact `Origin` matching `APP_ORIGIN` when present. Body limit is **16 KiB** (`inflate: false`). Errors use `{ error: { code, message, details? } }`. Foreign and nonexistent IDs both return `404 NOT_FOUND`.

| Method & Route | Request | Response / Notes |
|---|---|---|
| `GET /live` | — | `200 {"status":"ok"}` (no DB query) or `503` while draining |
| `GET /health` | — | `200 {"status":"ok"}` when DB + all Prisma tables + ≥1 open restaurant w/ dishes are ready; else generic `503` |
| `POST /api/eval/token` | `{ city, diet, allergens, budget? }` (strict) | `200 {"token":"..."}` (creates fresh isolated `evaluation` user, 1-day default TTL) |
| `POST /api/auth/signup` | `{ email, password, profile }` | `201` (sets session cookie; duplicate returns `409 REGISTRATION_FAILED`) |
| `POST /api/auth/login` | `{ email, password }` | `204` (sets fresh session cookie; invalid creds return `401`) |
| `POST /api/auth/demo` | `{}` | `201` (sets fresh demo account session cookie; rate-limited + CSRF-protected) |
| `POST /api/auth/logout` | — | `204` (deletes session row, clears cookie) |
| `GET /api/me` | Cookie or Bearer | `200 { id, kind, email?, profile }` (`kind`: `account` or `evaluation`) |
| `PATCH /api/me/profile` | Nonempty subset of profile fields | `200 { profile }`; `null` clears address/coordinates/budget; city/address edits reset stale coords to city default |

- **Supported cities (6):** `Bengaluru`, `Mumbai`, `Delhi`, `Hyderabad`, `Pune`, `Chennai`.
- **Diets (4):** `veg`, `jain`, `eggetarian`, `nonveg`.
- **Canonical allergens (7):** `peanut`, `tree_nut`, `shellfish`, `egg`, `dairy`, `soy`, `gluten` (aliases normalized server-side).
- **Amounts:** Nonnegative whole INR integers up to `2,147,483,647`.
- **Production cookies:** `__Host-twiggy_session` (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`).

## 2. Commerce & Order Lifecycle HTTP

Accepts session cookie or `Authorization: Bearer <token>` (Bearer takes precedence). Cookie writes enforce CSRF + Origin.

| Method & Route | Request | Response / Notes |
|---|---|---|
| `GET /api/restaurants` | Discovery query params + `page` (1–100), `limit` (1–20) | `200 { restaurants, page, limit, total }` (open saved-city only, omits `description` & `open_hours`) |
| `GET /api/restaurants/:id/menu` | Discovery query params | `200 { restaurant, dishes }` (`404` missing, `422 OUTSIDE_CITY`, `409 CLOSED`) |
| `GET /api/cart` | — | `200 CartSnapshot` (`id: null, version: 0` when empty) |
| `POST /api/cart/items` | `{ dish_id, restaurant_id?, quantity, budget? }` | `200 CartSnapshot` (single restaurant; conflict `409 CART_CONFLICT`; qty 1–99) |
| `PATCH /api/cart/items/:dishId` | `{ quantity, budget? }` (`0` removes) | `200 CartSnapshot` (`budget: null` restores saved default if policy passes) |
| `DELETE /api/cart/items/:dishId` | — | `200 CartSnapshot` |
| `DELETE /api/cart` | — | `200 CartSnapshot` (releases restaurant & override) |
| `POST /api/cart/preview` | `{}` | `200 { cart, address, simulated, confirmation_id, expires_at, confirmations_required, approval_step }` (5-min TTL) |
| `POST /api/orders` | `{ confirmation_id }` | `201 OrderSnapshot` (`≤ ₹2,000` or stage 2) or `202 { status: "CONFIRMATION_REQUIRED", confirmation_id, approval_step: 2, confirmations_required: 2, expires_at, total }` (stage 1 `> ₹2,000`) |
| `GET /api/orders/:id` | — | `200 OrderSnapshot` (materializes due lifecycle events) |
| `GET /api/orders/:id/events` | — | `200 text/event-stream` (`snapshot`/`status` frames, 10 s heartbeat, 120 s cap, limit 4/acct & 64 global) |
| `POST /api/orders/:id/cancel` | — | `200 OrderSnapshot` (idempotent before dispatch; `409 CANNOT_CANCEL` at/after dispatch) |

- **Discovery filters:** `city, cuisine, restaurant_name, dish_name, query, diet, exclude_allergens, budget, max_price, min_rating (0–5), max_eta_minutes (0–1440), max_distance_km (0–100), min_spice (0–5)`.
- **ETA formula:** `max(prep_minutes) + ceil(haversine_km * 60 / 20)` (simulated).
- **Replay & response loss:** Replaying a consumed **final** credential returns `409 PREVIEW_USED` with owned `error.details.order_id`. Replaying a consumed **stage-1** credential returns `409 PREVIEW_USED` without an order reference — regenerate preview and collect both approvals again.
- **Snapshot invalidation:** Binds PostgreSQL `xmin` row versions (`FOR SHARE OF r, d`), cart version, profile revision, delivery point, items, prices, and total.

## 3. Remote MCP Server (`POST /mcp`)

- **Transport:** Stateless Streamable HTTP via `@modelcontextprotocol/sdk` `1.32.3`. No `Mcp-Session-Id`; `GET`/`DELETE`/others return `405`.
- **Auth:** `Authorization: Bearer <token>` required on every request (`401` + `WWW-Authenticate: Bearer realm="twiggy-genie"`).
- **Hardening:** Host allowlist (`APP_ORIGIN` hostname + loopback in dev/test), exact `Origin` check when present, 16 KiB limit, 1,200 req/IP/15 min.
- **Result shape:** Success returns DTO in `structuredContent` and JSON `content[0].text`. Domain/arg failures return `isError: true` with `{ error: { code, message, details? } }`.

| Tool Name | Kind | Input Schema | Backed Service |
|---|---|---|---|
| `search_restaurants` | Mandatory | `searchQuery` (`shared/commerce.ts`) | `searchRestaurants` |
| `get_menu` | Mandatory | `{ restaurant_id, ...menuQuery }` | `getMenu` |
| `add_to_cart` | Mandatory | `{ dish_id, quantity, restaurant_id?, budget? }` | `addItem` |
| `view_cart` | Mandatory | `{}` | `viewCart` |
| `preview_order` | Mandatory | `{}` | `previewOrder` |
| `place_order` | Mandatory | `{ confirmation_id }` | `placeOrder` |
| `track_order` | Mandatory | `{ order_id }` | `trackOrder` |
| `cancel_order` | Mandatory | `{ order_id }` | `cancelOrder` |
| `edit_cart` | Supplementary | `{ action: "set_quantity", dish_id, quantity }` \| `{ action: "clear" }` \| `{ action: "replace", dish_id, replacement_dish_id, quantity }` | Atomic cart edit / swap |

## 4. Genie Chat & Context API (`/api/genie/*`)

Requires **account** session cookie (`evaluation` bearers rejected on chat). Writes enforce CSRF + Origin.

| Method & Route | Request | Response |
|---|---|---|
| `GET /api/genie/context` | — | `200 { city, timezone, meal_period, meal_label, greeting, weather_status, weather, attribution, prompts, generated_at }` |
| `POST /api/genie/conversations` | `{}` | `201 { id, updated_at }` |
| `GET /api/genie/conversations?limit=12&cursor=…` | — | `200 { conversations: [{ id, updated_at, phase }], next_cursor }` |
| `GET /api/genie/conversations/:id?limit=20&before=…` | — | `200 { id, updated_at, phase, preview, recovery_preview_id?, clarification, constraints, turns, next_before }` |
| `POST /api/genie/conversations/:id/messages` | `{ message_id, text, reply_to?, action? }` | `200 text/event-stream` (`ChatFrame` records, `409 TURN_IN_PROGRESS` / `MESSAGE_CONFLICT`, `503 CHAT_BUSY`) |
| `GET /api/genie/conversations/:id/messages/:message_id` | — | `200` settled receipt or `202` processing (`Retry-After: 2`) |

**SSE `event.type` union (`shared/chat.ts`, `shared/genie.ts`):** `turn_started`, `tool_started`, `tool`, `assistant`, `clarification`, `usage`, `suggestions`, `cart`, `preview`, `high_value_approval`, `order`, `error`, `done`.

**Agent engines:**
- With `GOOGLE_GENERATIVE_AI_API_KEY`: Gemini v2 (`gemini-3.5-flash-lite`, `genie-v2-agent`, max 6 steps, 20 s step / 45 s turn cap, retries on `429`/`503`).
- Without key: Bounded local planner (`server/genie/local.ts`, read-only recovery on pre-observation failures).
- **Neither engine** receives `place_order`, `confirmation_id`, cookies, or bearer tokens.

## 5. Group Ordering API (`/api/groups/*`)

Requires **account** session cookie (`authenticateAccount`). Writes enforce CSRF + Origin. Schemas in `shared/group.ts`.

| Method & Route | Purpose |
|---|---|
| `POST /api/groups` | Create group (`{ restaurant_id, name?, budget? }`) → `201 GroupSnapshot` |
| `GET /api/groups?limit=20` | List user's groups → `200 { groups }` |
| `GET /api/groups/:id` | Read privacy-safe `GroupSnapshot` |
| `POST /api/groups/:id/invitations` | Issue rotated 256-bit fragment token (digest-only stored) |
| `POST /api/groups/:id/invitations/revoke` | Revoke active invitation(s) |
| `POST /api/groups/join` | Redeem `{ token }` (`REMOVED` blocked with `403`) |
| `POST /api/groups/:id/leave` | Leave group & remove own items (host cannot leave) |
| `POST /api/groups/:id/members/:memberId/remove` | Host removes member & cleans up contributions |
| `POST /api/groups/:id/cancel` | Host cancels open group |
| `GET /api/groups/:id/basket` | Read `GroupBasketSnapshot` (private conflicts masked as `NEEDS_ATTENTION`) |
| `GET /api/groups/:id/menu` | Cross-city group menu checked against caller's own diet/allergens |
| `POST /api/groups/:id/basket/items` | Add own dish (`expected_revision?`) |
| `PATCH /api/groups/:id/basket/items/:dishId` | Set own dish qty (`0` removes) |
| `DELETE /api/groups/:id/basket/items/:dishId` | Delete own dish |
| `POST /api/groups/:id/basket/clear` | Clear own contributions |
| `POST /api/groups/:id/preview` | Host-only preview (validates all member items, budgets, host address) |
| `POST /api/groups/:id/checkout` | Host-only placement (`> ₹2,000` requires 2-stage confirmation) |
| `GET /api/groups/:id/order` | Read shared `GroupOrderSnapshot` (`address` omitted for non-host members) |
| `POST /api/groups/:id/order/cancel` | Host-only cancellation (before dispatch) |
| `GET /api/groups/:id/events` | Viewer-safe group SSE (`snapshot` / `updated`, 10 s heartbeat, 120 s cap) |

## 6. Stable Error Codes

`UNAUTHENTICATED` (401), `FORBIDDEN` / `CSRF_REJECTED` (403), `NOT_FOUND` (404), `INVALID_INPUT` (400), `OUTSIDE_CITY` / `MENU_MISMATCH` / `DIET_CONFLICT` / `ALLERGEN_CONFLICT` / `ALLERGEN_UNKNOWN` / `BUDGET_EXCEEDED` / `ADDRESS_REQUIRED` / `NEEDS_ATTENTION` (422), `CLOSED` / `CART_CONFLICT` / `EMPTY_CART` / `PREVIEW_EXPIRED` / `PREVIEW_STALE` / `PREVIEW_USED` / `CANNOT_CANCEL` / `GROUP_CLOSED` / `GROUP_FULL` / `GROUP_LIMIT_REACHED` / `HOST_CANNOT_LEAVE` / `REVISION_CONFLICT` / `TURN_IN_PROGRESS` / `MESSAGE_CONFLICT` / `REGISTRATION_FAILED` (409), `RATE_LIMITED` (429), `CHAT_BUSY` / `STREAM_BUSY` / `SERVICE_UNAVAILABLE` (503).

## External MCP spending limits

External MCP clients can set a first cart limit or tighten it. An add that attempts to raise the saved or active cap returns BUDGET_EXCEEDED without a cart change. Search and menu results respect the saved ceiling. Clearing the basket restores the saved default. Use the authenticated app to change a spending limit.
