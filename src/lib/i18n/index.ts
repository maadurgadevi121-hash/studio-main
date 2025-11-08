import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';
import bn from './locales/bn.json';
import ta from './locales/ta.json';
import te from './locales/te.json';
import kn from './locales/kn.json';
import ml from './locales/ml.json';
import gu from './locales/gu.json';

export const SUPPORTED_LOCALES = ['en', 'hi', 'mr', 'bn', 'ta', 'te', 'kn', 'ml', 'gu'] as const;
type LocaleCode = typeof SUPPORTED_LOCALES[number];

const LOCALES: Record<string, Record<string, any>> = {
  en,
  hi,
  mr,
  bn,
  ta,
  te,
  kn,
  ml,
  gu,
};

export function getLocaleFromStorage(): LocaleCode {
  if (typeof window === 'undefined') return 'en';

  // First, prefer the html attributes if present. The server writes
  // `lang`/`data-locale` on the root element so the client can initialize
  // to the same locale during hydration and avoid mismatches.
  try {
    const docLocale = document.documentElement.getAttribute('data-locale') || document.documentElement.lang;
    if (docLocale && SUPPORTED_LOCALES.includes(docLocale as LocaleCode)) return docLocale as LocaleCode;
  } catch (e) {}

  // Then try to get from cookie (reliable across page refreshes)
  try {
    const match = document.cookie.match(/(?:^|;)\s*whisperchef_locale=([^;]+)/);
    if (match && match[1] && SUPPORTED_LOCALES.includes(match[1] as LocaleCode)) {
      return match[1] as LocaleCode;
    }
  } catch (e) {}

  // Then try localStorage
  try {
    const v = window.localStorage.getItem('whisperchef_locale') || window.localStorage.getItem('locale'); // fallback for old key
    if (!v) return 'en';
    return (SUPPORTED_LOCALES.includes(v as LocaleCode) ? v : 'en') as LocaleCode;
  } catch (e) {
    return 'en';
  }
}

export function setLocaleToStorage(locale: string) {
  if (typeof window === 'undefined') return;
  if (!SUPPORTED_LOCALES.includes(locale as LocaleCode)) return;
  try {
    window.localStorage.setItem('whisperchef_locale', locale);
  } catch (e) {}
  // Keep cookie and html attributes in sync for SSR and hydration safety.
  try { document.cookie = `whisperchef_locale=${locale}; path=/; max-age=31536000; SameSite=Lax`; } catch (e) {}
  try { document.documentElement.lang = locale; document.documentElement.setAttribute('data-locale', locale); } catch (e) {}
}

// Simple lookup helper. Key supports dot paths like 'settings.title'
export function t(key: string, locale?: string, fallback?: string): string | undefined {
  const loc = (locale || getLocaleFromStorage()) as string;
  const dict = LOCALES[loc];
  if (!dict) return fallback || LOCALES['en'][key] || key;

  const parts = key.split('.');
  let cur: any = dict;
  for (const p of parts) {
    if (cur == null) {
      // Try English fallback first, then the provided fallback, then the key itself
      return LOCALES['en'][key] || fallback || key;
    }
    cur = cur[p];
  }
  if (typeof cur === 'string') return cur;
  
  // If translation is missing, try English, then fallback, then key
  const enValue = LOCALES['en'][key];
  return enValue || fallback || key;
}

// No longer exporting a plain object as default - provide the useTranslation hook as the default export.
// Provide a default `useTranslation` hook for components that import the module as default.
// Many components call `const { t } = useTranslation()` so expose that shape.
export function useTranslation() {
  // Lightweight client-safe translation hook that avoids useSyncExternalStore
  // to prevent React runtime internal errors. It reads the provider snapshot
  // if available on window, otherwise falls back to localStorage/cookie.
  if (typeof window !== 'undefined') {
    // Use React hooks dynamically to avoid circular import in module scope
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const React = require('react');
    const [snapshot, setSnapshot] = React.useState(() => {
      const ctx = (window as any).__WHISPERCHEF_I18N_CONTEXT__;
      if (ctx && typeof ctx.locale === 'string' && typeof ctx.t === 'function') return ctx;
      const locale = getLocaleFromStorage();
      return {
        locale,
        t: (k: string, f?: string) => t(k, locale, f),
        setLocale: (loc: string) => setLocaleToStorage(loc),
        availableLocales: SUPPORTED_LOCALES,
      } as any;
    });

    React.useEffect(() => {
      const cb = () => {
        const ctx = (window as any).__WHISPERCHEF_I18N_CONTEXT__;
        if (ctx && typeof ctx.locale === 'string' && typeof ctx.t === 'function') setSnapshot(ctx);
      };
      if (!(window as any).__WHISPERCHEF_I18N_SUBSCRIBERS__) (window as any).__WHISPERCHEF_I18N_SUBSCRIBERS__ = [];
      (window as any).__WHISPERCHEF_I18N_SUBSCRIBERS__.push(cb);
      // ensure we capture immediate context if provider already mounted
      cb();
      return () => {
        try {
          const arr = (window as any).__WHISPERCHEF_I18N_SUBSCRIBERS__ as Array<() => void>;
          const idx = arr.indexOf(cb);
          if (idx >= 0) arr.splice(idx, 1);
        } catch (e) {}
      };
    }, []);

    return {
      t: (key: string, fallback?: string) => snapshot && snapshot.t ? snapshot.t(key, fallback) : t(key, snapshot?.locale, fallback),
      locale: snapshot?.locale || getLocaleFromStorage(),
      setLocale: (loc: string) => {
        if (snapshot && snapshot.setLocale) snapshot.setLocale(loc);
        else setLocaleToStorage(loc);
      },
      availableLocales: SUPPORTED_LOCALES,
    };
  }

  // Server or no-window fallback
  const locale = getLocaleFromStorage();
  return {
    t: (key: string, fallback?: string) => t(key, locale, fallback),
    locale,
    setLocale: (loc: string) => setLocaleToStorage(loc),
    availableLocales: SUPPORTED_LOCALES,
  };
}

// Default export: the useTranslation hook (callable by components that import default)
export default useTranslation;
