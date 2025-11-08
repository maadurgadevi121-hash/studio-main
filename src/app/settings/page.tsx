
"use client";
import { useEffect, useState, useRef } from "react";
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { SUPPORTED_LOCALES, getLocaleFromStorage, setLocaleToStorage, t } from '@/lib/i18n';
import { ChevronUp } from 'lucide-react';

const sections = [
  { id: 'theme', label: 'Theme Settings', icon: '🎨' },
  { id: 'language', label: 'Language', icon: '🌐' },
  { id: 'privacy', label: 'Privacy & Data', icon: '🔒' },
] as const;

export default function SettingsPage() {
  const [selectedLocale, setSelectedLocale] = useState<string>(getLocaleFromStorage());
  const [showScrollTop, setShowScrollTop] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Persist selection when changed and force reload to apply changes
    try {
      setLocaleToStorage(selectedLocale);
      // Force a page reload to apply the new language
      window.location.reload();
    } catch (e) {
      console.error('Failed to update locale:', e);
    }
  }, [selectedLocale]);

  useEffect(() => {
    function onScroll() {
      if (!mainRef.current) return;
      setShowScrollTop(mainRef.current.scrollTop > 200);
    }
    const main = mainRef.current;
    if (main) {
      main.addEventListener('scroll', onScroll);
      return () => main.removeEventListener('scroll', onScroll);
    }
  }, []);

  // Smooth scroll helper
  function scrollToId(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col">
      {/* Mobile section nav */}
      <div className="lg:hidden px-4 py-3 border-b bg-gradient-to-r from-pink-50 to-yellow-50 dark:from-gray-900 dark:to-gray-800">
        <Select onValueChange={(id) => scrollToId(id)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Jump to section..." />
          </SelectTrigger>
          <SelectContent>
            {sections.map(({ id, label, icon }) => (
              <SelectItem key={id} value={id}>
                <span className="flex items-center gap-2">
                  <span>{icon}</span>
                  <span>{label}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Main content + desktop nav */}
      <div className="flex-1 flex gap-8 overflow-hidden">
        {/* Main scrollable content */}
        <div ref={mainRef} className="flex-1 overflow-y-auto px-4 lg:px-8 py-6">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-2xl font-bold mb-6 text-gradient-food drop-shadow">{t('settings') || 'Settings'}</h1>

            {/* Theme Settings Section */}
            <section id="theme" className="mb-8 p-6 rounded-2xl bg-gradient-to-br from-yellow-100 via-pink-50 to-lime-100 dark:from-yellow-800/50 dark:via-pink-900/50 dark:to-lime-900/50 shadow-lg backdrop-blur-sm">
              <h2 className="font-bold text-lg mb-2 text-orange-700 dark:text-yellow-200">{t('theme_settings') || 'Theme Settings'}</h2>
              {/* ...existing theme controls here if any... */}
              <div className="mt-4">
                <Label>Theme preview</Label>
                <div className="mt-2 p-4 rounded-md bg-white/90 dark:bg-gray-800/90 border backdrop-blur-sm">
                  Light / Dark preview area
                </div>
              </div>
            </section>

            {/* Language Settings Section */}
            <section id="language" className="mb-8 p-6 rounded-2xl bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-50 dark:from-emerald-900/50 dark:via-emerald-800/50 dark:to-emerald-900/50 shadow-lg backdrop-blur-sm">
              <h2 className="font-bold text-lg mb-2 text-emerald-700 dark:text-emerald-200">{t('select_language_label') || 'Language'}</h2>
              <div className="mt-2">
                <Label htmlFor="locale-select" className="mb-2">{t('select_language') || 'Select language'}</Label>
                <Select value={selectedLocale} onValueChange={(v) => setSelectedLocale(v)}>
                  <SelectTrigger id="locale-select" className="w-full max-w-xs">
                    <SelectValue placeholder={t('select_language') || 'Select language'} />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_LOCALES.map((loc) => {
                      const languageNames: Record<string, string> = {
                        'en': 'English',
                        'hi': 'हिंदी',
                        'mr': 'मराठी',
                        'bn': 'বাংলা',
                        'ta': 'தமிழ்',
                        'te': 'తెలుగు',
                        'kn': 'ಕನ್ನಡ',
                        'ml': 'മലയാളം',
                        'gu': 'ગુજરાતી'
                      };
                      return (
                        <SelectItem key={loc} value={loc}>
                          <span className="font-medium">{languageNames[loc] || loc.toUpperCase()}</span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </section>

            {/* Privacy & Data Settings Section (placeholder) */}
            <section id="privacy" className="mb-8 p-6 rounded-2xl bg-gradient-to-br from-gray-100 via-gray-50 to-gray-200 dark:from-gray-800/50 dark:via-gray-900/50 dark:to-gray-800/50 shadow-lg backdrop-blur-sm">
              <h2 className="font-bold text-lg mb-2 text-gray-700 dark:text-gray-200">{t('privacy_settings') || 'Privacy & Data Settings'}</h2>
              <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                You can clear history, manage saved recipes, and control local data here.
              </div>
            </section>
          </div>
        </div>

        {/* Right: toc + quick actions */}
        <aside className="w-56 hidden lg:block">
          <div className="sticky top-24 space-y-3">
            <div className="p-4 rounded-lg bg-white/80 dark:bg-gray-800/80 border shadow backdrop-blur-sm">
              <div className="font-semibold mb-2 text-gray-900 dark:text-gray-100">Jump to</div>
              <nav className="flex flex-col gap-2">
                {sections.map(({ id, label, icon }) => (
                  <button
                    key={id}
                    onClick={() => scrollToId(id)}
                    className="flex items-center gap-2 px-2 py-1.5 text-left text-sm text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <span>{icon}</span>
                    <span>{label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </aside>
      </div>

      {/* Floating scroll to top button */}
      <Button
        variant="outline"
        size="icon"
        className={`fixed bottom-6 right-6 rounded-full shadow-lg transition-opacity duration-200 ${
          showScrollTop ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <ChevronUp className="h-4 w-4" />
      </Button>
    </div>
  );
}
