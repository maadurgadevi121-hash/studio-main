import { z } from 'genkit';
import { ai } from '../genkit';
import { checkQuota, getQuotaReset } from '@/lib/rate-limiter';
import { getCachedTranslation, setCachedTranslation } from '@/lib/translation-cache';
// Import local locale dictionaries to provide a cheap, server-side translation
// lookup for short ingredient names and common tokens to avoid calling the
// generative model for every small string (this reduces quota pressure).
import en from '@/lib/i18n/locales/en.json';
import hi from '@/lib/i18n/locales/hi.json';
import mr from '@/lib/i18n/locales/mr.json';
import bn from '@/lib/i18n/locales/bn.json';
import ta from '@/lib/i18n/locales/ta.json';
import te from '@/lib/i18n/locales/te.json';
import kn from '@/lib/i18n/locales/kn.json';
import ml from '@/lib/i18n/locales/ml.json';
import gu from '@/lib/i18n/locales/gu.json';
// Short local dictionaries with common ingredient/unit tokens to reduce model calls
import hiShort from '@/lib/i18n/local-dictionary/hi.json';
import mrShort from '@/lib/i18n/local-dictionary/mr.json';
import bnShort from '@/lib/i18n/local-dictionary/bn.json';
import taShort from '@/lib/i18n/local-dictionary/ta.json';
import teShort from '@/lib/i18n/local-dictionary/te.json';
import knShort from '@/lib/i18n/local-dictionary/kn.json';
import mlShort from '@/lib/i18n/local-dictionary/ml.json';
import guShort from '@/lib/i18n/local-dictionary/gu.json';

const LOCAL_DICTS: Record<string, any> = {
  en, hi, mr, bn, ta, te, kn, ml, gu,
};

const SHORT_DICTS: Record<string, Record<string, string>> = {
  hi: hiShort,
  mr: mrShort,
  bn: bnShort,
  ta: taShort,
  te: teShort,
  kn: knShort,
  ml: mlShort,
  gu: guShort,
};

function toSlug(s: string) {
  return String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[\s\/\\]+/g, '_')
    .replace(/[^a-z0-9_\-]/g, '');
}

// Try a cheap local lookup for short tokens (ingredients, units, simple phrases).
function localLookup(text: string, target: string): string | null {
  if (!text || !target) return null;
  const dict = LOCAL_DICTS[target];
  if (!dict) return null;

  // Prefer looking up in an `ingredients` map if present
  try {
    const key = toSlug(text);
    if (dict.ingredients && typeof dict.ingredients === 'object') {
      const v = dict.ingredients[key];
      if (v && typeof v === 'string') return v;
    }

    // Fallback: top-level direct keys (exact match)
    const top = dict[key];
    if (top && typeof top === 'string') return top;
    // Also check the short token dictionaries (common ingredient/unit tokens)
    try {
      const short = SHORT_DICTS[target];
      if (short && typeof short === 'object') {
        const s = short[key];
        if (s && typeof s === 'string') return s;
      }
    } catch (e) {
      // ignore
    }
  } catch (e) {
    // ignore and fallthrough
  }
  return null;
}

// Schema for translation input
const TranslateInputSchema = z.object({
  text: z.string().describe('Text to translate'),
  target: z.string().describe('Target language code (e.g., hi, bn, ta)'),
});

// Schema for translation output
const TranslateOutputSchema = z.object({
  translated: z.string().describe('Translated text'),
  target: z.string().describe('Target language used'),
});

export type TranslateInput = z.infer<typeof TranslateInputSchema>;
export type TranslateOutput = z.infer<typeof TranslateOutputSchema>;

// Define the translation prompt (fallback)
const prompt = ai.definePrompt({
  name: 'translatePrompt',
  input: { schema: TranslateInputSchema },
  output: { schema: TranslateOutputSchema },
  prompt: `You are a professional translator. Translate the following text into the target language.
Please maintain any formatting, special characters, and numbers exactly as they appear.

Input text: {{text}}
Target language code: {{target}}

Guidelines:
- Keep numbers, measurements, and units in their original format
- Preserve any markdown or HTML formatting
- Keep food names culturally relevant (e.g., 'chapati' stays as a local word)
- Maintain cooking terms accurately in the target language
- Keep special characters and punctuation intact
`,
});

// Exported translate function: prefer Google Translate REST API if GOOGLE_TRANSLATE_API_KEY is set,
// otherwise fall back to the Genkit prompt-based translator.
export async function translate(input: TranslateInput): Promise<TranslateOutput> {
  // 1. First check cache
  const cached = getCachedTranslation(input.text, input.target);
  if (cached) {
    return { translated: cached, target: input.target };
  }

  // 2. Then try local dictionary lookup (fast and free)
  const localTranslation = localLookup(input.text, input.target);
  if (localTranslation) {
    setCachedTranslation(input.text, input.target, localTranslation);
    return { translated: localTranslation, target: input.target };
  }

  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  // 3. Try Google Translate if API key is available
  if (apiKey) {
    try {
      const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: input.text, target: input.target, format: 'text' }),
      });
      const json = await res.json();
      const translated = json?.data?.translations?.[0]?.translatedText;
      if (translated) {
        return { translated, target: input.target };
      }
      // fallthrough to prompt if API didn't return expected shape
    } catch (e) {
      console.error('Google Translate API error:', e);
      // fall back to prompt-based translation below
    }
  }

  // Fallback: use Genkit prompt-based translation (may use the same model as other flows)
  // If no Google API key is available, try a cheap local lookup for short tokens
  // (ingredient names, unit tokens) to avoid hitting the generative API for many
  // small strings. Only call the LLM prompt for longer blocks of text.
  if (!apiKey) {
    const lookup = localLookup(input.text, input.target);
    if (lookup) return { translated: lookup, target: input.target };

    // Previously, short texts (single tokens) were returned as-is when there was
    // no Google API key and no local mapping to avoid model calls. Remove that
    // silent fallback so callers receive an actual translated string when
    // possible. This means we'll call the prompt-based translator even for
    // short tokens when no API key is present (may increase LLM usage).
  }

  // Check quota before making API call (increased to 30 requests per minute)
  if (!checkQuota('translation_api', 30, 60000)) {
    const resetMs = getQuotaReset('translation_api');
    console.log(`Translation quota exceeded. Reset in ${Math.ceil(resetMs / 1000)}s`);
    // Try local dictionary first
    const lookup = localLookup(input.text, input.target);
    if (lookup) return { translated: lookup, target: input.target };
    
    // If no local translation, try to split into words and translate each
    if (input.text.includes(' ')) {
      const words = input.text.split(/\s+/);
      const translated = words.map(word => {
        const lookup = localLookup(word, input.target);
        return lookup || word;
      }).join(' ');
      if (translated !== input.text) {
        return { translated, target: input.target };
      }
    }
    // Return original text if no translation found
    return { translated: input.text, target: input.target };
  }



  try {
    const { output } = await prompt(input as any);
    return output!;
  } catch (err: any) {
    const msg = String(err?.message || '');
      if (msg.includes('429') || msg.toLowerCase().includes('too many requests') || msg.includes('generate_content_free_tier_requests')) {
        console.log('Translation quota exceeded, using local dictionary fallback');
        const lookup = localLookup(input.text, input.target);
        if (lookup) return { translated: lookup, target: input.target };
        // Word-by-word fallback
        if (input.text.includes(' ')) {
          const words = input.text.split(/\s+/);
          const translated = words.map(word => {
            const lookup = localLookup(word, input.target);
            return lookup || word;
          }).join(' ');
          if (translated !== input.text) {
            return { translated, target: input.target };
          }
        }
      }    console.error('Translation prompt failed:', err);
    return { translated: input.text, target: input.target };
  }
}

// Batch translate multiple strings in one call when possible.
export async function batchTranslate(texts: string[], target: string): Promise<string[]> {
  // First check cache and local dictionary for all texts
  const results = texts.map(text => {
    const cached = getCachedTranslation(text, target);
    if (cached) return cached;
    
    const local = localLookup(text, target);
    if (local) {
      setCachedTranslation(text, target, local);
      return local;
    }
    
    return null;
  });
  
  // If all texts were found in cache/local, return early
  if (!results.includes(null)) {
    return results as string[];
  }
  
  // Get texts that need translation
  const needTranslation = texts.filter((_, i) => results[i] === null);
  
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!texts || texts.length === 0) return [];

  if (apiKey) {
    try {
      const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: texts, target, format: 'text' }),
      });
      const json = await res.json();
      const translations = json?.data?.translations || [];
      const googleResults = translations.map((t: any) => t.translatedText || '');
      
      // Cache the Google translations
      needTranslation.forEach((text, i) => {
        if (googleResults[i]) {
          setCachedTranslation(text, target, googleResults[i]);
        }
      });
      
      // Merge with cached/local results
      return texts.map((text, i) => {
        if (results[i] !== null) return results[i];
        const translationIndex = needTranslation.indexOf(text);
        return translationIndex >= 0 ? googleResults[translationIndex] : text;
      });
    } catch (e) {
      console.error('Google batch translate error:', e);
      // fall back to per-item translate
    }
  }

  // Fallback: iterate sequentially through prompt-based translate to respect quotas
  const out: string[] = [];
  for (const t of needTranslation) {
    try {
      // Try word-by-word translation for longer texts
      if (t.includes(' ')) {
        const words = t.split(/\s+/);
        const translatedWords = await Promise.all(words.map(async word => {
          const cached = getCachedTranslation(word, target);
          if (cached) return cached;
          
          const lookup = localLookup(word, target);
          if (lookup) {
            setCachedTranslation(word, target, lookup);
            return lookup;
          }
          
          if (checkQuota('translation_api', 50, 60000)) {
            const r = await translate({ text: word, target });
            return r.translated;
          }
          return word;
        }));
        const translated = translatedWords.join(' ');
        setCachedTranslation(t, target, translated);
        out.push(translated);
        continue;
      }

      // For single words, try prompt-based translation if quota allows
      if (checkQuota('translation_api', 50, 60000)) {
        const r = await translate({ text: t, target });
        out.push(r.translated);
        continue;
      }
      
      // If quota exceeded, use original text
      out.push(t);
    } catch (e) {
      console.error('batchTranslate fallback error for item', t, e);
      out.push(t);
    }
  }
  
  // Merge with cached/local results
  return texts.map((text, i) => {
    if (results[i] !== null) return results[i];
    const translationIndex = needTranslation.indexOf(text);
    return translationIndex >= 0 ? out[translationIndex] : text;
  });
}