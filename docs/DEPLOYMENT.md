# Deployment Guide (Portable Single-Origin Node.js 24)

> **Owner / Maintainer:** Suyash | **Status:** [Live Render service](https://twiggy-genie-suyas56.onrender.com) with Neon PostgreSQL in Singapore. Both services use free plans. Automatic deploys are off.  
> Earlier upstream AWS Lightsail (`ap-southeast-2`) deployment history belongs to `Suyash/Twiggy-Genie`. See [PROVENANCE.md](PROVENANCE.md) and [VERIFICATION.md](VERIFICATION.md).

Twiggy Genie runs as a **single-instance, single-origin Node.js 24 + Express 5 service** behind HTTPS TLS termination, serving the compiled React/Vite SPA (`web/dist`), REST API (`/api/*`), Genie chat SSE, personal/group order SSE, Streamable HTTP MCP (`/mcp`), `/live`, and `/health`.

## 1. Build & Run Requirements

- **Node.js:** `>=24` (`node:24-slim` in [`Dockerfile`](../Dockerfile)).
- **Dependencies:** `npm ci && npm --prefix web ci`.
- **Production build:** `npm run build:prod` (`prisma generate && tsc -p tsconfig.build.json && npm --prefix web run build`).
- **Container packaging:** Multi-stage [`Dockerfile`](../Dockerfile) + [`.dockerignore`](../.dockerignore). Runs as non-root `node` (`uid=1000`), excludes `.env.local`, `.local/`, `data/`, `tests/`, `evals/`, and `.git/`. Does **not** auto-migrate or auto-seed on startup.

```bash
# Build & verify container excludes secrets and dataset
docker build --platform linux/amd64 -t twiggy-genie:local .
docker run --rm --entrypoint sh twiggy-genie:local -c "id && node -v && test ! -e /app/.env.local && test ! -e /app/data"
```

## 2. Database Migration & Seeding (Trusted Machine Only)

Keep `data/twiggy_genie_v1/` local and ignored. Before deploying the container:

```bash
DATABASE_URL_UNPOOLED="<direct-url>" npm run db:migrate
DATABASE_URL="<pooled-url>" npm run db:seed
DATABASE_URL="<pooled-url>" npm run db:verify-seed
```

Verify `120` restaurants and `3,000` dishes and zero pending migrations. Never run migrations against an unverified target and never deploy `.local/demo-db`.

## 3. Environment Variables

| Variable | Required in Prod | Default / Example | Notes |
|---|---|---|---|
| `NODE_ENV` | Yes | `production` | Enables `__Host-` `Secure` cookies, `web/dist` static serving, strict HTTPS `APP_ORIGIN` |
| `PORT` | Yes | `3000` | Listener port & internal loopback MCP port |
| `HOST` | Optional | `0.0.0.0` (container) / `127.0.0.1` (dev) | Must remain loopback-reachable for Genie → `http://127.0.0.1:$PORT/mcp` |
| `APP_ORIGIN` | Yes | `https://your-domain.example` | Exact origin (HTTPS in prod, no trailing slash); drives CSRF, Origin, and MCP Host allowlist |
| `TRUST_PROXY_HOPS` | Behind proxy | `1` (single trusted proxy) / `0` direct | Integer only — never set `true` |
| `DATABASE_URL` | Yes | Pooled PostgreSQL URL (`sslmode=verify-full`) | Runtime connection |
| `DATABASE_URL_UNPOOLED` | Migrations | Direct PostgreSQL URL | Used solely by Prisma migrate commands |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Optional | Secret | Omit for `$0` keyless local mode; never expose via `VITE_*` |
| `GENIE_MODEL_ID` | Optional | `gemini-3.5-flash-lite` | Exact Gemini model ID |
| `SESSION_TTL_SECONDS` | Optional | `604800` (7 days) | Account cookie lifetime |
| `EVAL_TOKEN_TTL_SECONDS` | Optional | `86400` (1 day) | Evaluation bearer token lifetime |
| `EVAL_RATE_LIMIT` | Optional | `120` | Requests per IP / 15-min window on `POST /api/eval/token` |
| `WEATHER_ENABLED` | Optional | `false` | Keep `false` until Open-Meteo eligibility is confirmed |

## 4. Routing, Caching & Proxy Requirements

- **Content-hashed JS/CSS** (`/assets/<name>-<hash>.{js,mjs,css}`): `public, max-age=31536000, immutable`.
- **Non-hashed public assets** (`/assets/*.jpg`): `public, max-age=3600`.
- **`index.html`:** `no-cache`.
- **Safe SPA fallback:** Only `GET`/`HEAD` for `/`, `/groups/join`, `/groups/join/` with HTML `Accept`; never intercepts `/api/*`, `/mcp`, `/live`, `/health`, or missing assets.
- **SSE proxies:** Must respect `X-Accel-Buffering: no`, disable buffering, and allow idle timeouts `>= 120 s` (heartbeats every 10 s, stream rotation at 120 s, chat turns up to ~45–65 s).
- **Graceful shutdown:** Configure termination grace period `>= 65 s` so `SIGINT`/`SIGTERM` cleanly drains active SSE streams and accepted chat turns.
- **Single-instance limit:** Rate limiting, SSE fan-out, and active chat admission assume one instance unless backed by Redis/pub-sub.

## 5. Health Probes & Post-Deploy Smoke Checks

- **`GET /live`** — Liveness probe (zero DB query). `200 {"status":"ok"}` or `503` while draining.
- **`GET /health`** — Readiness probe (DB connectivity + all Prisma tables + ≥1 open restaurant with dishes). `200 {"status":"ok"}` or generic `503`.
- Verify incognito in a fresh browser: auth/demo login, chat discovery, tool trace, bill split, preview/consent, live SSE tracking, group invite deep-link (`/groups/join#<token>`), and external MCP SDK check (`node scripts/check-mcp.mjs` adjusted to target origin with synthetic profile).
