# Twiggy Genie

[**Open the live demo**](https://twiggy-genie-suyas56.onrender.com) · [Service health](https://twiggy-genie-suyas56.onrender.com/health)

Select **Try Genie — Demo account**. Ask for a vegetarian Mysore Masala Dosa under ₹300 without peanuts. The free service may take a minute to start after inactivity. All orders are simulations.

This repository imports an existing workspace in topical batches for review. Import commits do not reconstruct the original development timeline. See the [source comparison](docs/SOURCE_REVIEW.md), [attribution](docs/PROVENANCE.md) and [AI usage log](docs/AI_LOG.md).

Order simulated meals across six Indian cities from any MCP-compatible AI assistant or from Genie's streaming web app. Compare dishes, edit a personal or collaborative group basket, split the bill, review allergens and delivery ETA, approve orders explicitly, and watch simulated delivery updates live. **No real payments or deliveries occur.**

> **Owner / Maintainer:** Suyash · **Status:** Public demo verified on Render with Neon PostgreSQL.  
> **Attribution:** Derived from a local copy whose original README credits [`Suyash/Twiggy-Genie`](https://github.com/Suyash/Twiggy-Genie). See [PROVENANCE.md](docs/PROVENANCE.md) before public submission.

![Twiggy Genie desktop workspace](docs/edition-desktop.png)

## Quick Links

[Architecture](ARCHITECTURE.md) · [Verification](docs/VERIFICATION.md) · [AI Usage Log](docs/AI_LOG.md) · [Review Guide](docs/REVIEW.md) · [Contracts](docs/CONTRACTS.md) · [Deployment](docs/DEPLOYMENT.md)

## Local review

For a five-step automated demonstration on Windows x64, open PowerShell in this directory and run

```powershell
$env:GENIE_DEMO_DB_PORT='58483'
npm.cmd run review:windows
```

The command uses the original local dataset, a disposable PostgreSQL schema and two synthetic accounts. It exercises all nine tools over HTTP, including a simulated ₹2,176 order, replay prevention and cancellation. The schema is removed on exit. No model key is required. See the [walkthrough](docs/REVIEW.md) and [manual review ledger](docs/REBUILD.md).

See the [nine-repository review](docs/SUBMISSION_REVIEW.md) for unresolved source overlap and evidence history before submission. The table below describes earlier saved runs. See [verification](docs/VERIFICATION.md) for the new run.

In keyless chat, try a search with several eligible dishes. When another displayed option costs less or arrives sooner, Genie compares its total price for the requested quantity and its delivery ETA against option 1. This leaves the basket unchanged.

Run `npm run test:review` on Node 24 for offline policy and report checks. After a successful local evaluation, open `.local/local-eval.html` and select **Misses** or **Policy findings**. Expand a case to inspect its ordered MCP calls and reasons.

## Local verification

The latest recorded full local evaluation passed 33 of 40 supplied cases with zero unsafe outcomes. The seven misses had no matching dish in the requested city. All cases remain in the denominator. The separate live Gemini smoke checks do not measure performance on all 40 cases.

The local suite passed 163 unit tests and 154 database and evaluation checks. Two optional live tests ran separately. See [reproduction commands and limitations](docs/VERIFICATION.md).

## What Makes This Build Stand Out

1. **Zero-Trust Loopback MCP Boundary:** Genie executes shopping actions through the exact same `/mcp` Streamable HTTP endpoint external clients use (`server/genie/mcp.ts`), minting a short-lived 90-second digest-only bearer token per turn.
2. **Cryptographic Checkout & Two-Stage Approval:** Confirmations bind PostgreSQL `xmin` row versions, cart version, profile revision, and delivery point into a SHA-256 snapshot digest with a 5-minute TTL. Orders above **₹2,000** require two separate user approvals (`parent_digest` chain). Replaying a final credential returns `409 PREVIEW_USED` with only the owned `order_id`.
3. **Dual-Engine Agent (Gemini v2 + Keyless Local Mode):** Runs a policy-gated `gemini-3.5-flash-lite` tool loop when `GOOGLE_GENERATIVE_AI_API_KEY` is set, or a fast `$0` local planner (`server/genie/local.ts`) with zero provider dependency.
4. **Full Multi-Account Group Ordering:** Privacy-preserving shared sessions with `/groups/join#<token>` URL-fragment invites, cross-city menus, per-member diet/allergen checks (`NEEDS_ATTENTION` masking), sorted multi-user advisory locks, live group SSE, and host-only 2-stage checkout.
5. **Multilingual + Voice + Bill Split + Context:** Supports English, Roman Hinglish, and Devanagari Hindi (`०–९` numerals, matra-safe parsing, `hi-IN` TTS), browser-native voice controls (never auto-submitting safety phrases), integer-rupee bill splitting (`web/src/utils/split.ts`), preference memory, live SSE order tracking, and `Asia/Kolkata` + opt-in Open-Meteo context.

## Start on Windows x64 (One-Click Demo)

Requires the three authorized dataset JSON files in `data/twiggy_genie_v1/` (`restaurants.json`, `dishes.json`, `intents.json`).

1. Double-click **`Start-Genie.cmd`** or run `npm run demo:windows` from the project root.
2. First run downloads Node 24 (if host Node < 24), an embedded PostgreSQL binary into ignored `.local/`, installs dependencies, runs migrations, seeds and verifies the 120 restaurants / 3,000 dishes, and builds the app.
3. Open **http://127.0.0.1:3197** and click **Try Genie — Demo account** (no password or API key needed).
4. Press `Ctrl+C` in the terminal to stop. To run all automated DB tests and local evals with the demo stopped: `npm run demo:windows -- --verify`.

If the default database port 58479 is busy, set `$env:GENIE_DEMO_DB_PORT='58483'` in PowerShell before launching or verifying. Choose an unused local port above 1023 excluding 5432.

> Never deploy or share `.local/`, `demo-password`, or the embedded demo database.

## Standard Local & Hosted Setup (Node 24 + PostgreSQL)

1. Copy `.env.example` to ignored `.env.local` and configure `DATABASE_URL`, optional `DATABASE_URL_UNPOOLED` (for migrations), separate `TEST_DATABASE_URL`, and `APP_ORIGIN` (no trailing slash).
2. Keep `GOOGLE_GENERATIVE_AI_API_KEY` server-side only (optional; omit for keyless local mode). Keep `WEATHER_ENABLED=false` unless Open-Meteo license eligibility is confirmed.
3. Keep `data/twiggy_genie_v1/{restaurants,dishes,intents}.json` local and ignored by Git/Docker.

```bash
npm ci
npm --prefix web ci
npm run build:prod
npm run db:migrate
npm run db:seed
npm run db:verify-seed
HOST=127.0.0.1 APP_ORIGIN=http://127.0.0.1:3000 npm start -- --serve-ui
```

For production deployments use `NODE_ENV=production`, HTTPS `APP_ORIGIN`, `TRUST_PROXY_HOPS=1` (when behind one trusted proxy), managed PostgreSQL, and the multi-stage [`Dockerfile`](Dockerfile). See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Two-Minute Walkthrough

1. Ask **`Find a dosa under 400`**, open **Genie's Activity** tool trace, then ask **`Which one is cheapest?`**.
2. Say **`Add the first one`**, then **`Make it two`**. Verify whole-cart budget vs. per-dish filter scopes.
3. Expand **Delivery, allergens & bill split** in the basket and choose 3 people. Confirm shares sum to the exact server total.
4. Click **Review order**. Try **`yes?`** or **`yes, अभी नहीं`** — neither authorizes placement. Approve only via the active checkout prompt. Orders above **₹2,000** require a second separate approval.
5. Open **Orders** for live simulated lifecycle tracking (`PLACED` → `ACCEPTED` → `PREPARING` → `OUT_FOR_DELIVERY` → `DELIVERED` or `CANCELLED`).
6. Open **Group orders** to create a shared session and open the fragment invite link in a second browser session.
7. Try **`mujhe dosa chahiye`**, **`डोसा चाहिए`**, or **`something nice`**, and test **Explore food** sorting (fastest, highest rated, nearest).

[Mobile view](docs/edition-mobile.png)

## External MCP Client & Evaluation Token

Create an isolated synthetic evaluation user:

```bash
curl -s -X POST http://127.0.0.1:3197/api/eval/token \
  -H "Content-Type: application/json" \
  -d '{"diet":"veg","allergens":["peanut"],"city":"Bengaluru","budget":500}'
```

Use the returned `{"token":"..."}` as `Authorization: Bearer <token>` against Streamable HTTP **`/mcp`**.  
Registered tools (9 total: 8 mandatory + 1 supplementary):

- Mandatory: `search_restaurants`, `get_menu`, `add_to_cart`, `view_cart`, `preview_order`, `place_order`, `track_order`, `cancel_order`
- Supplementary: `edit_cart` (atomic quantity set, remove, clear, and same-restaurant swap)

Run the standalone official MCP SDK smoke check while the demo is listening:

```bash
node scripts/check-mcp.mjs
```

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run demo:windows` | One-click Windows x64 embedded-PG demo on `127.0.0.1:3197` |
| `npm run verify` | `build:prod` + `typecheck` + unit tests (`npm test`) |
| `npm run verify:db` | Integration and evaluation suites (`tests/*.integration.ts` + `evals/*.test.ts`) |
| `npm run eval:local` | Run all 40 supplied cases in keyless local mode (no API cost) |
| `npm run eval -- --mode full --run <name>` | Run live Gemini eval against disposable PostgreSQL |
| `npm run audit:data` | Audit `data/twiggy_genie_v1/` integrity without modifying files |
| `npm run db:migrate` / `db:seed` / `db:verify-seed` | Prisma migration deploy, idempotent seed, and full row verification |

## Feature Status

| Area | Status | Notes |
|---|---|---|
| M1 Auth, profiles & isolation | Complete | Argon2id, SHA-256 session/bearer digests, `__Host-` cookies, CSRF, eval token endpoint |
| M2 Commerce engine | Complete | 6 cities, 120 restaurants, 3,000 dishes, single-restaurant cart, Haversine ETA, lifecycle simulator |
| M3 Remote MCP (`/mcp`) | Complete | Official TS SDK 1.32.3, stateless Streamable HTTP, 8 mandatory + `edit_cart` |
| M4 Genie conversational agent | Complete | Policy-gated Gemini v2 loop + bounded keyless local planner |
| M5 Code-enforced guardrails | Complete | Diet, allergens (fail-closed), budget ceilings, `> ₹2,000` 2-stage approval, prompt-injection allowlist |
| M6 Reproducible evaluations | Complete (local) | 33/40 local (`$0`), 32/40 Gemini (33/40 w/ Case 27 retry), 0 violations across all runs |
| G1 Streaming & tool trace | Complete | POST SSE with durable receipt recovery & expandable `ToolTrace` |
| G2 Preference memory | Complete | On-demand ranking from up to 30 completed personal orders (`group_id: null`) |
| G3 Live order tracking | Complete | Authenticated SSE (`GET /api/orders/:id/events`) + graceful shutdown drain |
| B1–B4 Bonuses | Complete (local) | Voice (`en-IN`/`hi-IN`), Hindi/Hinglish/Devanagari, multi-account group ordering, time + opt-in weather |
| Extra UX | Complete | Integer-rupee bill split, Explore page sorting, Windows one-click demo |
| Public hosting / live URL | Live | [Render demo](https://twiggy-genie-suyas56.onrender.com) with Neon PostgreSQL |
