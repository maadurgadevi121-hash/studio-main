# WhisperChef — Detailed Technical Deep-Dive

This document is a detailed, code-level walkthrough of the WhisperChef project. It explains architecture, AI flow implementations, prompt shapes, zod schemas, cache behavior, retry/backoff logic, environment variables, dev/run steps, testing suggestions, security notes, and suggestions for incremental improvements. If you want a Hindi translation of this deep-dive, tell me and I will add it.

## Table of contents
- Project summary
- Repo layout and responsibilities (file-by-file)
- AI flows: design and implementation details
  - genkit setup
  - generate-recipes-from-ingredients (full walkthrough)
  - image-to-ingredients and voice-to-ingredients (overview)
  - translate flow
- Schemas and types (zod shapes)
- Prompt design and expected outputs
- Cache design and TTL choices
- Retry, timeout, and background update strategy
- Server actions and client integration
- Environment, secrets, and running locally
- Audio/TTS: client & server options (scaffold + example)
- Testing, CI, and observability
- Security, rate limiting, and cost controls
- Next steps & recommended small improvements

---

## Project summary
- Framework: Next.js (App Router) + TypeScript + React 18
- AI layer: Genkit + @genkit-ai/google-genai using Google Gemini models (default: `googleai/gemini-2.5-flash` unless overridden by `GENKIT_MODEL`).
- UX: Tailwind CSS + Radix UI
- Key concept: Provide immediate, template-based "quick recipes" while the slower AI generation runs. Cache AI results for faster subsequent requests.

---

## Repo layout and what each part does (key files)
- `src/ai/genkit.ts`
  - Instantiates Genkit and registers the Google AI plugin. Exposes `ai` for flows.
  - Reads `process.env.GENKIT_MODEL` for a model override.

- `src/ai/flows/generate-recipes-from-ingredients.ts`
  - Main flow for recipe generation.
  - Uses zod to declare input (ingredients, count, servings, locale, detailedMode) and output schema (array of Recipe objects).
  - Provides a local template-based quick-results generator (from `recipe-templates`) used as immediate response.
  - Calls the Genkit prompt/flow to get AI-generated recipes.
  - Implements retry/backoff on model errors (especially 503 overload) and an overall timeout for the caller.
  - Formats AI output and writes to in-memory cache on success.

- `src/ai/flows/image-to-ingredients.ts` and `voice-to-ingredients.ts`
  - Flows that transform image/voice inputs to ingredient lists. Likely use Genkit prompts tuned for extraction and normalization.

- `src/app/actions.ts`
  - Server actions used by the client. Example exports: `getRecipes`, `getIngredientsFromImage`, `getIngredientsFromVoice`.
  - These are thin wrappers that call the flows and handle top-level errors.

- `src/lib/recipe-cache.ts`
  - Small in-memory Map-based TTL cache with optional locale support in cache key.
  - Exposes `getFromCache`, `setInCache`, `clearCache`, `cacheSize`.

- `src/lib/recipe-templates.ts`
  - Provides quick template recipes used to return immediate UI results.

- `src/app/api/*`
  - Small REST endpoints: `translate`, `saved`, `history`, `tts` (stub). These are where client code hits server endpoints.

- `src/lib/i18n/*`
  - JSON localization files + a `useTranslation()` hook.

- `data/*.json`
  - `saved.json` and `history.json` used by API endpoints for file-backed persistence in dev.

---

## AI flows: design and implementation details

### genkit setup
- File: `src/ai/genkit.ts`
- Behavior: create `ai = genkit({ plugins: [googleAI()], model: defaultModel })`
- Default model: `googleai/gemini-2.5-flash` if `GENKIT_MODEL` not set.
- Notes: Genkit wraps model calls and provides `definePrompt` and `defineFlow` helpers used throughout.

### generate-recipes-from-ingredients (full walkthrough)
This is the most important flow. Key features:
- Input zod schema ensures callers pass `ingredients` (string), `servings`, `locale` (optional), `count`, and `detailedMode`.
- Output zod schema describes a Recipe object with `name`, `description`, `servings`, `prepTime`, `cookTime`, `totalTime`, `ingredients` (array of { item, amount, notes? }), `instructions` (string or array), and `difficultyLevel`.

Runtime logic (high-level):
1. Normalize cache key: `recipes:${input.ingredients.trim().toLowerCase()}` (and possibly prefixed by locale when used).
2. Check in-memory cache via `getFromCache` — return if exists.
3. Build `quickRecipes` using `recipe-templates` and the provided ingredients. Ensure at least `count` recipes are present. Return these immediately to the caller (and set short cache TTL so subsequent calls get quick results while AI runs).
4. Start `aiPromise = generateRecipesFromIngredientsFlow(input)` which wraps a Genkit prompt/flow call.
5. Await AI promise with `withTimeout(aiPromise, 65_000)` (or similar). If AI resolves before timeout:
   - Format recipes (normalize instructions into array of steps, ensure `difficultyLevel` defaults) and `setInCache(key, formattedRecipes, 1000 * 60 * 10)` i.e., cache for 10 minutes.
   - Return formatted AI recipes.
6. If timeout/error occurs:
   - Kick off background completion: `aiPromise.then(...).catch(...)` which will format and update cache when ready.
   - Return `quickRecipes` immediately.

This flow achieves a fast-UX-first approach while still capturing full AI results in cache for future requests.

Implementation patterns to notice in code:
- `withTimeout` helper wraps a promise and rejects on timeout; the outer function catches and triggers background update.
- `generateRecipesFromIngredientsFlow` uses `ai.defineFlow` and retry/backoff logic internally.

### Flow retry/backoff details
In `generateRecipesFromIngredientsFlow`:
- `maxRetries = 3` with `baseDelay = 1000` ms.
- On error, check `err.message` for overload (503 or overloaded) and retry with exponential backoff: delay = baseDelay * 2^attempt (1s, 2s, 4s), logging attempts.
- If eventually fails or is not a 503, returns an empty array so the caller falls back to quick templates.

### Prompt design
- Prompt is defined using `ai.definePrompt` with input/output schema attached.
- The generation prompt instructs the model to output JSON matching the zod schema, including numbered steps and clear, concise language.
- Guidelines in the prompt include desired step counts (8–15 steps for typical dishes), structured output (ingredients with quantities), and strict keys required in parsed JSON.

Why this matters
- Attaching a schema to the prompt helps Genkit validate/parse the model output and ensures the returned data matches expected shapes. This reduces parsing errors in the server code.

---

## Schemas and types (zod shapes)
- Input schema (GenerateRecipesFromIngredientsInputSchema):
  - `ingredients: string` — comma-separated list expected.
  - `servings: number` default 2.
  - `locale?: string` optional.
  - `count?: number` default 6.
  - `detailedMode?: boolean` optional.

- Recipe schema (RecipeSchema):
  - `name: string`
  - `description: string`
  - `servings: number`
  - `prepTime: number` (minutes)
  - `cookTime: number` (minutes)
  - `totalTime: number` (minutes)
  - `ingredients: Array<{ item: string, amount: string, notes?: string }>`
  - `instructions: string | string[]`
  - `difficultyLevel: Enum('Easy','Medium','Hard')`

Validation
- The zod schemas are used both to define the prompt's input/output types in Genkit and to type-check flow implementations in TypeScript.
- If the model returns invalid JSON, Genkit's flow wrapper plus the code's formatting/parsing steps either coerce or return fallback empty arrays, leading to quick templates.

---

## Cache design and TTL rationale
- `recipe-cache.ts` holds an in-memory Map keyed by either `key` or `locale:key`.
- Default TTL is defined for recipes (24 hours constant in the file but the flow sets shorter TTLs depending on use case). In the recipe flow code we saw:
  - quick templates cached for a short time (30s in code snippet: `setInCache(key, quickRecipes, 1000 * 30)`)
  - AI results cached for 10 minutes (`1000 * 60 * 10`).

Why two TTLs?
- Quick templates are ephemeral UX helpers — they should expire quickly so the AI-generated version replaces them.
- AI results are valuable and relatively heavy to produce, so caching for a longer window (10 minutes) reduces cost and latency for repeated similar requests.

Cache tradeoffs and considerations
- In-memory Map means cache clears on process restart — acceptable for single-node dev but not for multi-instance production. For production use, move to Redis with TTLs and optionally use a locality key (region/locale) and liveness checks.
- Consider metrics for cache hit/miss ratios.

---

## Retry, timeouts, and background update strategy (detailed rationale)
- Goal: keep UI snappy while still attempting full AI generation.
- Strategy used in the repo:
  - Return quick templates immediately and set a short cache entry.
  - Attempt AI generation with retries/backoff for transient 503 or overloaded conditions.
  - Wait for the AI result up to ~65 seconds in the immediate callpath. If AI returns within timeout, return AI results to the user (better UX). If not, return quick templates and let AI finish in background, updating cache.

Why this pattern?
- Many LLM providers experience variable latency and transient overloads. This pattern reduces perceived latency (fast reply) while preserving the correctness of AI output for later requests.
- Background cache update means the next user/request will see AI results without waiting.

Edge cases handled
- If AI returns invalid JSON or empty arrays, code falls back to quick templates.
- If AI permanently fails, user still receives quick templates and logged errors.

---

## Server actions and client integration
- `src/app/actions.ts` exposes functions used by UI server actions:
  - `getRecipes(ingredients, count?, detailedMode?)` — calls `generateRecipesFromIngredients` and handles errors with helpful messages.
  - `getIngredientsFromImage(photoDataUri)` — calls the image flow and returns structured results.
  - `getIngredientsFromVoice(voiceDataUri)` — calls the voice flow and returns structured results.

Client responsibilities
- Provide `ingredients` as comma-separated list or pass image/voice data URIs to the respective endpoints.
- Use responses to render recipe cards, play audio, or allow saving.

Example: playback flow
- For TTS, the client calls `/api/translate` to get translated steps, calls SpeechSynthesis with `utterance.lang = chosenLocaleLang`, or fetches `/api/tts` for server-side audio if browser voice missing.

---

## Environment, secrets, and running locally (exact)
Required env variables (inferred from repo):
- `GEMINI_API_KEY` — Google Gemini / Genkit API key (place in `.env` or `.env.local`).
- Optional: `GENKIT_MODEL` — override default model id.

Dev commands (from `package.json`):
- `npm install` — install deps
- `npm run dev` — start Next.js dev server (script uses `next dev --turbopack -p 9002` so port 9002)
- `npm run genkit:dev` — start Genkit developer server (`genkit start -- tsx src/ai/dev.ts`) — Genkit UI often on port 4000
- `npm run genkit:watch` — start Genkit with watch mode for rapid AI flow development
- `npm run typecheck` — `tsc --noEmit`
- `npm run build` — production build (cross-env NODE_ENV=production next build)

When starting locally:
1. Create `.env` with `GEMINI_API_KEY` and (optional) `GENKIT_MODEL`.
2. `npm install`
3. Terminal 1: `npm run dev` (Next.js)
4. Terminal 2: `npm run genkit:dev` (Genkit AI flows)

Notes for Windows PowerShell (copyable):
```powershell
# from project root
echo "GEMINI_API_KEY=your_api_key_here" > .env
npm install
# Terminal 1
npm run dev
# Terminal 2
npm run genkit:dev
```

---

## Audio/TTS: client & server options

Client-side options (current):
- Browser SpeechSynthesis API. Pros: no server cost, immediate. Cons: voice availability varies by OS/browser and quality of regional TTS may be poor.

Server-side TTS option (recommended for consistent regional audio):
- Implement `/api/tts` that accepts `{ text, locale }`, calls a TTS provider (Google Cloud TTS / AWS Polly / Azure TTS), and returns an audio/mpeg or audio/ogg blob.

Example scaffold (server-side) — high-level steps:
1. Add provider credentials to `.env` (e.g., GOOGLE_APPLICATION_CREDENTIALS, or AWS keys).
2. Install provider SDK (e.g., `npm install @google-cloud/text-to-speech` or `aws-sdk`).
3. Implement `src/app/api/tts/route.ts` to accept POST and stream audio back.

Small example using Google Cloud TTS (conceptual):
- NOTE: This is a conceptual snippet. Don't commit credentials directly; use env vars and secure storage.

(Implementation details can be scaffolded on request — I can add a fully working example for one provider and update `package.json` with required SDKs.)

---

## Testing, CI, and observability
Testing suggestions
- Unit tests (Jest / Vitest):
  - Test template recipe generator (`recipe-templates.ts`) — ensure variations and count logic.
  - Test `recipe-cache.ts` TTL behavior.
  - Mock Genkit `ai` in unit tests to verify `generateRecipesFromIngredients` behavior when AI returns valid results, invalid JSON, or times out.

- Integration/E2E (Playwright):
  - Simple scenario: change locale, input ingredients, click generate, assert UI shows quick template first and then AI results on reload or after cache refresh.
  - Test TTS: simulate SpeechSynthesis or fetch `/api/tts` audio.

CI
- Add a GitHub Actions workflow that runs `npm ci`, `npm run typecheck`, `npm run lint` and the test suite.
- (Optional) Add an e2e job that runs Playwright against a deployed preview branch.

Observability
- Add structured logs for AI calls (model id, latency, success/failure, error messages) and export to a logging backend (Console in dev, and e.g., Datadog/Logflare in prod).
- Add metrics: AI latency histogram, retry counts, cache hit/miss, quick-template fallbacks.

---

## Security, rate limiting, and cost controls
- Don't commit API keys to Git. Use `.env.local` and ignore it in `.gitignore`.
- Add server-side rate limits to API endpoints to avoid abuse (e.g., 60 requests/min per IP) — use a Redis-backed rate limiter in production.
- Add per-user or per-session quotas if you plan user accounts to cap LLM spending.
- Validate and sanitize uploads (images/audio) to prevent malformed payloads; enforce size limits (e.g., 5–10MB) and reject overly large data URIs.

---

## Small actionable improvements (low-risk, high-value)
1. Move cache to Redis for multi-instance reliability and persistence across deploys.
2. Add structured telemetry (latency, errors, fallbacks) to tune backoff and timeouts.
3. Add server-side TTS scaffold with one provider (I can implement Google Cloud TTS or AWS Polly on request).
4. Add a Playwright e2e test and GitHub Action to run it.
5. Create `.env.example` listing required env vars and naming conventions.
6. Provide a `CONTRIBUTING.md` with development workflow (how to run Genkit locally, update prompts, test flows).

---

## Next steps I can do for you (pick one or more)
- Add a working `/api/tts` implementation for Google Cloud TTS (I will add the code, update `package.json`, and include `.env.example`).
- Add a Playwright e2e test and GitHub Actions workflow to run it.
- Convert this detailed doc to Hindi and add `docs/Project-Technology-and-Process-detailed-hi.md`.
- Scaffold Redis cache integration example (with environment config and fallback to in-memory for dev).

Tell me which of these you'd like next and I will implement it (I will update the todo list and create the files).