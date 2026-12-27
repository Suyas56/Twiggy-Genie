# Provenance & Attribution

> Archive files referenced by name are omitted from this public checkout. See the [review inventory](SOURCE_REVIEW.md) for current source comparisons.

> Maintained by **Suyash** for this Twiggy Genie workspace.

## 1. Repository Origin

- This edition is built from a local download whose original README identifies it as a derivative of [`Suyash/Twiggy-Genie`](https://github.com/Suyash/Twiggy-Genie).
- The original AWS Lightsail deployment (`ap-southeast-2`) and historical release tags recorded in older evaluation reports belong to that upstream project.
- [This edition is deployed on Render](https://twiggy-genie-suyas56.onrender.com). Local suite results and public smoke checks are recorded separately.
- Notice: `.git` history is not present in this extracted directory.

> [!IMPORTANT]
> Before submitting to any solo competition, Suyash must verify the competition's exact rules on code reuse, attribution, repository history, and solo-work attestation. Do not erase upstream attribution or claim upstream-authored history as original solo commits without verifying ownership and competition compliance.

## 2. Dataset Provenance

- Located in `data/twiggy_genie_v1/` (`restaurants.json`, `dishes.json`, `intents.json`).
- Contains 120 simulated restaurants (`R001`–`R120`) across 6 Indian cities (Bengaluru, Mumbai, Delhi, Hyderabad, Pune, Chennai), 3,000 simulated dishes (`D0001`–`D3000`), and 40 supplied evaluation intents.
- Intentionally ignored by Git and `.dockerignore`. Never commit or publish the original dataset files without verifying permission.
- Contains **zero** real customer data, restaurant listings, payments, or courier integrations.

## 3. Visual Assets & Design References

- Original illustrations inside `web/public/assets/` (`genie-mascot-wave.jpg`, `genie-avatar.jpg`, `feast.jpg`, `menu.jpg`) are documented in [web/public/assets/PROVENANCE.md](../web/public/assets/PROVENANCE.md).
- Reference mockups in `docs/design/mockups/` (`desktop-chat.png`, `mobile-journey.png`) serve purely as design references and are never bundled into `web/dist/`.
- Dish cards in the live app intentionally avoid photorealistic dish photos that could misrepresent actual menu items or ingredients.

## 4. Third-Party Services & Dependencies

- **Runtime stack:** Node.js 24, TypeScript, Express 5, Prisma 7, PostgreSQL, React 19, Vite 6, Zod 4, `@modelcontextprotocol/sdk`, Vercel AI SDK (`ai`, `@ai-sdk/google`), `argon2`, `helmet`, `express-rate-limit`, `lucide-react`.
- **Optional LLM:** Google Gemini (`gemini-3.5-flash-lite` by default) via caller-supplied `GOOGLE_GENERATIVE_AI_API_KEY`. No key is bundled or required for local mode.
- **Optional weather:** [Open-Meteo](https://open-meteo.com/) non-commercial forecast API (CC BY 4.0), **disabled by default** (`WEATHER_ENABLED=false`). Verify license eligibility before enabling in a prize-bearing or public deployment.
- **Embedded Windows demo tooling:** `scripts/windows-demo.mjs` downloads `node-win-x64` (when host Node < 24) and `@embedded-postgres/windows-x64` into ignored `.local/`.

## 5. Competitive Reference Audit

- Eight public Twiggy Genie repositories were audited strictly for **feature-gap analysis and architecture benchmarking** (zero code copied). See COMPETITOR_ANALYSIS.md (archive file `COMPETITOR_ANALYSIS.md`).

## Publication record

The maintainer confirmed permission to publish the shared code and assets. This is a maintainer statement. The extracted source archive had no Git history. Substantial overlap exists with another public implementation at revision `3e12cab8a4e73fae795acdda20c3de062c993f4d`. The comparison does not establish who created those files first. Import commits document the packaging of this edition. Competition eligibility is a separate determination.
