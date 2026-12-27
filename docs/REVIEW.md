# Twiggy Genie — Reviewer & Demo Guide

> Archive files referenced by name are omitted from this public checkout. See the [review inventory](SOURCE_REVIEW.md) for current source comparisons.

> **Owner / Maintainer:** Suyash

## Three-line description

Twiggy Genie helps people find meals in English, Hindi or Hinglish, share a basket and approve simulated orders.
React and TypeScript connect to nine MCP tools. PostgreSQL transactions and server checks enforce budgets, dietary restrictions and checkout approvals.
Next, improve suggestions when a city has no matching dish and retest those cases with Gemini.

## Start the hosted demo

[Open Twiggy Genie](https://twiggy-genie-suyas56.onrender.com) and choose **Try Genie — Demo account**. Allow a minute for the free service to wake up. Ask for a vegetarian Mysore Masala Dosa under INR 300 without peanuts. Expand **Genie's Activity**, inspect the matched restaurant and review the basket before confirming. Orders are simulated.

The [verification log](VERIFICATION.md#group-checkout-refresh) separates hosted checks from local results. The keyless evaluation passed 33 of 40 cases. Seven had no matching dish in the requested city and still count as misses. See [source provenance](PROVENANCE.md) and the [review inventory](SOURCE_REVIEW.md) for shared code and pending reads.

## Automated demonstration

On Windows x64 run `$env:GENIE_DEMO_DB_PORT='58483'; npm.cmd run review:windows` from the project root. On another platform use Node 24 with generated Prisma client, project dependencies and an isolated non-5432 loopback `TEST_DATABASE_URL`, then run `npm run review:mcp`.

The [demonstration](../evals/reviewer.ts) listens on a temporary loopback port. It executes actual simulated shopping requests, including the two explicit approval calls of a test client. Use the chat walkthrough below to inspect human consent separately.

| Step | What the reviewer can verify |
|---|---|
| 1 | The service and database respond, two independent accounts authenticate and nine tools are discoverable. |
| 2 | Restaurant descriptions stay out of search. An item containing a restricted allergen leaves the basket empty. |
| 3 | A rejected quantity increase preserves the original ₹272 line. The other account has an empty basket. |
| 4 | At ₹2,176 the first approval creates no order. The second creates one. Another user cannot approve it, and replay creates no duplicate. |
| 5 | Only the buyer can track the order. The buyer cancels before dispatch. The test schema is removed. |

This demonstration is separate from the 40 supplied tasks. See the [source review](SUBMISSION_REVIEW.md) before making an authorship claim.

## Reproduce the local results

From the project root in PowerShell on Windows x64 with Node 24, run each command after the previous one finishes.

```powershell
$env:GENIE_DEMO_DB_PORT='58483'
npm.cmd run demo:windows -- --verify
node scripts/check-local-report.mjs
node scripts/check-availability.mjs
```

Open `.local/local-eval.html` and select **Misses**. The report checker validates the list of supplied tasks, tool names, counts, summary arithmetic and HTML against the JSON. It reuses the report renderer and cannot certify authorship or independently grade a model. The availability script reads the original inventory, including closed restaurants. It explains why a follow-up asking for dosa in Delhi cannot produce a matching card. All misses count.

For a code walkthrough, open [the shared stream lifecycle](../server/streams/subscription.ts) alongside [the blocked-read test](../tests/group-checkout.integration.ts). The test logs out while the database read is waiting. The server rechecks the session before sending the order. Then open [the provider regression](../tests/genie-intent.integration.ts) and show how chat handles a price that disagrees with the displayed options.

## Five-Minute Demonstration

1. **Start locally:** Follow [README.md](../README.md) (`Start-Genie.cmd` or `npm run demo:windows`), open **http://127.0.0.1:3197**, and click **Try Genie — Demo account**.
2. **Constrained discovery & trace:** Ask **`Find a spicy vegetarian Mysore Masala Dosa without peanuts under INR 300, within 30 minutes`**. Open **Genie's Activity** to inspect the real MCP `search_restaurants` call, price, and simulated ETA.
3. **Ambiguity, edits & bill split:** Ask **`Make it two`** on an empty basket (should ask which dish). Add a dish, increase quantity, expand **Delivery, allergens & bill split**, pick 3 people, and confirm integer shares sum exactly to the server total. Lower the budget and verify blocked writes leave the prior basket unchanged.
4. **Explicit consent & safety:** Click **Review order**. Reply **`yes?`** or **`Yes, but remove the dosa`** — verify zero orders placed. Re-review and approve only through the active prompt. Test **`> ₹2,000`** to see two separate approval prompts.
5. **Orders & Group Ordering:** Open **Orders** to watch live simulated lifecycle SSE updates. Open **Group orders**, create a session, and redeem the `/groups/join#<token>` invite link in a second browser session on the same machine.
6. **Standalone MCP SDK check:** While the demo is listening on port `3197`, run:
   ```bash
   node scripts/check-mcp.mjs
   ```
   Verifies all 9 tools, two-account isolation, and a ₹272 single-approval preview via the official MCP SDK without placing an order.

## Code Inspection Map

| Area | Key Paths |
|---|---|
| Auth, sessions, CSRF & isolation | `server/auth.ts`, `server/credentials.ts`, `server/app.ts`, `prisma/schema.prisma` |
| Commerce, ETA & lifecycle simulator | `server/commerce/catalogue.ts`, `cart.ts`, `checkout.ts`, `lifecycle.ts`, `orders.ts`, `order-events.ts` |
| MCP endpoint & 9 typed tools | `server/mcp/transport.ts`, `tools.ts`, `client.ts`, `shared/mcp.ts`, `scripts/check-mcp.mjs` |
| Genie host, Gemini v2 & local planner | `server/genie/service.ts`, `gemini.ts`, `local.ts`, `prompt.ts`, `intent.ts`, `language.ts`, `state.ts` |
| Guardrails & prompt-injection allowlist | `server/domain/ordering/`, `shared/allergens.ts`, `server/genie/shopping.ts`, `tests/policy.test.ts` |
| Group ordering & privacy masking | `server/group/*`, `shared/group.ts`, `web/src/components/groups/*` |
| Context & voice | `server/context/*`, `web/src/voice/*`, `web/src/utils/split.ts` |
| Evaluations & saved evidence | `evals/*`, [VERIFICATION.md](VERIFICATION.md), gemini-report.md (archive file `gemini-report.md`), local-eval.json (archive file `local-eval.json`) |

## Items Requiring Independent Verification

- Public HTTPS URL, uptime, reverse proxy SSE buffering (`X-Accel-Buffering: no`), and production secrets.
- Competition eligibility, solo-work rules, repository commit history, and attribution ([PROVENANCE.md](PROVENANCE.md)).
- Real microphone dictation, audible TTS playback, cross-device group invites, and optional `WEATHER_ENABLED=true` eligibility.

## Demonstrate a failed search and recovery

Ask for two saffron moon dumplings with a total budget of INR 300. When there is no eligible match, use **Show alternatives**. Inspect the unit prices, verify that two portions stay within the cap and check that the cart is unchanged. The scripted integration test checks this path without using a real provider. Gemini wording can vary.

For the checkout walkthrough, explain why a rejected edit preserves approval but clearing and rebuilding an identical basket invalidates it. The first leaves the revision unchanged. The second changes the revision even though the final price matches. See [checkout](../server/commerce/checkout.ts) and the [MCP scenarios](../tests/mcp.integration.ts).

External MCP clients can set a first cart limit or tighten it. An add that attempts to raise the saved or active cap returns BUDGET_EXCEEDED without a cart change. Search and menu results respect the saved ceiling. Clearing the basket restores the saved default. Use the authenticated app to change a spending limit.
