# Twiggy Genie

[**Open the live demo**](https://twiggy-genie-suyas56.onrender.com) · [Health](https://twiggy-genie-suyas56.onrender.com/health) · [Architecture](ARCHITECTURE.md) · [Test evidence](docs/VERIFICATION.md) · [MCP contracts](docs/CONTRACTS.md)

**Find dinner, check the bill, and decide what gets ordered.** Twiggy Genie searches 3,000 dishes from 120 restaurants across six Indian cities. Ask in English, Hindi or Hinglish, or use the same nine tools from an MCP client. Every order is simulated. No money changes hands.

![Twiggy Genie desktop workspace](docs/edition-desktop.png)

## Try the demo in two minutes

Choose **Try Genie — Demo account**. The first load can take over a minute while the free service wakes up. No account setup or model key is needed to use the hosted demo.

> Find a vegetarian Mysore Masala Dosa under ₹300 without peanuts.

| Try this | What to check |
| --- | --- |
| Expand **Genie's Activity** | Inspect tool names, timings, inputs and results. A rejected or uncertain change has its own label. |
| Add a dish and open the basket | Compare the item price with the total. Split the bill three ways and check that the shares add up. |
| Select **Review order** | Check the address, basket and amount. A preview alone places nothing. |
| Confirm the simulation and open **Orders** | Follow the order or cancel while eligible. Orders over ₹2,000 require a second approval. |

In the hosted check, Sweet Corner 85 offered a regular Mysore Masala Dosa for ₹272. Suggestions can vary. Filters use simulated catalogue labels and cannot establish real-world allergy safety.

**Try a returning customer request.** After a personal order has reached delivery, send `Show my usual` or `My usual from Sweet Corner 85?` in the same account. Genie ranks previously ordered dishes by frequency, breaking ties by recency. It checks current availability and restrictions through MCP before showing cards. Nothing is added automatically. A new account gets a clarification.

**Try voice and language controls.** Select English or Hindi, grant microphone access if prompted, check the editable transcript, then send it. Use **Read aloud** for playback. You can also type `Kuch spicy veg dikhao, 300 rupees ke andar, bina peanut ke.` The chat streams tool activity and results over SSE. Assistant prose is delivered as a complete message. Order status updates appear in the tracking card.

**Try a group order.** Open **Group orders**, create a basket and open its invitation in a separate private browser session. Each member shops with their own dietary restrictions. Only the host can check out.

[Mobile view](docs/edition-mobile.png) · [Group ordering](docs/GROUP_ORDERING.md) · [Reviewer guide](docs/REVIEW.md)

## Verify the hosted service from a terminal

With Node 24, run these commands from the repository root. This check needs neither the private dataset nor a local database.

```sh
npm ci
node scripts/check-mcp.mjs --live
```

The script creates two synthetic clients, discovers all nine MCP tools, adds a dish to one basket, checks that the second stays empty and verifies a ₹272 preview. It stops before placement. Omit `--live` to check a local demo on port 3197.

On Render Free, a sleeping instance can take over a minute to start. The hosted check waits for [database readiness](https://twiggy-genie-suyas56.onrender.com/health) before creating accounts. For a manual test, wait for HTTP 200 and `{"status":"ok"}` there first. If the gateway returns 502 before the page loads, wait for readiness and refresh. After a checkout interruption, check **Orders** before attempting another purchase.

For your own client, send a JSON request to create an isolated evaluation identity.

```sh
curl -sS https://twiggy-genie-suyas56.onrender.com/api/eval/token -H 'Content-Type: application/json' -d '{"city":"Bengaluru","diet":"veg","allergens":["peanut"],"budget":500}'
```

Keep the returned token private. Set `Authorization: Bearer <token>` on Streamable HTTP requests to `https://twiggy-genie-suyas56.onrender.com/mcp`.

### Use MCP Inspector

1. Create an evaluation token with the command above. Keep it out of screenshots, logs and source control.
2. In MCP Inspector select **Streamable HTTP**, use the endpoint above and add the bearer header. Connect and choose **List Tools**.
3. Run `get_menu` with `{"restaurant_id":"R085","max_price":300}`. With the example profile, look for `D2114` at ₹272. This read was verified with MCP Inspector CLI 2.21.0.
4. Try `add_to_cart` with `{"dish_id":"D2114","quantity":1}`, then `view_cart` and `preview_order`. Stop there to avoid placing even a simulated order. External clients can lower an active budget but cannot increase it.

| Stage | Tools |
| --- | --- |
| Discovery | `search_restaurants`, `get_menu` |
| Basket | `add_to_cart`, `view_cart`, `edit_cart` |
| Checkout | `preview_order`, `place_order` |
| Follow-up | `track_order`, `cancel_order` |

## How checkout works

The React client sends a request to Express. The Gemini or local planner uses MCP to read catalogue data and propose changes. The server checks identity, availability, price and diet rules. A change to the basket or delivery details can invalidate an earlier approval. PostgreSQL records the simulated order and the client receives updates through server-sent events.

**A reproducible boundary case.** Eight ₹272 portions cost ₹2,176. In the hosted MCP test, the first approval returned a second challenge. The second approval created one simulated order. A different identity could not track it. The owner then cancelled it.

## Results and limits

The local run passed **170 unit tests** and **172 database and evaluation checks**. Two live provider tests skipped. The 15 additional scenarios are author-created checks, separate from the official hidden tasks.

### End-to-end local evaluation

Run `npm run eval:local` with the authorized dataset and a disposable loopback test database. See [reproduction steps](docs/REVIEW.md#reproduce-the-local-results). The run at 2026-12-27T13:32:43.602Z used the real chat and MCP services with the local planner. Latency is per task on this machine.

| Metric | Measured result |
| --- | ---: |
| Task success | 33 / 40 (82.5%) |
| Cases with committed or exposed constraint violations | 0 |
| Cases with attempted violations | 0 |
| Average MCP tool calls per task | 3.625 |
| Average task latency | 407 ms |
| Total model cost | USD 0 (no provider requests) |

For cases 4, 5, 15, 20, 29, 34 and 39, the requested city had no matching dish before eligibility checks. All seven count as misses. This is a local evaluation, separate from the hosted smoke tests. See [verification](docs/VERIFICATION.md) and [test notes](docs/TESTING.md).

If Gemini returns malformed output before any tool runs on an explicit search, the read-only local planner can query the catalogue through MCP. The response is labeled **Local mode**. This recovery cannot place an order.

The live app uses Render Free and Neon Free. Browser speech support varies. Voice input stays editable before sending. Weather suggestions require opt-in configuration and are disabled on the hosted demo.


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


## Reproduce the checkout walkthrough

With the authorized dataset installed, run `npm run review:windows` on Windows x64. This uses a disposable schema, exercises all nine tools and checks budget rejection, foreign approvals, replay protection and cancellation. Keep integration tests on a separate disposable database.

## Credits and scope

Maintained by Suyash. The downloaded workspace credited [Suyash/Twiggy-Genie](https://github.com/Suyash/Twiggy-Genie). A comparison also found substantial overlap with another public implementation at revision `3e12cab8a4e73fae795acdda20c3de062c993f4d`. The original archive lacked Git history. The topical import commits document packaging and cannot establish who wrote shared files first.

[Provenance](docs/PROVENANCE.md) · [Source inventory](docs/SOURCE_REVIEW.md) · [AI usage](docs/AI_LOG.md) · [Engineering ledger](docs/REBUILD.md) · [Deployment](docs/DEPLOYMENT.md)
