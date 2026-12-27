# Twiggy Genie

[**Launch the live app**](https://twiggy-genie-suyas56.onrender.com/) · [Service health](https://twiggy-genie-suyas56.onrender.com/health) · [Architecture](ARCHITECTURE.md) · [Reviewer guide](docs/REVIEW.md) · [Test results](docs/VERIFICATION.md)

Twiggy Genie turns a meal request into a basket you can inspect, edit and approve. Ask in English, Hindi or Hinglish, or connect an MCP client to the same ordering service. The catalogue covers **3,000 dishes from 120 restaurants across six Indian cities**.

**Deployed on Render with Neon PostgreSQL.** All orders are simulated. No payment or delivery takes place.

![Twiggy Genie desktop chat with dish suggestions and a live basket](docs/edition-desktop.png)

## Try an order in two minutes

Open the [live app](https://twiggy-genie-suyas56.onrender.com/) and select **Try Genie — Demo account**. You can use the hosted demo without a password, API key or local setup.

> Find something spicy and vegetarian under ₹300, without peanuts, that arrives within 30 minutes.

1. **Inspect the search.** Expand **Genie’s Activity**. Compare the tool inputs and results with the prices and estimated delivery times on the dish cards.
2. **Edit the basket.** Add a dish, then ask “Make it two.” If the total exceeds the active budget, check that the original basket stays intact.
3. **Split the bill.** Open **Delivery, allergens & bill split** and select three people. A ₹272 basket splits into ₹91, ₹91 and ₹90.
4. **Review before ordering.** Select **Review order** and check the items, address and total. A preview alone places nothing. Orders above ₹2,000 require two separate approvals.
5. **Track the simulation.** Confirm the order and open **Orders**. Follow the live status card or cancel before dispatch.

The catalogue uses simulated allergen labels. It cannot establish real-world allergy safety.

> **First visit:** The free Render instance can take over a minute to wake up. If the gateway returns 502, wait for the [health endpoint](https://twiggy-genie-suyas56.onrender.com/health) to show `{"status":"ok"}` and refresh. If checkout was interrupted, check **Orders** before trying again.

## More ways to order

| Feature | Try it |
| --- | --- |
| Hinglish | “Kuch spicy veg dikhao, 300 rupees ke andar, bina peanut ke.” |
| Alternatives | Ask for two saffron moon dumplings under ₹300. If there is no match, send “Show alternatives.” Choose a replacement yourself. |
| Order history | After a personal order reaches delivery, ask “Show my usual” or “My usual from Sweet Corner 85?” Genie checks previous dishes against current availability and restrictions. |
| Group orders | Create a group and open the invitation in a separate browser profile. Members add their own items. Only the host can approve checkout. |
| Voice | Select English or Hindi, dictate a request and edit the transcript before sending. Select **Read aloud** for playback. Browser support varies. |
| Time of day | Ask “What should I eat right now?” for suggestions ranked by meal period. Weather integration is disabled on the hosted demo. |

[Mobile screenshot](docs/edition-mobile.png) · [Group ordering guide](docs/GROUP_ORDERING.md)

## How it works

The React client sends messages to an Express server. Genie uses Gemini or a local planner to select tools. Both the web agent and external MCP clients use the same authenticated commerce operations. The server derives identity from credentials, checks the catalogue and calculates prices. PostgreSQL stores carts, approvals and orders.

Tool activity and tracking updates stream over server-sent events. Assistant text arrives as a complete message. If Gemini returns malformed output before an explicit search runs, the read-only fallback can search through MCP. The interface labels this response **Local mode**.

**Why a fresh approval matters:** Clearing a basket and adding the same dish again restores the price but changes the basket version. The old confirmation is rejected. [Checkout implementation](server/commerce/checkout.ts) · [Regression tests](tests/mcp.integration.ts)

## Connect an MCP client

| Setting | Value |
| --- | --- |
| Transport | Streamable HTTP |
| Endpoint | `https://twiggy-genie-suyas56.onrender.com/mcp` |
| Authorization | `Authorization: Bearer <token>` |

### Run the hosted smoke test

With Node.js 24, run the following from the repository root. No local database or dataset is required.

```sh
npm ci
node scripts/check-mcp.mjs --live
```

The script waits for readiness, creates two isolated evaluation accounts, discovers all nine tools and verifies a ₹272 preview. It stops before placement. Omit `--live` to test the Windows demo on port 3197.

### Get a test token

Each request creates a fresh evaluation user and returns `{"token":"..."}`. Keep the token out of screenshots, logs and source control.

```sh
curl -sS https://twiggy-genie-suyas56.onrender.com/api/eval/token \
  -H 'Content-Type: application/json' \
  -d '{"city":"Bengaluru","diet":"veg","allergens":["peanut"],"budget":500}'
```

### Verify with MCP Inspector

1. Select **Streamable HTTP**, enter the endpoint and add the bearer header above. Connect and select **List Tools**.
2. Call `get_menu` with `{"restaurant_id":"R085","max_price":300}`. MCP Inspector CLI 2.21.0 returned dish `D2114` at ₹272 for the example profile.
3. Call `add_to_cart` with `{"dish_id":"D2114","quantity":1}`, then `view_cart` and `preview_order`. External clients can tighten an existing spending limit but cannot raise it.
4. Stop at the preview unless you intend to simulate an order. For an approved checkout, pass the current `confirmation_id` to `place_order`. If a second challenge is returned, collect a new approval before using its ID.

| Stage | Tools |
| --- | --- |
| Discovery | `search_restaurants`, `get_menu` |
| Basket | `add_to_cart`, `view_cart`, `edit_cart` |
| Checkout | `preview_order`, `place_order` |
| Tracking | `track_order`, `cancel_order` |

[API and MCP contracts](docs/CONTRACTS.md) · [Hosted verification](docs/VERIFICATION.md)

## Evaluation results

The 27 December 2026 run used the local planner, real chat and MCP services, and a disposable PostgreSQL database. Timing reflects the test machine. This run did not call Gemini.

| Metric | Result |
| --- | ---: |
| Successful tasks | **33 / 40 (82.5%)** |
| Cases with committed or exposed constraint violations | 0 |
| Cases with attempted violations | 0 |
| Average MCP tool calls per task | 3.625 |
| Average latency per task | 407 ms |
| Total model cost | USD 0 |

Cases 4, 5, 15, 20, 29, 34 and 39 had no matching dish in the requested city, even before eligibility checks. All seven count as misses.

The latest verification passed **170 unit tests** and **172 database and evaluation checks**. Two optional live provider checks were skipped. The 15 additional MCP scenarios are independent regression tests. Official hidden-test results are unknown.

[Reproduction steps](docs/REVIEW.md#reproduce-the-local-results) · [Testing notes](docs/TESTING.md)

## Run locally

Use the authorized catalogue files under `data/twiggy_genie_v1/`. The repository excludes the dataset, credentials and local databases.

```text
data/twiggy_genie_v1/
  restaurants.json
  dishes.json
  intents.json
```

### Windows x64

Run `Start-Genie.cmd` or `npm run demo:windows`. The launcher prepares Node.js 24 if needed, installs dependencies, starts embedded PostgreSQL, applies migrations, verifies the catalogue and builds the app. Open [localhost:3197](http://127.0.0.1:3197) and choose **Try Genie — Demo account**.

Stop with `Ctrl+C`. If port 58479 is busy, set `$env:GENIE_DEMO_DB_PORT='58483'` in PowerShell before launch. With the demo stopped, run `npm run demo:windows -- --verify` for the full local suite or `npm run review:windows` for the checkout walkthrough.

### Node.js 24 and PostgreSQL

Copy [.env.example](.env.example) to `.env.local`. Set `DATABASE_URL`, `APP_ORIGIN` and a separate disposable `TEST_DATABASE_URL`. Use `DATABASE_URL_UNPOOLED` for migrations only. Leave the optional server-side `GOOGLE_GENERATIVE_AI_API_KEY` unset for keyless local mode.

```sh
npm ci
npm --prefix web ci
npm run build:prod
npm run db:migrate
npm run db:seed
npm run db:verify-seed
HOST=127.0.0.1 APP_ORIGIN=http://127.0.0.1:3000 npm start -- --serve-ui
```

### Verification commands

| Command | Purpose |
| --- | --- |
| `npm run verify` | Build, type-check and run unit tests |
| `npm run verify:db` | Run integration and evaluation checks on disposable PostgreSQL |
| `npm run eval:local` | Evaluate all 40 supplied tasks without model calls |
| `node scripts/check-local-report.mjs` | Check the saved report against the supplied cases |
| `node scripts/check-availability.mjs` | Inspect catalogue coverage for the seven misses |
| `npm run eval -- --mode full --run <name>` | Run the optional Gemini evaluation using provider quota |
| `npm run audit:data` | Check dataset integrity |

For hosting, see the [deployment guide](docs/DEPLOYMENT.md) and [Dockerfile](Dockerfile). Keep `.env.local`, `.local/` and the catalogue out of Git and container images.

## Project history and AI use

Maintained by Suyash. This edition began from a downloaded workspace without Git history. The [source and asset credits](docs/PROVENANCE.md) document the original project and shared code. See the [AI usage log](docs/AI_LOG.md), [source inventory](docs/SOURCE_REVIEW.md) and [engineering notes](docs/REBUILD.md) for the work on this edition.
