# WhisperChef

This is a Next.js starter project for WhisperChef, an AI-powered recipe generator that helps you create recipes from ingredients using various input methods.

## Features

- **Multiple Ingredient Inputs:** 
  - Text input for manual ingredient entry
  - Photo upload with AI image recognition
  - Voice recording with speech-to-text conversion
- **AI-Powered Recipe Generation:** Uses generative AI to create unique recipes from your ingredients
- **Interactive UI:** 
  - Sleek, modern interface with animations
  - Audio player to read instructions aloud
  - Responsive design for mobile and desktop
- **Tech Stack:** 
  - Frontend: Next.js 14, React, TypeScript
  - Styling: Tailwind CSS, Radix UI Components
  - AI: Genkit, Google Gemini API
  - Development: Turbopack for fast builds

## Repository Setup

```bash
git clone https://github.com/yourusername/whisperchef.git
cd whisperchef
```

## Prerequisites

- [Node.js](https://nodejs.org/) (version 18 or later recommended)
- [npm](https://www.npmjs.com/) (version 10 or later)
- [Git](https://git-scm.com/) for version control
- A code editor like [Visual Studio Code](https://code.visualstudio.com/)

## Detailed Setup Guide

### 1. Environment Setup

1. **Create Environment File:**
   ```bash
   # Create .env file in the project root
   echo "GEMINI_API_KEY=your_api_key_here" > .env
   ```

2. **(Optional) Add Google Translate API key**

   If you want the server-side translation flow to use Google's Translation REST API (recommended for accuracy and to reduce LLM usage), add the `GOOGLE_TRANSLATE_API_KEY` to your environment. Do not commit your real key to source control — create a local env file instead.

   Create a `.env.local` in the project root and add:

   ```bash
   # .env.local (example)
   GOOGLE_TRANSLATE_API_KEY=your_google_translate_api_key_here
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

   You can also copy the provided example file:

   ```bash
   cp .env.local.example .env.local
   # then edit .env.local to add your real keys
   ```

   The translate flow (`src/ai/flows/translate.ts`) prefers `GOOGLE_TRANSLATE_API_KEY` when present and will fall back to lightweight local dictionaries or the Genkit prompt if not set.


2. **Get API Key:**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Replace `your_api_key_here` in the `.env` file with your actual API key

### 2. Install Dependencies

1. **Update npm to latest version:**
   ```bash
   npm install -g npm@latest
   ```

2. **Install Genkit CLI globally:**
   ```bash
   npm install -g genkit-cli@latest
   ```

3. **Install project dependencies:**
   ```bash
   npm install
   ```

### 3. Development Servers

You need to run two servers simultaneously:

1. **Start the Next.js Frontend (Terminal 1):**
   ```bash
   npm run dev
   ```
   - Access the app at [http://localhost:9002](http://localhost:9002)
   - Uses Turbopack for faster development builds

2. **Start the Genkit AI Server (Terminal 2):**
   ```bash
   npm run genkit:dev
   ```
   - Genkit Developer UI available at [http://localhost:4000](http://localhost:4000)
   - Telemetry API runs on [http://localhost:4033](http://localhost:4033)

### 4. Available Scripts

- **Development:**
  - `npm run dev` - Start Next.js development server
  - `npm run genkit:dev` - Start Genkit AI server
  - `npm run genkit:watch` - Start Genkit with auto-reload
  - `npm run typecheck` - Check TypeScript types

- **Production:**
  - `npm run build` - Create production build
  - `npm start` - Start production server
  - `npm run lint` - Run ESLint


## Restarting the Project

If you close your project and all terminals, follow these steps to run it again:

1. Open a terminal in your project directory (where package.json is located).
2. (Optional) Run `npm install` if you haven't already or if dependencies have changed.
3. Start the Next.js frontend server:
   ```bash
   npm run dev
   ```
   The app will be available at [http://localhost:9002](http://localhost:9002)
4. Open a second terminal in the same directory and start the Genkit backend:
   ```bash
   npm run genkit:dev
   ```
   Genkit Developer UI will be at [http://localhost:4000](http://localhost:4000)

Your project is now running and ready to use!

### 5. Project Structure

```
whisperchef/
 src/
    ai/              # Genkit AI flows
    app/             # Next.js app directory
    components/      # React components
       layout/      # Layout components
       ui/          # UI components
       whisper-chef/# App-specific components
    hooks/           # Custom React hooks
    lib/            # Utilities and helpers
 public/             # Static files
 docs/              # Documentation
```

## Troubleshooting

1. **GenKit Server Issues:**
   - Ensure GEMINI_API_KEY is correctly set in .env
   - Try restarting the Genkit server
   - Check Genkit Developer UI for errors

# WhisperChef — Localized Recipe Generator

WhisperChef is a small Next.js (App Router) demo app that generates recipes from user-provided ingredients using AI flows. It focuses on conversational, regional-language support for Indian locales, a polished UI, and client-side accessibility features like voice input and TTS.

This README documents how to run the project locally, the i18n behavior, how translations and TTS are handled, available APIs, debugging tips, and how to extend the project.

---

## Quick start

1. Install dependencies

```powershell
npm install
```

2. Start the dev server

```powershell
npm run dev
```

Open http://localhost:3000 in your browser.

Notes:
- The project uses the Next.js App Router and server components. Root layout reads a `whisperchef_locale` cookie to render locale-specific fonts server-side.
- If you change locale in the header, the client writes the cookie and calls `router.refresh()` (with a short fallback reload) so the server will render with the correct html `data-locale` and fonts.

---

## Key features

- Manual, image, and voice-based ingredient input.
- Quick client-side recipe suggestions for immediate UX.
- Server-side AI flows:
  - `voice-to-ingredients` — extracts ingredient list from audio.
  - `image-to-ingredients` — extracts ingredients from an image.
  - `generate-recipes-from-ingredients` — generates recipes from ingredient lists; accepts an optional `locale` parameter to prefer local-language names and output.
  - `translate` — small server flow that translates text into a requested locale.
- UI i18n: Light-weight JSON bundles for `en`, `hi`, `bn`, `ta`, `te`, and `mr` with `useTranslation()` hook.
- Client-side translation for ingredient display (badges) and AudioPlayer requests translated steps before speaking them.

---

## Internationalization (i18n)

- Strings are stored in `src/lib/i18n/locales/*.json`. The `useTranslation()` hook exposes `t()`, `locale`, `setLocale()` and `availableLocales`.
- On first render the client uses `en` to avoid hydration mismatches; after mount it reads the persisted `whisperchef_locale` from `localStorage` and updates the UI.
- Language selection writes both a cookie `whisperchef_locale` (so Next.js server components can render correct fonts & html lang) and `localStorage` (so client persists across sessions).
- The RootLayout reads `cookies()` (awaited) and injects Google Fonts selectively for scripts needed by the chosen locale (`Noto Sans Devanagari`, `Noto Sans Bengali`, `Noto Sans Tamil`, `Noto Sans Telugu`).

---

## How translation and TTS work

- `/api/translate` accepts POST { text, locale } and returns `{ translatedText }` using server-side `translateText` flow.
- `getRecipes(ingredients, locale)` in `src/app/actions.ts` passes `locale` to the generate flow and post-processes the generated recipes through `translateText` when `locale !== 'en'`.
- `AudioPlayer` requests translated steps via `/api/translate` and sets utterance.lang to the chosen voice's lang when using browser SpeechSynthesis.
- Browser TTS availability varies by OS and browser. For consistent, high-quality regional audio you can implement server-side TTS (an example route `/api/tts` has been scaffolded in the codebase but requires provider credentials such as Google Cloud TTS / AWS Polly / Azure). See "Server-side TTS" below.

---

## APIs

- `POST /api/translate` — body: `{ text: string, locale?: string }` → `{ translatedText: string }
- `POST /api/saved` — save recipes (file-backed persistence by default)
- `POST /api/history` — append session/user history (file-backed persistence by default)

See `src/app/api` and `src/ai/flows` for implementation details.

---

## Common issues & fixes

- Yellow editor lint for `@tailwind` directives: add `.vscode/settings.json` with:

```json
{
  "css.lint.unknownAtRules": "ignore",
  "scss.lint.unknownAtRules": "ignore",
  "less.lint.unknownAtRules": "ignore"
}
```

Or configure stylelint with `ignoreAtRules` for `tailwind`/`apply` (see `stylelint-config-tailwindcss`).

- `cookies() should be awaited` error in Next.js: Root layouts or server components using `cookies()` must be async and `await cookies()` — this is applied in `src/app/layout.tsx`.

- Missing browser TTS voices for Marathi/Hindi: include a server-side TTS provider or fallback to speak in Hindi/English when the exact locale voice isn't available. Browser behavior is platform-dependent.

---

## Development tips

- If you want to test translations quickly, the UI translates ingredient labels on the client and uses `/api/translate`. Ensure your AI/key-based flows are configured and that the server-side `translate` flow is operational.
- To debug the translate flow, add console logs in `src/ai/flows/translate.ts` and use the dev server terminal output.
- If the dev server port is in use, identify the process (Windows: `netstat -ano | findstr :3000`) and stop it, or change `PORT` env for Next.

---

## Optional: Server-side TTS

To implement server-side TTS (recommended for consistent regional speech):

1. Choose a provider (Google Cloud TTS, AWS Polly, Azure TTS).
2. Add credentials to `.env.local` (provider-specific keys).
3. Implement `/api/tts` to accept `{ text, locale }` and return audio (Content-Type audio/mpeg or audio/ogg).
4. Client `AudioPlayer` should fetch `/api/tts` when no matching browser voice exists and play the returned audio blob.

I can scaffold this for a provider of your choice.

---

## Tests

This repo doesn't include a test harness. For quick checks:

```powershell
# Start dev server
npm run dev
# In another shell, run type checks
npm run build  # or `next build` to see static errors
```

---

## Project structure notes

- `src/app` — Next.js app routes, RootLayout, and api routes
- `src/components` — UI components including `whisper-chef` feature components
- `src/lib/i18n` — locales and lightweight translation hook
- `src/ai/flows` — server AI flows (voice->ingredients, image->ingredients, generate recipes, translate)
- `data/` — file-backed persistence for saved/history (used by API routes)

---

If you'd like, I can also:
- Add README sections for contributing and code style enforcement.
- Scaffold an example `/api/tts` implementation for Google Cloud TTS and add `.env.local.example` with the required env vars.
- Add a small e2e test (Playwright) that changes the locale, adds ingredients, generates a recipe, and asserts UI translations.

Which of those would you like next?
