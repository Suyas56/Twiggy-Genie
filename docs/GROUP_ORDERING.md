# Group Ordering Architecture

> Archive files referenced by name are omitted from this public checkout. See the [review inventory](SOURCE_REVIEW.md) for current source comparisons.

> **Owner / Maintainer:** Suyash | **Status:** Fully implemented locally (database, REST API, SSE, and React UI).  
> Implemented across `prisma/migrations/20261222130000–150000_*`, `shared/group.ts`, `server/group/{service,basket,checkout,events,menu,transaction}.ts`, and `web/src/components/groups/*`.

## 1. End-to-End Flow

1. An authenticated **host** (`UserKind = account`) creates a `GroupOrderSession` pinned to one open restaurant (optional display name and whole-INR group budget).
2. The host issues a rotated **256-bit invitation link** using a URL fragment (`/groups/join#<token>`). Only its SHA-256 hex digest is stored in `GroupInvitation`.
3. Invited friends sign into their own Twiggy accounts. The browser extracts the fragment token, immediately strips it from history (`history.replaceState(null, '', '/')`), keeps it in React memory, and redeems it via `POST /api/groups/join`.
4. Each active member browses the group restaurant via the **cross-city** `GET /api/groups/:id/menu` and manages **only their own** `GroupCartItem` rows — validated against their own diet/allergens/budget plus the group budget.
5. Incompatible items show exact reasons **only to their owner**; other members see a generic privacy-safe `NEEDS_ATTENTION` badge.
6. The host runs preview & checkout (`GroupCheckoutConfirmation`), reusing personal checkout primitives including **`> ₹2,000` two-stage approval** (5-min TTL). Placement writes one immutable `Order` (`group_id` set, `cart_id` null) and trigger-protected `GroupOrderContribution` rows.
7. Members receive live updates via `GET /api/groups/:id/events` SSE without ever seeing the host's delivery address or another member's private profile.

## 2. Data Model (6 Additive Models, 3 Migrations)

| Migration | Models Added / Updated |
|---|---|
| `20261222130000_group_ordering_foundation` | `GroupOrderSession`, `GroupMembership`, `GroupInvitation` (partial unique single `HOST` index, `HOST` must be `ACTIVE`) |
| `20261222140000_group_ordering_basket` | `GroupCartItem` (composite FKs enforcing active membership & single restaurant; qty 1–99 per member) |
| `20261222150000_group_ordering_checkout` | `Order.group_id` (unique + XOR `cart_id` check), widened `OrderItem.quantity` (`1–990`), `GroupCheckoutConfirmation`, trigger-protected immutable `GroupOrderContribution` |

## 3. Security, Privacy & Concurrency Guarantees

- **Real accounts only:** Evaluation bearer tokens are rejected (`401`). All writes require `X-Twiggy-CSRF: 1` and exact `Origin`.
- **Defaults:** Max `10` active members/group, max `3` active groups/host, `24 h` group & invitation TTL.
- **Rejoin policy:** `LEFT` members may rejoin with a valid invitation; `REMOVED` members are permanently blocked (`403`). Leaving or removal atomically deletes the member's pending items.
- **Deadlock-free canonical lock order (`withMultiUserAndGroupWrite`):**
  1. Sorted user advisory locks (`pg_advisory_xact_lock`)
  2. Group advisory lock
  3. Catalogue `FOR SHARE OF r, d` row locks
  4. Order row lock (`FOR NO KEY UPDATE`) for lifecycle mutations
- **Deadline recheck:** Group and confirmation expiries are rechecked *after* validation and lock acquisition before issuing stage 2 or placing an order.
- **Privacy allowlists:** Never expose emails, password hashes, coordinates, exact diets/allergens of others, or raw invitation tokens outside issuance. Host `address` is omitted from `GET /api/groups/:id/order` for participants.
- **Preference isolation:** Completed group orders are excluded from personal preference memory (`group_id: null`).
- **Live SSE (`GET /api/groups/:id/events`):** Shared capacity limits (`4`/account, `64` global), `10 s` heartbeats, `120 s` lifetime cap, `X-Accel-Buffering: no`, clean shutdown drain.

## 4. Frontend Components (`web/src/components/groups/`)

- `GroupOrdersView.tsx` — List, create, join entry point
- `GroupCreateForm.tsx` — Restaurant selection, optional name & budget
- `GroupJoinCard.tsx` — Fragment invite redemption with explicit **Join group** click
- `GroupWorkspace.tsx` — Cross-city menu, collaborative basket, masked warnings, `busyRef` double-click guard, host preview/checkout/cancel, live tracking
- `web/src/api/group-client.ts` & `group-stream.ts` — Typed REST & `GroupStreamManager` SSE client
- `web/src/utils/group-invite.ts` — Strict 43-char URL-safe 256-bit fragment parser

## 5. Automated Verification

Covered by `tests/group.test.ts`, `tests/group-frontend.test.ts`, `tests/group.integration.ts`, `tests/group-basket.integration.ts`, and `tests/group-checkout.integration.ts` (all passing in saved integration-results.txt (archive file `integration-results.txt`) and unit-results.txt (archive file `unit-results.txt`)).
