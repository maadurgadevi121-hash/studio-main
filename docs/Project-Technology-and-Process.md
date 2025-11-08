# प्रोजेक्ट: WhisperChef — टेक्नोलॉजी और प्रोसेस (संग्रहीत अवलोकन)

यह दस्तावेज़ प्रोजेक्ट के प्रमुख टेक्नोलॉजी, आर्किटेक्चर, AI फ्लोज़ और डेवलप/रन प्रोसेस का हिंदी में संक्षेप है।

> नोट: आपने पूछा था कि "knsesoftware" या "kns" का उपयोग हुआ है या नहीं — रिपोज़िटरी में मैंने पूरे वर्कस्पेस में खोज की, लेकिन कोई स्पष्ट संदर्भ नहीं मिला। अगर आपने कोई बाहरी टूल/कंपनी/लायब्रेरी (KNS) का मतलब लिया है तो कृपया बताइए; फिलहाल मैंने नीचे उस संदर्भ को शामिल नहीं किया है क्योंकि कोई उपयुक्त रेफ़रेंस मौजूद नहीं था।

## सारांश (एक पंक्ति)
- यह एक Next.js 14 + TypeScript वेब ऐप है जो Genkit/Google Gemini AI का उपयोग करके यूज़र द्वारा दिए गए इंग्रेडिएन्ट्स से रेसिपी बनाता है। UI में TailwindCSS और Radix UI कंपोनेंट्स उपयोग किए गए हैं।

## मुख्य टेक्नोलॉजी और लाइब्रेरी
- Next.js (App Router) — फ्रेमवर्क और सर्वर/रूटिंग
- TypeScript — टाइप सेफ़्टी
- React 18 — UI
- Tailwind CSS — यूआई स्टाइलिंग
- Radix UI — UI primitives (accordion, dialog, toast आदि)
- Genkit + @genkit-ai/google-genai — AI flows और Google Gemini मॉडल के लिए प्लगइन
- genkit-cli — Genkit डेवलपमेंट सर्वर
- zod — इनपुट/आउटपुट स्कीमा व वैलिडेशन (AI flows में)
- react-hook-form — फ़ॉर्म हैंडलिंग
- Firebase (dependency listed, संभवतः भविष्य/वैकल्पिक) — नोट में मौजूद
- Misc: clsx, class-variance-authority, lucide-react (icons), recharts (चार्ट)

(डिपेंडेंसीज पूरी तरह `package.json` में सूचीबद्ध हैं।)

## फोल्डर संरचना — महत्वपूर्ण फाइलें
- `src/ai/` — Genkit + AI flows
  - `genkit.ts` — Genkit कॉन्फ़िग (Google Gemini plugin और डिफ़ॉल्ट मॉडल)।
  - `flows/` — AI flows:
    - `generate-recipes-from-ingredients.ts` — मुख्य रेसिपी जेनरेशन फ्लो (zod स्कीमा + कन्करेंसी/रीट्राई/टाइमआउट + टेम्पलेट फॉलबैक)
    - `image-to-ingredients.ts` — इमेज से इंग्रेडिएन्ट निकालने का फ्लो
    - `voice-to-ingredients.ts` — वॉइस से इंग्रेडिएन्ट निकालने का फ्लो
    - `translate.ts` (अगर मौजूद) — सर्वर-साइड ट्रांसलेट फ्लो
- `src/app/` — Next.js app एवं server actions
  - `actions.ts` — सर्वर-एक्सपोज़्ड फंक्शन्स (`getRecipes`, `getIngredientsFromImage`, `getIngredientsFromVoice`) जो AI फ्लोज़ को कॉल करते हैं।
  - `api/` — छोटे REST endpoints (translate, saved, history, tts-stub)
  - `page.tsx`, `layout.tsx` — एप का UI लेआउट और पेज
- `src/components/whisper-chef/` — फीचर-केंद्रित UI (input tabs, recipe card, audio player आदि)
- `src/lib/` — यूटिलिटी और कैश
  - `recipe-cache.ts` — इन-मेमोरी TTL cache (getFromCache, setInCache)
  - `recipe-templates.ts` — त्वरित टेम्पलेट-आधारित रेसिपीस
  - `i18n/` — स्थानीयकरण फ़ाइलें और `useTranslation()`
- `data/` — फाइल-बैक्ड persistence: `history.json`, `saved.json`

## आर्किटेक्चरल फ्लो (डेटा/कॉल प्रवाह)
1. यूज़र UI (text/image/voice) से इंग्रेडिएन्ट देता है (`ingredient-input-tabs.tsx`).
2. UI `src/app/actions.ts` के सर्वर-एक्शन (जैसे `getRecipes`) को कॉल करता है।
3. `getRecipes` -> `generateRecipesFromIngredients` (AI flow):
   - पहले इन-मेमोरी cache (`recipe-cache.ts`) चेक होता है।
   - यदि cache मौजूद है तो तुरंत रिटर्न.
   - त्वरित टेम्पलेट-आधारित रेसिपी तुरंत रिटर्न की जाती हैं (UX के लिए) और असल AI जेनरेशन बैकग्राउंड/असिंक्रोनस रूप से चलाई जाती है।
   - AI से मिलने पर cache अपडेट किया जाता है (10 मिनट का TTL जैसा कोड में दिखता है)।
4. यदि `locale` अनरोपित है, तो सर्वर `translate` flow का उपयोग कर आउटपुट का स्थानीयकरण कर सकता है (जैसा README/flows में दर्शाया है)।
5. AudioPlayer क्लाइंट पक्ष पर ब्राउज़र SpeechSynthesis का उपयोग करता है; यदि ब्राउज़र वॉइस उपलब्ध न हो तो `/api/tts` (stub) या सर्वर-साइड TTS लगाया जा सकता है।

## AI-पहिए (Genkit / Google Gemini)
- `src/ai/genkit.ts` में Genkit सेटअप किया गया है और `@genkit-ai/google-genai` प्लगइन जोड़ा गया है।
- डिफ़ॉल्ट मॉडल: `process.env.GENKIT_MODEL` या `googleai/gemini-2.5-flash` (फाइल में देखा गया)।
- Flows `ai.defineFlow` और `ai.definePrompt` का उपयोग करते हैं, zod से इनपुट/आउटपुट स्कीमा बंधे हैं।
- AI कॉल पर retry/backoff और timeout (e.g., 65s timeout) हैं ताकि UI को तेज़ फीडबैक मिल सके और लंबी AI कॉल्स के लिए fallback टेम्पलेट दें।

## कैशिंग और फॉलबैक रणनीति
- `src/lib/recipe-cache.ts` — TTL आधारित इन-मेमोरी cache जो locale-scope भी सपोर्ट करता है (cache key में locale जोड़कर)।
- `generate-recipes-from-ingredients` फ्लो में:
  - तुरंत टेम्पलेट-बेस्ड "quick recipes" बनाकर लौटाया जाता है ताकि UX तुरंत रिस्पॉन्स दे सके।
  - AI जेनरेशन सफल होने पर cache अपडेट करता है और अगले request पर AI-जनरेटेड रेसिपी मिलती हैं।
  - Timeout या त्रुटि होने पर quick templates तुरंत रिटर्न और बैकग्राउंड में AI कोशिश होती रहती है (cache अपडेट के लिए)।

## i18n (स्थानीयकरण)
- `src/lib/i18n/locales/*.json` — `en`, `hi`, `bn`, `ta`, `te`, `mr`, आदि मौजूद हैं।
- RootLayout क्लाइंट/सर्वर दोनों पर locale cookie (`whisperchef_locale`) पढ़ता/लिखता है और क्लाइंट पर localStorage में persist करता है।
- AudioPlayer पहले टेक्स्ट को `/api/translate` से translate करवा सकता है और फिर browser SpeechSynthesis को बोलने के लिए भेजता है।

## डेवलपमेंट और रन प्रक्रिया (स्टेप-बाय-स्टेप)
1. आवश्यकताएँ:
   - Node.js (v18+), npm
   - Genkit CLI (developer server) — प्रोजेक्ट `package.json` में `genkit-cli` और `genkit` dependencies हैं
2. .env बनाएं और GEMINI_API_KEY जोड़ें:
   - `.env` या `.env.local` में `GEMINI_API_KEY=your_api_key_here`
3. निर्भरताएँ इंस्टॉल करें:
   - `npm install`
4. डेवलपमेंट सर्वर चलाएँ (दो टर्मिनल):
   - Frontend: `npm run dev` (Next.js dev server) — पोर्ट 9002 (project scripts में बताया गया)
   - Genkit AI server: `npm run genkit:dev` — Genkit UI पोर्ट आमतौर पर 4000
5. अगर टाइप-चेक/बिल्ड करना हो:
   - `npm run typecheck` (tsc)
   - `npm run build` (production build)

## जहाँ सुधार/विकास के लिए जगह है (प्रोअक्टिव सुझाव)
- Server-side TTS का scaffold पहले से मौजूद है; इसे किसी क्लाउड TTS (Google Cloud TTS / AWS Polly / Azure TTS) से जोड़कर स्थानीय भाषाओं के लिए consistent output दें।
- AI मॉडल के error/latency आँकड़े कैप्चर करने के लिए telemetry या logging जोड़ें (Genkit/dev UI सीमांत, पर विस्तृत logs मदद करेंगे)।
- Cache invalidation hooks: जब recipe templates या translation data बदलें, cache साफ़ करने के api/हुक्स बनाएं।
- E2E टेस्ट (Playwright) जोड़ें — एक छोटा टेस्ट: locale बदले, इंग्रेडिएन्ट डालें, रेसिपी जनरेट करें और UI text का प्रमाण लें।

## "knsesoftware" का संदर्भ
- रिपोज़िटरी में 'kns', 'knse' या 'knsesoftware' के लिए मैंने खोज की, लेकिन कोई स्पष्ट रेफ़रेंस नहीं मिला।
- यदि आपका आशय किसी बाहरी टूल/लाइब्रेरी से है, तो कृपया उसका पूरा नाम या कोड/फ़ाइल बताइए — मैं उसे डॉक्यूमेंट में जोड़ दूँगा और बताऊँगा कि वह कहाँ उपयोग हुआ है और कैसे।

## उपयोगी फ़ाइल/रूटिंग संदर्भ (फाइंड फास्ट लिंक्स)
- AI कॉन्फ़िग: `src/ai/genkit.ts`
- मेन रेसिपी फ्लो: `src/ai/flows/generate-recipes-from-ingredients.ts`
- सर्वर एक्शन्स: `src/app/actions.ts`
- कैश: `src/lib/recipe-cache.ts`
- i18n लोकल फाइलें: `src/lib/i18n/locales/*.json`
- डेटा persistence: `data/saved.json`, `data/history.json`

## किस रूप में और आगे क्या करूँ?
- मैंने यह डॉक (`docs/Project-Technology-and-Process.md`) Markdown में बनाया ताकि आप सीधे Git में देख/एडिट कर सकें।
- अगर आप वर्ड/Docx फ़ॉर्मेट चाहते हैं, तो कहें — मैं वही Markdown को Word में कन्वर्ट कर के `docs/Project-Technology-and-Process.docx` भी बना सकता/सकती हूँ (या आपको .docx देने के लिए एक टूल-स्क्रिप्ट बना दूँ)।
- या, मैं यह डॉक अंग्रेज़ी में भी प्रेसाइज़ वर्ज़न बना दूँ अगर चाहिए।

---

यदि कुछ और जोड़ना है (उदाहरण: लाइसेंस नोट, कॉन्ट्रिब्यूशन गाइड, या `api/tts` का एक वास्तविक इम्प्लीमेंटेशन), बताइए — मैं अगला स्टेप बना कर लागू कर दूँगा।
