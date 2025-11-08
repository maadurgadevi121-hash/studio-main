# Project: WhisperChef — Technologies and Processes (Overview)

This document summarizes the main technologies, architecture, AI flows, and developer/run processes for the WhisperChef project. It is an English translation of the previously created Hindi overview.

> Note: You asked about "knsesoftware" / "kns" — I searched the repository for `kns`, `knse`, and `knsesoftware` and found no references. If you meant a specific external tool or vendor named KNS, please share more details and I'll add how/where it fits.

## One-line summary
- A Next.js 14 + TypeScript web app that uses Genkit + Google Gemini to generate recipes from user-provided ingredients. UI styling uses Tailwind CSS and Radix UI.

## Key technologies and libraries
- Next.js (App Router)
- TypeScript
- React 18
- Tailwind CSS
- Radix UI primitives (accordion, dialog, toast, etc.)
- Genkit and @genkit-ai/google-genai (for AI flows / Google Gemini integration)
- genkit-cli (developer Genkit server)
- zod (input/output schemas for AI flows)
- react-hook-form (form handling)
- Utilities: clsx, class-variance-authority, lucide-react (icons), recharts (charts)

(All dependencies are listed in `package.json`.)

## Important files and folders
- `src/ai/` — Genkit + AI flows
  - `genkit.ts` — Genkit configuration (Google plugin, default model)
  - `flows/` — AI flows:
    - `generate-recipes-from-ingredients.ts` — main recipe generation flow (zod schemas, retry/timeout, template fallback)
    - `image-to-ingredients.ts` — image → ingredients flow
    - `voice-to-ingredients.ts` — voice → ingredients flow
    - `translate.ts` — server-side translation flow (if present)
- `src/app/` — Next.js app routes and server actions
  - `actions.ts` — server actions that call AI flows (`getRecipes`, `getIngredientsFromImage`, `getIngredientsFromVoice`).
  - `api/` — small REST endpoints (translate, saved, history, tts stub)
  - `page.tsx`, `layout.tsx` — app UI layout and pages
- `src/components/whisper-chef/` — feature UI (input tabs, recipe cards, audio player)
- `src/lib/` — utilities and cache
  - `recipe-cache.ts` — in-memory TTL cache (getFromCache, setInCache)
  - `recipe-templates.ts` — quick template-based recipes used as fast fallbacks
  - `i18n/` — localization files and `useTranslation()`
- `data/` — file-backed persistence: `history.json`, `saved.json`

## Architectural/data flow
1. The user provides ingredients via UI (text, image, or voice) using `ingredient-input-tabs.tsx`.
2. The UI calls server actions in `src/app/actions.ts` (for example, `getRecipes`).
3. `getRecipes` calls the `generateRecipesFromIngredients` flow:
   - Check in-memory cache (`recipe-cache.ts`) first.
   - If present, return cached recipes immediately.
   - Build and return quick template-based recipes immediately for a fast UX while AI generation runs.
   - If the AI generation completes successfully, update the cache with AI-generated recipes for subsequent requests.
4. If a `locale` is provided, the server can pass output through the translation flow to localize names/instructions.
5. The `AudioPlayer` uses browser SpeechSynthesis for TTS. If a suitable browser voice is unavailable, the `/api/tts` route (a scaffold) can be connected to a server-side TTS provider.

## AI usage (Genkit / Google Gemini)
- `src/ai/genkit.ts` sets up Genkit and registers the `@genkit-ai/google-genai` plugin.
- Default model: `process.env.GENKIT_MODEL` or `googleai/gemini-2.5-flash`.
- Flows use `ai.defineFlow` and `ai.definePrompt` with zod schemas for strict input/output shape enforcement.
- The recipe flow includes retry/backoff logic and timeouts (e.g., a 65s client wait) and returns quick template fallbacks if AI is slow or fails.

## Caching and fallback strategy
- `src/lib/recipe-cache.ts` implements a TTL in-memory cache with optional locale scoping.
- `generate-recipes-from-ingredients` returns quick template recipes immediately for UX. AI-generated results replace the template results in cache when ready.
- Cache TTLs are set in code (e.g., short TTL for immediate quick recipes and 10-minute TTL for AI results).

## Internationalization (i18n)
- Locales live in `src/lib/i18n/locales/*.json` (includes `en`, `hi`, `bn`, `ta`, `te`, `mr`, etc.).
- Root layout reads the `whisperchef_locale` cookie server-side to render locale-specific fonts and HTML lang.
- Client persists locale in `localStorage` and updates UI with `useTranslation()`.
- For speaking instructions, the app calls `/api/translate` to get localized text before sending it to SpeechSynthesis.

## Development & run steps
Requirements:
- Node.js v18+ and npm
- Genkit CLI for the AI developer server (project includes `genkit` and `genkit-cli` packages)
- A Google Gemini API key stored in an environment file

Steps:
1. Create an environment file and add your Gemini key:

```powershell
# from project root
echo "GEMINI_API_KEY=your_api_key_here" > .env
```

2. Install dependencies:

```powershell
npm install
```

3. Start the two development servers (two terminals):

```powershell
# Terminal 1 — Next.js frontend
npm run dev

# Terminal 2 — Genkit AI server
npm run genkit:dev
```

- Next.js dev server runs on port 9002 (per `package.json` scripts).
- Genkit developer UI typically on port 4000.

4. Typecheck/build:

```powershell
npm run typecheck
npm run build
```

## Areas for improvement / proactive suggestions
- Implement server-side TTS (Google Cloud TTS, AWS Polly, or Azure TTS) to provide consistent regional audio where browser voices are missing.
- Add telemetry for AI call latency and errors to help tune retries and user experience.
- Add cache invalidation hooks when templates or translations change.
- Add a small Playwright e2e test that switches locale, submits ingredients, and verifies translated UI and recipe generation.

## "knsesoftware" note
- No reference to `kns`, `knse`, or `knsesoftware` was found in the repository. If you intended a particular external tool or vendor named KNS, please provide the correct name or a link and I will document where/how it would be integrated.

## Quick file pointers
- AI config: `src/ai/genkit.ts`
- Main recipe flow: `src/ai/flows/generate-recipes-from-ingredients.ts`
- Server actions: `src/app/actions.ts`
- Cache: `src/lib/recipe-cache.ts`
- Locales: `src/lib/i18n/locales/*.json`
- Persisted data: `data/saved.json`, `data/history.json`

## Next steps (choose one)
- Convert this Markdown to a `.docx` and add it to `docs/`.
- Scaffold a real `/api/tts` implementation for a chosen provider.
- Add an e2e test and CI step for the app.

Tell me which next step you want and I will implement it. If you prefer, I can also mark the todo list as complete now.
