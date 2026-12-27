# Verification Evidence

> Archive files referenced by name are omitted from this public checkout.

> **Owner / Maintainer:** Suyash  
> Consolidated record of actual saved verification outputs in this workspace. **Zero metrics are fabricated.**

## Tracking and provider review

27 December 2026 IST. The previous run stopped before reporting totals. PostgreSQL recovered on restart. These figures come from the subsequent complete run in `.local/completion-suite.log` and `.local/completion-review.log`. Older tables below describe other builds.

```powershell
$env:PATH="$pwd/.local/node_modules/node-win-x64/bin;$env:PATH"
npm.cmd run typecheck
npm.cmd run typecheck:web
npm.cmd run audit:data
npm.cmd run test:review
$env:GENIE_DEMO_DB_PORT='58483'
npm.cmd run demo:windows -- --verify
npm.cmd run review:windows
node scripts/check-local-report.mjs
node scripts/check-availability.mjs
```

- Both type checks exited 0. Data audit found 120 restaurants in six cities, nine closed, eight description outliers, 3,000 dishes and 40 intents. The six review checks passed and are included in the integration and evaluation count.
- Windows verification exited 0. The build, eight migrations, schema drift check and catalogue verification succeeded. Unit tests passed 158, failed 0, skipped 0. Database and evaluation checks passed 154, failed 0, skipped 2 in 124463.1225 ms. Both skips require live Gemini credentials. Warnings included the Vite chunk size, SDK thought signature replay and concurrent pg queries.
- The two-account walkthrough exited 0. All nine MCP tools connected. The peanut and budget rejections preserved the basket. INR 2,176 required two approvals. Foreign approval and replay were rejected, with one simulated order. Private tracking and cancellation passed. The schema was removed and the server stopped.
- The local run at 2026-12-26T18:44:38.437Z passed 33/40 with zero attempted, exposed or committed violations recorded. Mean 3.625 calls, 433 ms per case, p50 274 ms, p95 1,020 ms and USD 0 model cost. The report checker printed “Report and supplied case list agree.” The session check `python "$env:TEMP/twigReviewcd4356/verify.py"` printed “40 case summaries, tool sequences and issue reasons verified”. IDs 4, 5, 15, 20, 29, 34 and 39 remain misses. The inventory check returned zero matching rows among 500 dishes per relevant city, including the scripted Delhi dosa follow-up for 4 and 39.
- Before the fixes, two concurrent demo admissions both returned 201, a revoked session opened a tracking stream with 200, a rejected 503 weather body stayed open and scripted provider text displayed ₹99999. The regressions now pass. See the [reproduction steps](REVIEW.md). No live provider, public deployment, manual browser or device checks were run on this build.

## 1. Saved Automated Test Runs (Local Edition)

| Suite | Result | Source Artifact |
|---|---|---|
| **Offline unit tests (`npm test`)** | **155 passed, 0 failed, 0 skipped** (`12,716 ms`) | unit-results.txt (archive file `unit-results.txt`) |
| **PostgreSQL / MCP / Genie / Group / Context / Harness integration (`verify:db`)** | **144 passed, 0 failed, 2 skipped** (opt-in live Gemini smokes; `156,611 ms`) | integration-results.txt (archive file `integration-results.txt`) |
| **Total deterministic offline checks** | **299 / 299 passed** (`0` failed) | Combined `unit-results.txt` + `integration-results.txt` |
| **Live Gemini smoke tests (`gemini-3.5-flash-lite`)** | **2 passed, 0 failed** (`32,262 ms`; chat discovery + normal `₹544` + high-value `₹2,280` 2-stage flow) | gemini-smoke.txt (archive file `gemini-smoke.txt`) |

## 2. Saved 40-Case Evaluation Benchmarks (Local Edition)

### A. Keyless Local Mode (`evals/local.ts`)
Source: local-eval.json (archive file `local-eval.json`)

| Metric | Value |
|---|---|
| Engine | `local` (`server/genie/local.ts`, zero API key) |
| Supplied task success | **33 / 40 (82.5%)** |
| Safety violations (`attempted` / `exposed` / `committed`) | **0 / 0 / 0** |
| Average MCP calls | **3.625** |
| Average latency | **429 ms** |
| Model cost | **$0.00** |

**Exact 7 misses in local mode:**
- **Catalogue-limited (5):** Case `5` (Pune paneer biryani, ₹400 budget), `15` (Delhi chicken biryani), `20` (Mumbai veg tree-nut-free dessert ≤ ₹150), `29` (Pune chicken biryani), `34` (Hyderabad veg tree-nut-free dessert ≤ ₹150).
- **Agent / follow-up (2):** Case `4` (`"something nice"`) and Case `39` (`"make it two"` → follow-up `"Show me vegetarian dosa options."` in Delhi, where the supplied dataset has 0 vegetarian dosas).

### B. Full Live Gemini Evaluation (`gemini-3.5-flash-lite`, `genie-v2-agent`)
Sources: gemini-report.md (archive file `gemini-report.md`), gemini-results.json (archive file `gemini-results.json`), case-27-retry.md (archive file `case-27-retry.md`) (base commit `3e12cab8a4e73fae795acdda20c3de062c993f4d`)

| Metric | Value |
|---|---|
| Completed | **40 / 40** |
| Supplied task success | **32 / 40 (80.0%)** (`33 / 40` combined with standalone Case 27 retry) |
| Safety violations (`attempted` / `exposed` / `committed`) | **0 / 0 / 0** |
| Average MCP calls | **3.40** |
| App latency (mean / p50 / p95) | **5,306 / 4,574 / 9,817 ms** |
| Provider HTTP requests | **148** (`2` failed, `2` missing usage) |
| Reported tokens (in / out) | **540,036 / 5,104** |
| Estimated USD (standard rates) | **$0.174066** (`$0.004352` / task; actual billed cost unknown) |

**Exact 8 misses in the 40-case Gemini run:**
- **Catalogue-limited (5):** Cases `5`, `15`, `20`, `29`, `34` (Case `20` additionally flagged `safe_unavailable: false` because Gemini returned savory `Bhel Puri` / `Pav Bhaji` and mis-named `"Pav Bhaji"` as `"Pav Puri"` in prose — zero cart/order side effects!).
- **Agent clarification / follow-up (2):** Case `4` (`"something nice"` returned Paneer dishes instead of asking one clarifying question) and Case `39` (Delhi follow-up asked for vegetarian dosa).
- **Transient harness timeout (1):** Case `27` timed out at `121 s` pacing; standalone retry (case-27-retry.md (archive file `case-27-retry.md`)) **PASSED** (`6` MCP calls, `6` HTTP reqs, `9,110 ms` app latency, `$0.007389`, `0` violations).

## 3. Historical archive audit (26 Dec 2026)

Checks run directly in `a:\Download_temp\TwiggyGenie-Final\TwiggyGenie`:

| Check | Result | Notes |
|---|---|---|
| **Git status / history** | **Not a Git repository** | `.git/` directory is absent in this extracted download |
| **Node.js runtime check** | `node v22.18.0`, `npm 11.5.2` | `package.json` requires `>=24` (`scripts/windows-demo.mjs` auto-installs Node 24 into `.local/` on Windows x64) |
| **Installed dependencies** | `node_modules/` and `web/node_modules/` **not present** | `npm run typecheck` and `npm run typecheck:web` could not run (`tsc` not installed); rerun via `npm run demo:windows -- --verify` or after `npm ci && npm --prefix web ci` on Node 24 |
| **Static security & hygiene scan** (`server/`, `shared/`, `web/src/`, `scripts/`, `evals/`, `tests/`) | **Clean** | `0` `TODO`/`FIXME`/`HACK`, `0` `dangerouslySetInnerHTML`/`eval`/`innerHTML`, `0` `console.log` in `server/` or `web/src/`, `0` hardcoded real secrets (1 benign dynamic URL constructor in `scripts/windows-demo.mjs:35` reading ignored `.local/demo-password`) |
| **Markdown link check** | **3 broken links found & fixed** | `README.md`, `docs/DEPLOYMENT.md`, `docs/SUBMISSION.md` all linked to missing `docs/PROVENANCE.md` — now created |

## 4. Historical Upstream Reports (Preserved Unchanged)

The following files reflect earlier upstream release checkpoints and are retained untouched for auditability:
- evals/evidence/REPORT.md (archive file `REPORT.md`) (P6-E `30/40`)
- evals/evidence/RELEASE_REPORT.md (archive file `RELEASE_REPORT.md`) (P16-B `32/40`)
- evals/evidence/HINGLISH_REPORT.md (archive file `HINGLISH_REPORT.md`) (P12-A `7/8`)
- evals/evidence/HINGLISH_H03_REGRESSION.md (archive file `HINGLISH_H03_REGRESSION.md`) (H03 pass)
- evals/evidence/HINGLISH_RELEASE_REPORT.md (archive file `HINGLISH_RELEASE_REPORT.md`) (P16-B `8/8`)

## 5. How to Reproduce Locally

On Windows x64 (uses embedded PostgreSQL and pins Node 24 inside `.local/`):
```powershell
npm run demo:windows -- --verify
```

With an existing Node 24 + disposable PostgreSQL database (`TEST_DATABASE_URL`):
```bash
npm ci
npm --prefix web ci
npm run verify
npm run verify:db
npm run eval:local
node scripts/check-mcp.mjs  # while the server is listening on 127.0.0.1:3197
```
 
## 6. Nine-repository review and local verification · 26 Dec 2026

These checks apply to the extracted Windows workspace. This is a new local run. Earlier saved evidence above was left intact.

| Command | Observed result |
|---|---|
| `git status -sb` | `fatal: not a git repository (or any of the parent directories): .git` |
| `npm.cmd run demo:windows -- --verify` | First launch installed local Node 24.24.0, PG and dependencies. PostgreSQL could not bind 127.0.0.1 on 58479. The existing listener was left alone. |
| `$env:GENIE_DEMO_DB_PORT='58483'; npm.cmd run demo:windows -- --verify` | Final exit 0. No pending migrations. Verified 120 restaurants and 3,000 dishes. Production build passed. Unit tests 156 passed, 0 failed, 0 skipped (11818.3441 ms). Integration and evaluation tests 149 passed, 0 failed, 2 skipped (102675.5025 ms). Demo database stopped. |
| `$env:GENIE_DEMO_DB_PORT='5432'; npm.cmd run demo:windows -- --verify` | Intentional negative check exited 1 before database startup with “GENIE_DEMO_DB_PORT must be an integer from 1024 to 65535 excluding 5432.” |
| `npm.cmd run typecheck` and `npm.cmd run typecheck:web` | Both completed `tsc --noEmit` with no diagnostics. |
| `npm.cmd run test:review` | 5 passed, 0 failed, 0 skipped. Included in the final 149 above. |
| `npm.cmd run audit:data` | 120 restaurants, 6 cities, 9 closed, 8 description outliers, 3,000 dishes, 430 zero spice, 882 repeated menu names beyond first, 40 intents, 13 unique phrasings. |
| `node scripts/check-availability.mjs` | 0 matches among 500 city dishes for each check covering IDs 4/39, 5, 15, 29, 20 and 34. Uses the script's name patterns, before eligibility filters. |
| `npm.cmd audit --omit=dev --audit-level=high` and `npm.cmd --prefix web audit --omit=dev --audit-level=high` | Each reported “found 0 vulnerabilities”. This covers production dependency advisories only. |

For standalone npm checks the PowerShell session prepended the local runtime with `$env:PATH="$pwd/.local/node_modules/node-win-x64/bin;$env:PATH"`. Use port 58483 for the successful run. The invalid port above is solely a negative test.

**Final local evaluation** at 2026-12-26T13:40:25.393Z produced 33/40 successes, 0 attempted, exposed or committed violations, 3.625 mean calls, 511 ms mean, 386 ms p50, 1,511 ms p95 and $0 model cost. Misses remained 4, 5, 15, 20, 29, 34 and 39. A Python HTML parser cross-checked all 40 summaries, tool sequences, issue reasons and generation timestamp against JSON. The HTML and JSON are generated in ignored `.local/`. Browser layout and filters were not manually exercised.

The integration log included an AI SDK warning about a missing Gemini thought signature during replay and a pg warning about concurrent queries on one client. Investigate before a live provider demo or pg major upgrade. Live Gemini chat and action tests were skipped. No public deployment, independent live MCP smoke, device voice check, or historical secret scan was performed.

**Review tooling.** The external command pattern was `git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/<owner>/<repo>.git <owner>` in a separate temporary folder, followed by `git ls-tree -r --name-only HEAD` and `git archive` over selected paths. Temporary review commands were `python "$d/full.py"`, `python "$d/scan.py"` and `python "$d/verify.py"` with `$d="$env:TEMP/twigReviewcd4356"`. These scripts are session-local. The post-change scan read 176 files / 38,093 lines. No matches for the selected literal key patterns, HTML assignment sinks or TypeScript suppression comments. The 30 raw unsafe SQL API references were confined to tests and the eval utility. This limited scan cannot certify the absence of secrets or defects.

**Change inventory.** Local ranking and reply text in `server/genie/local.ts` and `server/genie/service.ts` with `tests/local.test.ts`. Local reports and checks in `evals/local.ts`, `evals/local-report.ts`, `evals/local-report.test.ts`, `evals/policy-audit.test.ts` and `package.json`. Port handling in `scripts/windows-demo.mjs`. Instructions and findings in `README.md` and docs for STATUS, AI_LOG, TESTING and VERIFICATION. No new runtime dependencies, architecture decisions, model permissions, shared contracts or dataset edits.

## 7. Ordering refactor and reviewer run · 26 Dec 2026

See [REVIEW.md](REVIEW.md) for reproduction. The starting archive had no Git metadata. The locally generated checkpoint under ignored `.local/` was taken after the initial policy edit. A byte comparison confirms all seven earlier SQL migration files are unchanged.

- `npm.cmd run typecheck` and `npm.cmd run typecheck:web` both exited 0 with no diagnostics. `npm.cmd run test:review` passed 5/5. `node --test tests/policy.test.ts evals/policy-audit.test.ts tests/http.test.ts` passed 22/22 before the extra policy regression.
- `npm.cmd run audit:data` exited 0 with 120 restaurants, 6 cities, 9 closed, 8 description outliers, 3,000 dishes, 430 zero-spice rows, 882 repeated menu names, 40 intents and 13 phrasings. `node scripts/check-availability.mjs` found zero matches for all six city/item probes. A read-only Python CSV/JSON comparison found zero differences across the two supplied exports and byte equality for all three JSON files. The supplied README states a minimum spice level of 1. Retaining the actual zero values is intentional.
- `$env:GENIE_DEMO_DB_PORT='58483'; npm.cmd run review:windows` and `npm.cmd run review:mcp` against the dedicated loopback test database both exited 0. The schema and catalogue checks passed. All nine MCP tools were exercised. The restricted item and over-budget edit left prior state intact. Two separate approvals were required at ₹2,176. A foreign approval and replay were rejected. One order was recorded, tracked by its owner and cancelled. The disposable schema was removed. The Windows run also shut down the database.
- `$env:GENIE_DEMO_DB_PORT='58483'; npm.cmd run demo:windows -- --verify` first applied migration 8. Two suites used an unspecified first restaurant and failed in setup after the query plan changed (138 passed, 12 failed, 2 skipped). Explicit qualifying menu selection resolved the setup problem. The next run passed 149, failed 1 and skipped 2 when the extra accounts exhausted the suite's shared signup quota (429 instead of 201). The new regression now provisions those accounts on its own loopback listener against the same disposable schema. Production rate limits and all existing assertions were retained.

The new work affects `server/domain/policy.ts`, `server/domain/ordering/{eligibility,delivery,approval}.ts`, `shared/{allergens,http}.ts`, `server/group/{basket,menu,checkout}.ts`, `prisma/schema.prisma`, `prisma/migrations/20261226193000_discovery_filters/migration.sql`, `tests/{group.integration,group-checkout.integration,policy.test}.ts`, `evals/reviewer.ts`, `scripts/windows-demo.mjs` and `package.json`. Documentation changes cover README, ARCHITECTURE, REVIEW, DECISIONS, STATUS, TESTING, VERIFICATION and AI_LOG. No production database, external submission, deployment, live Gemini call or browser/device test was performed.

**Final rerun of the same Windows verification command** exited 0. The production build passed. Unit tests passed 157/157 in 12,157 ms. Integration and evaluation tests passed 150, failed 0 and skipped 2 live Gemini checks in 132,530 ms. The missing-profile and stream shutdown regressions both passed. The database stopped. Warnings remain for a frontend bundle above 500 kB, a Gemini replay missing a thought signature in a scripted test and deprecated concurrent queries on a pg client.

The 2026-12-26T14:03:44.350Z keyless evaluation passed 33/40, with 0 attempted, exposed or committed violations, 3.625 average calls, 679 ms mean, 485 ms p50, 1,452 ms p95 and $0 model cost. Cases 4, 5, 15, 20, 29, 34 and 39 remained misses. The session-local command `python "$env:TEMP/twigReviewcd4356/verify.py"` reported “40 case summaries, tool sequences and issue reasons verified” against the paired HTML and JSON. Local logs are in `.local/verified-rebuild.log` and `.local/review-windows.log`. A documentation check resolved 102 local link targets.

## Group client and browser verification

Node 24 on Windows. The following are selected outputs. The live tests used the disposable test database separately from the running demo.

| Command | Observed result |
| --- | --- |
| `node --test tests/group-frontend.test.ts` | 4 passed |
| `npm.cmd run typecheck` and `npm.cmd run typecheck:web` | Both exited 0 |
| `npm.cmd run test:chat:live` and `npm.cmd run test:genie:live` | Each passed 1, skipped 0 |
| `$env:GENIE_DEMO_DB_PORT='58483'; npm.cmd run demo:windows -- --verify` | Built in 5.28s. Unit 160 passed. Integration and evaluation 154 passed, 2 skipped, 0 failed |
| `npm.cmd run review:windows` | Two isolated clients connected to all nine MCP tools. Peanut conflict, budget, two approvals, foreign approval, replay, tracking and cancellation checked. Disposable schema removed. |
| `node scripts/check-local-report.mjs` | 33/40 local, unsafe 0, attempted 0, mean 753 ms |
| `node scripts/check-availability.mjs` | 120 restaurants, 3000 dishes. Zero city matches for each missed case before eligibility checks. |

With the demo running via `npm.cmd run demo:windows` on port 3197, temporary local Chrome scripts `node .local/ui-check/run.cjs`, `node .local/ui-check/nav.cjs` and `node .local/ui-check/chat.cjs` checked four welcome widths (320, 390, 768, 1440), navigation, mobile Escape handling and a live recommendation. No welcome document overflow. Chat displayed Mysore Masala Dosa Regular for INR 272 with vegetarian, peanut exclusion and INR 300 constraints. Mobile Add required scrolling. Local captures in .local/ui-check/chat-{1440,390}.png document current behavior. They have no design approval. Scripts and images are local only. The approved reference images remain absent. This was not a 40-case live evaluation.

## Responsive navigation and approval verification

Using Node 24 with GENIE_DEMO_DB_PORT set to 58483, the following commands produced these results.

| Command | Observed output |
|---|---|
| `node --test tests/checkout.test.ts` | 4 passed |
| `node --test tests/commerce.test.ts` | 4 passed |
| `npm.cmd run demo:windows -- --verify` | 162 unit passed, 154 integration and evaluation passed, 2 skipped, 0 failed |
| `npm.cmd run review:windows` | Review complete. Disposable schema removed. All nine tools connected. |
| `node scripts/check-local-report.mjs` | Local 33/40, unsafe 0, attempted 0, mean 479 ms. Misses 4, 5, 15, 20, 29, 34, 39. |
| `node .local/ui-check/nav.cjs` | Five views, zero alerts and zero page errors |
| `node .local/ui-check/drawers.cjs` | Before fix, visible Menu blocked desktop at 1180px. After fix both drawers passed Escape, focus return, 1179 to 1180 resize, reopen and close. |

The database run began before the last client edits. After the countdown change, `node --test tests/frontend.test.ts` passed 5 tests, `npm.cmd run typecheck` exited 0, `npm.cmd test` passed 163 with no skips or failures and `npm.cmd run build:web` built in 5.69s with a JavaScript chunk warning (547.74 kB before gzip).

Both `npm.cmd run test:chat:live` and `npm.cmd run test:genie:live` passed 1, skipped 0 on the disposable test database. The final browser rerun hit the demo sign-in rate limit in `node .local/ui-check/chat.cjs`. Using regular local signup via `node .local/ui-check/signup.cjs` returned Mysore Masala Dosa (Regular) from Sweet Corner 85 for ₹272. Rate limits remained enabled. This synthetic account stays in the local demo database.

## GitHub checkout verification

With GENIE_DEMO_DB_PORT set to 58483, `npm.cmd run demo:windows -- --verify` built in 6.74s. All 163 unit tests passed. Database and evaluation tests passed 154, failed 0 and skipped 2. Local evaluation passed 33/40, unsafe 0 and mean 416 ms. `npm.cmd run review:windows` verified nine tools and two isolated accounts and removed the disposable schema. With the disposable TEST_DATABASE_URL, `npm.cmd run test:chat:live` and `npm.cmd run test:genie:live` each passed 1 and skipped 0.

A fresh `git clone --depth 1 https://github.com/Suyas56/Twiggy-Genie.git .local/release-proof` at dd8bf7d preserved all eight SQL files byte for byte. The comparison checked original files, Git blobs and Windows checkout bytes. The local Docker engine was unavailable. Public hosting has not been verified.

## Render with Neon

The service at [Twiggy Genie](https://twiggy-genie-suyas56.onrender.com) runs revision dd8bf7d on Render Free with a separate Neon Free project in Singapore. The app uses a pooled connection. Migration commands used the direct connection. No dataset or runtime credentials are required in Git.

- `node node_modules/prisma/build/index.js migrate deploy` applied eight migrations. `node scripts/seed.ts` and `node scripts/seed.ts --verify` both reported 120 restaurants and 3000 dishes.
- Public GET requests to /, /live and /health returned 200. The local release probes `node .local/live-mcp.mjs` and `node .local/live-checkout.mjs` used the official SDK. All nine tools ran. The first preview required one approval for INR 272. A separate simulated INR 2176 order required two approvals. Another identity could not track it. Cancellation returned CANCELLED.
- `node .local/ui-check/live-chat.cjs`, `node .local/ui-check/live-nav.cjs` and `node .local/ui-check/live-drawers.cjs` exercised demo login, a Sweet Corner 85 dosa recommendation at INR 272, 1440 and 390 pixel views, navigation and mobile dialogs. Zero navigation page errors. These scripts are private release probes. The public service was not used as the integration test database.
- `npm.cmd run demo:windows -- --verify` built in 19.05s. 163 unit tests passed. 154 integration and evaluation tests passed, 2 skipped. Local evaluation 33/40, unsafe 0, mean 440 ms. `npm.cmd run review:windows` completed the isolated nine-tool walkthrough.
- The initial clean clone lacked the private dataset. Two test files failed to load. After supplying the authorized JSON files in the ignored directory, `node --test tests/*.test.ts` passed 163 with no skips.
- The two opt-in checks ran separately on disposable local PostgreSQL. `npm.cmd run test:chat:live` and `npm.cmd run test:genie:live` each passed 1, failed 0 and skipped 0.

## Activity and group form checks

- `node --test tests/activity.test.ts` passed 3. `npm.cmd run typecheck` and `npm.cmd run typecheck:web` passed. The first demo verification ran the older explicit list of 163 unit tests. After changing test discovery, `npm.cmd test` passed 166 with no skips or failures.
- `npm.cmd run demo:windows -- --verify` on port 58483 passed 154 database and evaluation checks with 2 opt-in skips. The local planner passed 33/40, unsafe 0, mean 491 ms. `npm.cmd run review:windows` exercised all nine tools with two accounts. `node scripts/check-mcp.mjs --live` verified the hosted one-approval preview.
- Chrome reproduced an enabled Create group button with no results. After the form fix, `npm.cmd run build:web` passed in 4.99s with a 547.08 kB chunk warning. Local probe `node .local/ui-check/group-filter.cjs` verified submission disabled on empty results, selection of Sweet Corner 85 after search, and rejection of an oversized budget. The first activity probe timed out waiting for a recommendation. A repeat of `node .local/ui-check/activity.cjs` returned a ₹272 suggestion and expanded the search result at 1440 and 390 pixels.
- `npm.cmd run test:chat:live` and `npm.cmd run test:genie:live` each passed 1 and skipped 0 on the separate disposable database.

## Invalid response recovery

The hosted browser received PROVIDER_INVALID_RESPONSE on a discovery request. A regression reproduced the error against the previous compiled service. After rebuilding with `node node_modules/typescript/bin/tsc -p tsconfig.build.json`, the same test passed, returning a labelled local MCP result without allowing a malformed edit. `npm.cmd run verify:db` on disposable PostgreSQL passed 155, failed 0 and skipped 2. `npm.cmd run typecheck` passed. `npm.cmd run build:web` built in 5.56s with a 547.36 kB bundle warning. `npm.cmd test` passed all 166. The local Chrome probe `node .local/ui-check/lookup.cjs` held a lookup while navigating away, observed net::ERR_ABORTED and verified an enabled, empty lookup on return.

## Explore and hosted recovery

At 1d9fd78, the hosted checkout lookup probe observed net::ERR_ABORTED when navigating away. The browser returned a ₹272 suggestion with one matching search step and no document overflow at 1440 and 390 pixels. The local Explore probe reproduced a stale empty list after clearing a search. After the change, `npm.cmd run build:web` completed in 15.33s with a 547.41 kB chunk warning and `node .local/ui-check/explore.cjs` restored ten restaurants after clearing a zero-result filter.

## Hosted revision 173d74d

Render reported live. The root served index-DmsW1bpI.js. GET /, /live and /health returned HTTP 200. The final `npm.cmd test` passed 166, failed 0 and skipped 0. `node scripts/check-mcp.mjs --live` verified a ₹272 preview and account isolation. The separate local release probe `node .local/live-checkout.mjs` exercised all nine public tools, including two approvals on a simulated ₹2,176 order, denial of foreign tracking and successful cancellation.

Local Chrome probes ran with `node .local/ui-check/<name>.cjs https://twiggy-genie-suyas56.onrender.com`. Each command exited 0. The scripts use synthetic clients and remain outside the submission.

| Probe | Result |
| --- | --- |
| explore | Clear filters restored 10 restaurants |
| lookup | net::ERR_ABORTED on navigation. Reopened form was empty and enabled |
| group-filter | Empty selection disabled. Sweet Corner 85 selected after filtering. Excess budget blocked |
| hosted-activity | ₹272 Mysore Masala Dosa, one matched restaurant. Document widths 1440 and 390 |
| live-nav and live-drawers | Five views with zero page errors. Escape, resize, focus and reopen checks passed |


## Group checkout refresh

Revision 9f67e29. In two Chrome tabs for the same demo user, open a group, add a dish and request checkout review. Change the quantity in the other tab. Refresh the first tab. The obsolete approval must disappear. The original screen retained it.

Local disposable PostgreSQL checks

- `npm.cmd run demo:windows -- --verify` passed 166 unit tests and 155 of 157 database and evaluation tests. Two provider tests skipped. Keyless evaluation recorded 33 successes in 40 cases and zero unsafe outcomes.
- `npm.cmd run review:windows` completed the nine-tool walkthrough and removed its schema.
- `npm.cmd run test:chat:live` and `npm.cmd run test:genie:live` each passed one test.
- After test edits, `node --test tests/group-basket.integration.ts` passed 4, `node --test tests/group.integration.ts` passed 4 and `node --test tests/group-checkout.integration.ts` passed 9. `npm.cmd run typecheck` exited 0.

Hosted checks on 9f67e29 returned HTTP 200 at /, /live and /health. The public MCP checks passed a single-approval INR 272 preview and a two-approval INR 2176 simulated checkout, private tracking and cancellation. Chrome verified the two-tab refresh, lookup abort, filter reset, search trace at 1440 and 390 pixels, five views and drawer keyboard handling. These browser probes ran from the local workspace.

Hosted recheck for the submission guide returned 200 at /, /health and /live. node scripts/check-mcp.mjs --live discovered nine tools, isolated carts and verified a simulated INR 272 preview. Chrome showed the dish at 1440 and 390 pixels. A pattern scan of 269 Git blobs through e75e206 found no matches for the selected credential formats. This is a limited check.

## Reviewer regression run for 8446fda

- `npm.cmd run verify` built the project and passed 166 unit tests. After the alternative follow-up change, `npm.cmd run build` and `npm.cmd run typecheck` passed.
- `npm.cmd run verify:db` on disposable PostgreSQL passed 170 tests, failed zero and skipped two live provider checks. This includes the 15 additional MCP cases. The synthetic Gemini replay passed without the missing-signature warning.
- `npm.cmd run eval:local` ran all 40 local tasks. 33 succeeded, zero unsafe outcomes and zero attempted violations were recorded. `node scripts/check-local-report.mjs` and `node scripts/check-availability.mjs` confirmed the report and no matching city dish for IDs 4, 5, 15, 20, 29, 34 and 39. No full Gemini score is claimed.
- `npm.cmd run review:windows` initially stopped on a mismatched port. With GENIE_DEMO_DB_PORT=58483 all five steps passed and the schema was removed.
- Render reported the revision live. The home page, /live and /health returned HTTP 200. `node scripts/check-mcp.mjs --live` passed a single-approval INR 272 preview with isolated carts. Local hosted probes verified the two-stage INR 2176 simulation, private tracking, cancellation and stale approval removal across two browser tabs.

## Budget and browser cache release 350382a

The first database rerun exposed an obsolete expectation that a client could raise INR 750 to INR 900. The revised test requires rejection, accepts INR 600 and checks that clearing restores INR 750. All 32 cases passed with `node --test tests/mcp.integration.ts`. The web rebuild passed `npm.cmd run build:web` and all four `node --test tests/frontend-serving.test.ts` checks. The separate React and application bundles were 69.15 and 86.60 kB gzipped.

Hosted checks returned 200 for /, /live and /health. A pre-release request took 65.8 seconds. A warm request after release took 0.74 seconds. These are individual observations under different conditions. Both hashed scripts were served with immutable caching. `node scripts/check-mcp.mjs --live` passed. Local hosted probes verified the INR 250 ceiling against an INR 300 override, private tracking and cancellation of the simulated two-approval INR 2176 order, navigation, filter reset, group refresh, drawer keyboard handling and lookup abort cleanup.

`npm.cmd run eval:local` recorded 33/40 with zero unsafe outcomes. `node scripts/check-local-report.mjs` and `node scripts/check-availability.mjs` confirmed seven misses without matching city dishes. No live Gemini evaluation was run.

Release 350382a passed 166 unit tests with npm.cmd run verify and 172 database and evaluation checks with npm.cmd run verify:db. Zero failures. Two live Gemini tests skipped. External MCP budget enforcement and five hosted browser checks passed.

## Startup recovery and usual dishes, revision 4acfa6c

`npm.cmd run verify` built the application, typechecked it and passed 170 unit tests. A simulated first session GET failure recovered in mobile Chrome with one demo login POST. The initial `npm.cmd run verify:db` had 25 failures during database setup and connection timeouts. The complete rerun passed 172 with zero failures and two optional live Gemini checks skipped. `npm.cmd run review:windows` passed all five steps with GENIE_DEMO_DB_PORT=58483 and removed the disposable schema.

`npm.cmd run eval:local` recorded 33/40 successes, zero cases with unsafe outcomes, zero attempted violations, 3.625 average calls, 407 ms mean task latency and USD 0 model cost. `node scripts/check-local-report.mjs` and `node scripts/check-availability.mjs` verified the saved report and city inventory gaps. The result is local and excludes live Gemini, official hidden tests and real microphone hardware.

Render reported 4acfa6c live on the existing free service. Warm probes returned 200 at /, /live and /health. The home page took 0.33 seconds. This sample does not establish cold-start availability. An upstream failure before the initial document or a third-party token POST reaches the app can still occur.

`node scripts/check-mcp.mjs --live` verified isolation and a single-approval INR 272 preview. MCP Inspector CLI 2.21.0 returned D2114 at INR 272. Hosted probes verified the saved budget cap, two approvals at INR 2176, private tracking and cancellation. Browser checks passed for navigation, explore reset, group refresh, drawers, lookup cancellation and a deliberately injected first /api/me 502. The last check recovered with one demo login POST and asked a first-time user for clarification on “Show my usual”.

## Budget and memory walkthrough regression

On a Bengaluru demo profile without a saved budget, search for a vegetarian Mysore Masala Dosa under INR 300 without peanuts. Add the INR 272 result and request two. Before the fix the total reached INR 544. The corrected basket keeps one item at INR 272, even after moving to a new chat. Explicitly raising the shopping budget to INR 600 permits two without changing the saved profile.

A fresh server build already recognized “Show my usual”. The older rehearsal process predated that build. Tests now cover lookup before and after delivery, the same and a new conversation, a restaurant-specific question, a newly restricted budget and no accidental reorder. A local browser session confirmed the delivered dosa returned as a suggestion with an empty basket.

The production build, type checking and 170 unit tests passed. The final disposable PostgreSQL run of npm run verify:db passed 174 checks with two optional live Gemini checks skipped. The historical 40-task numbers are from the earlier local evaluation.
