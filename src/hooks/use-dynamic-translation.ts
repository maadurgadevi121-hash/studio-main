import { useState, useEffect } from 'react';
import { useI18nContext } from '@/lib/i18n/TranslationProvider';
import { translate, batchTranslate } from '@/lib/i18n/translate-client';

export function useDynamicTranslation(text: string) {
  const { locale } = useI18nContext();
  const [translated, setTranslated] = useState(text);

  useEffect(() => {
    let isMounted = true;

    async function translateText() {
      if (locale === 'en' || !text) {
        if (isMounted) setTranslated(text);
        return;
      }

      try {
        const result = await translate({ text, target: locale });
        if (isMounted) {
          setTranslated(result.translated);
        }
      } catch (error) {
        console.error('Translation error:', error);
        if (isMounted) {
          setTranslated(text); // Fallback to original text
        }
      }
    }

    translateText();

    return () => {
      isMounted = false;
    };
  }, [text, locale]);

  return translated;
}

export function useDynamicArrayTranslation(texts: string[]) {
  const { locale } = useI18nContext();
  const [translated, setTranslated] = useState(texts);

  useEffect(() => {
    let isMounted = true;

    async function translateTexts() {
      if (locale === 'en' || !texts.length) {
        if (isMounted) setTranslated(texts);
        return;
      }

      try {
        const results = await batchTranslate(texts, locale);
        if (isMounted) {
          setTranslated(results);
        }
      } catch (error) {
        console.error('Translation error:', error);
        if (isMounted) {
          setTranslated(texts); // Fallback to original texts
        }
      }
    }

    translateTexts();

    return () => {
      isMounted = false;
    };
  }, [texts.join('|'), locale]); // Join texts to create a stable dependency

  return translated;
}