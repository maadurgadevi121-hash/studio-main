"use client";
import React, { createContext, useContext, useEffect, useState } from 'react';
import { SUPPORTED_LOCALES, getLocaleFromStorage, setLocaleToStorage, t as translate } from './index';

type I18nContextShape = {
  locale: string;
  setLocale: (loc: string) => void;
  t: (key: string, fallback?: string) => string | undefined;
  availableLocales: readonly string[];
};

const I18nContext = createContext<I18nContextShape | null>(null);

export function useI18nContext() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18nContext must be used within TranslationProvider');
  return ctx;
}

const setLocaleAndStore = (loc: string, setState: (l: string) => void) => {
  setState(loc);
  setLocaleToStorage(loc);
  // Also try to persist to cookie and update html attributes so server-side
  // rendering can pick up the new locale on the next request / refresh.
  try {
    document.cookie = `whisperchef_locale=${loc}; path=/; max-age=31536000; SameSite=Lax`;
  } catch (e) {}
  try {
    document.documentElement.lang = loc;
    document.documentElement.setAttribute('data-locale', loc);
  } catch (e) {}
};

export function TranslationProvider({ children, initialLocale }: { children: React.ReactNode; initialLocale?: string }) {
  // Use an optional server-provided initialLocale to guarantee the client
  // initializes to the same locale the server used during SSR. This avoids
  // transient hydration mismatches where children render with a different
  // locale before the provider syncs.
  const [locale, setLocaleState] = useState<string>(() => {
    try {
      if (initialLocale) return initialLocale;
      // Prefer locale set on the server-rendered document element (layout.tsx
      // writes `data-locale` and `lang`) so the client initializes to the same
      // value and avoids hydration mismatches. Fall back to localStorage.
      if (typeof document !== 'undefined') {
        const docLocale = document.documentElement.getAttribute('data-locale') || document.documentElement.lang;
        if (docLocale) return docLocale;
        // try cookie as a fallback
        const match = document.cookie.match(/(?:^|;)\s*whisperchef_locale=([^;]+)/);
        if (match && match[1]) return match[1];
      }
      return getLocaleFromStorage();
    } catch (e) {
      return 'en';
    }
  });

  useEffect(() => {
    // Expose a global context for components that import the i18n module directly.
    try {
      (window as any).__WHISPERCHEF_I18N_CONTEXT__ = {
        locale,
        setLocale: (loc: string) => {
          setLocaleToStorage(loc);
          setLocaleState(loc);
          try { document.cookie = `whisperchef_locale=${loc}; path=/; max-age=31536000; SameSite=Lax`; } catch (e) {}
          // also update html attributes so server-side fonts can be approximated client-side
          try {
            document.documentElement.lang = loc;
            document.documentElement.setAttribute('data-locale', loc);
          } catch (e) {}
        },
        t: (key: string, fallback?: string) => translate(key, locale, fallback),
        availableLocales: SUPPORTED_LOCALES,
      } as I18nContextShape;
    } catch (e) {}
  }, [locale]);

  // Helper to set locale that keeps everything in sync
  const setLocale = (loc: string) => {
    if (!(SUPPORTED_LOCALES as unknown as string[]).includes(loc)) return;
    setLocaleAndStore(loc, setLocaleState);
  };

  const ctx: I18nContextShape = {
    locale,
    setLocale,
    t: (key: string, fallback?: string) => translate(key, locale, fallback),
    availableLocales: SUPPORTED_LOCALES,
  };

  return (
    <I18nContext.Provider value={ctx}>
      {children}
    </I18nContext.Provider>
  );
}

export default TranslationProvider;
