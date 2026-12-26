# Time & Weather-Aware Contextual Recommendations

> **Owner / Maintainer:** Suyash  
> Implemented in `shared/context.ts`, `server/context/{time,weather,recommendations}.ts`, `server/genie/language.ts`, `server/genie/service.ts`, and `web/src/components/chat/WelcomeView.tsx`. Zero DB migrations, zero extra LLM calls, zero new MCP tools.

## 1. Meal Periods (`Asia/Kolkata`)

Resolved explicitly with `Intl.DateTimeFormat` and an injectable clock (never relies on OS timezone):

| Period | IST Hours | Greeting |
|---|---|---|
| `breakfast` | 05:00–10:59 | Good morning |
| `lunch` | 11:00–14:59 | Good afternoon |
| `afternoon_snack` | 15:00–17:59 | Good afternoon |
| `dinner` | 18:00–22:59 | Good evening |
| `late_night` | 23:00–04:59 | Late-night cravings |

Meal periods guide recommendations only — availability always comes from the snapshot catalogue. Explicit meal requests override the current time period.

## 2. Optional Weather Provider (Open-Meteo)

- **Default:** `WEATHER_ENABLED=false` (prevents unexpected outbound calls in tests, CI, and unreviewed demos).
- **Endpoint:** Fixed `https://api.open-meteo.com/v1/forecast` (`redirect: 'error'`, JSON check, strict `content-length`, 16 KiB streaming cap, `AbortSignal` timeout 2.5 s, zero auto-retries).
- **Privacy:** Sends **only** fixed 6-city coordinates from `shared/http.ts` (`Bengaluru`, `Mumbai`, `Delhi`, `Hyderabad`, `Pune`, `Chennai`). Never sends user IDs, emails, addresses, GPS, diet, allergens, or chat text.
- **License / Attribution:** Non-commercial free tier under CC BY 4.0. Verify eligibility before enabling `WEATHER_ENABLED=true` on a prize-bearing or commercial public deployment. When valid weather renders, UI displays `Weather by Open-Meteo · CC BY 4.0`.
- **Classification precedence:**
  1. `RAINY`: rain/drizzle/shower/thunderstorm WMO (`51–57`, `61–67`, `80–82`, `95–99`) or `precipitation_mm > 0` (cloud cover and snow without rain never imply `RAINY`).
  2. `HOT`: `temperature_c >= 32`.
  3. `COOL`: `temperature_c <= 18`.
  4. `NEUTRAL`: otherwise.
- **Caching & freshness:** Max 6 entries (1 per city), 15-min TTL, in-flight deduplication, 60 s failure cooldown, freshness (`≤ 2 h` old, `≤ 10 min` future skew) checked both on ingestion and cache reads.

## 3. Ranking & Honesty Rules

Contextual turns run **at most 1 authenticated MCP `search_restaurants` call** (`limit: 20`). Precedence:
1. Hard MCP policy & user constraints (city, open, diet, allergens, budget, ETA, spice).
2. Explicit dish, cuisine, or meal intent.
3. Contextual meal/weather keyword relevance on actual catalogue dish names.
4. Eligible personal preference tie-break (`group_id: null` completed orders).
5. Deterministic MCP ordering (rating desc, ETA asc, ID asc).

User-stated weather (`"Baarish mein kuch garam chahiye"`) is phrased as an expressed craving unless validated provider data also observes rain.

## 4. API & Frontend Behavior

- `GET /api/genie/context` (account session cookie, `Cache-Control: no-store`, shared `/api/genie` rate limit): returns `{ city, timezone, meal_period, meal_label, greeting, weather_status, weather, attribution, prompts, generated_at }`.
- `WelcomeView.tsx` loads context on bootstrap, city change, or returning to a stale (>10 min) welcome screen. Ignores stale responses via monotonic sequence guard, hides weather & attribution completely when disabled/unavailable, and clears state on logout.
