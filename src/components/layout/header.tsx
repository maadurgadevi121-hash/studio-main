"use client";

import { ChefHat, Menu, History, BookMarked, LogIn, LogOut, User, Moon, Sun, Settings as SettingsIcon } from 'lucide-react';
import { useEffect, useState, memo } from 'react';
import { Globe } from 'lucide-react';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { SUPPORTED_LOCALES, t } from '@/lib/i18n';
import { useI18nContext } from '@/lib/i18n/TranslationProvider';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

interface SettingsSheetProps {
  theme: 'light' | 'dark';
  user: string | null;
  handleNavigation: (path: string) => void;
  savedCount: number;
  historyCount: number;
  handleThemeToggle: () => void;
  handleLogout: () => void;
}

const SettingsSheet = memo(({
  theme,
  user,
  handleNavigation,
  savedCount,
  historyCount,
  handleThemeToggle,
  handleLogout,
}: SettingsSheetProps) => {

  // i18n context (live)
  const { locale: ctxLocale, setLocale: ctxSetLocale, t: ctxT } = useI18nContext();
  const { toast } = useToast();
  // Locale selector state for the sheet (initialized from context)
  const [selectedLocale, setSelectedLocale] = useState<string>(ctxLocale || 'en');

  useEffect(() => {
    // keep local state in sync when context locale changes elsewhere
    setSelectedLocale(ctxLocale);
  }, [ctxLocale]);

  const handleClearHistory = () => {
    const raw = localStorage.getItem('whisperchef_user') || '';
    const username = raw.trim();
    if (!username) {
      // show a friendly localized notice
      try { toast({ title: ctxT('privacy.loginToClearTitle') || 'Not signed in', description: ctxT('privacy.loginToClearDesc') || 'Please sign in to clear your history.' }); } catch (e) {}
      return;
    }
    const key = `whisperchef_history_${username}`;
    localStorage.removeItem(key);
    try { window.dispatchEvent(new Event('profileUpdate')); } catch (e) {}
    try { toast({ title: ctxT('privacy.clearHistorySuccessTitle') || 'History cleared', description: ctxT('privacy.clearHistorySuccessDesc') || 'Your history was removed.' }); } catch (e) {}
    // reload to reflect changes across the app
    window.location.reload();
  };

  const handleClearSaved = () => {
    const raw = localStorage.getItem('whisperchef_user') || '';
    const username = raw.trim();
    if (!username) {
      try { toast({ title: ctxT('privacy.loginToClearTitle') || 'Not signed in', description: ctxT('privacy.loginToClearDesc') || 'Please sign in to clear your saved recipes.' }); } catch (e) {}
      return;
    }
    const key = `whisperchef_saved_recipes_${username}`;
    localStorage.removeItem(key);
    try { window.dispatchEvent(new Event('profileUpdate')); } catch (e) {}
    try { toast({ title: ctxT('privacy.clearSavedSuccessTitle') || 'Saved cleared', description: ctxT('privacy.clearSavedSuccessDesc') || 'Your saved recipes were removed.' }); } catch (e) {}
    window.location.reload();
  };

  return (
    <SheetContent side="right" className="max-w-xs w-full bg-gradient-to-br from-white via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 border-l-0 overflow-y-auto">
      <SheetHeader className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm pb-2">
        <SheetTitle className="text-xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-orange-400 dark:via-pink-400 dark:to-yellow-400 bg-clip-text text-transparent" suppressHydrationWarning>
          {ctxT('settings') || 'Settings'}
        </SheetTitle>
        <div className="flex flex-col items-center mb-6">
          {/* Profile Avatar */}
          <div className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center animate-spin-slow">
            {typeof window !== 'undefined' && localStorage.getItem('whisperchef_avatar') ? (
              <img src={localStorage.getItem('whisperchef_avatar')!} alt="Avatar" className="w-full h-full object-cover rounded-full" />
            ) : (
              <User className="w-7 h-7 text-white" />
            )}
          </div>
          {/* Username or Guest Label */}
          <div className="mt-2">
            {/* Ensure the pill background adapts in dark mode so text remains readable */}
            <span className="px-3 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full text-sm text-gray-900 dark:text-gray-100">
              {typeof window !== 'undefined' && localStorage.getItem('whisperchef_user')
                ? localStorage.getItem('whisperchef_user')
                : (ctxT('guest') || 'Guest')}
            </span>
          </div>
        </div>
      </SheetHeader>
      <div className="flex flex-col space-y-2" suppressHydrationWarning>
        {/* Saved Recipes */}
        <button
          onClick={() => handleNavigation('/saved')}
          className="w-full p-3 bg-pink-100 text-left rounded-lg flex items-center space-x-2 transition-shadow hover:shadow-md dark:bg-transparent dark:backdrop-blur-sm dark:shadow-none dark:hover:shadow-lg"
          suppressHydrationWarning
        >
          <BookMarked className="w-5 h-5 text-pink-600 dark:text-pink-300" />
                      <span className="text-pink-900 dark:text-pink-100 font-medium">{ctxT('savedRecipes') || 'Saved Recipes'}</span>
          </button>

          {/* History */}
          <button
            onClick={() => handleNavigation('/history')}
            className="w-full p-3 bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/40 dark:to-blue-900/40 text-left rounded-lg flex items-center space-x-2 transition-all hover:shadow-md dark:hover:shadow-cyan-500/20 hover:-translate-y-0.5"
            suppressHydrationWarning
          >
            <History className="w-5 h-5 text-cyan-600 dark:text-cyan-300" />
            <span className="text-cyan-900 dark:text-cyan-100 font-medium">{ctxT('history') || 'History'}</span>
        </button>

        {/* (removed duplicate History button) */}

        {/* Profile Section */}
        <div className="pt-2">
          <div className="text-sm font-medium mb-2 text-gray-900 dark:text-gray-100" suppressHydrationWarning>{ctxT('profileSettings') || 'Profile Settings'}</div>
          <button
            onClick={() => handleNavigation('/profile')}
            className="w-full p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/40 dark:to-pink-900/40 text-left rounded-lg flex items-center space-x-2 transition-all hover:shadow-md dark:hover:shadow-purple-500/20 hover:-translate-y-0.5"
            suppressHydrationWarning
          >
            <User className="w-5 h-5 text-purple-600 dark:text-purple-300" />
            <span className="text-purple-900 dark:text-purple-100 font-medium" suppressHydrationWarning>{ctxT('profile') || 'Profile'}</span>
          </button>
        </div>

        {/* Theme Section */}
        <div className="pt-2">
          <div className="text-sm font-medium mb-2 text-gray-900 dark:text-gray-100" suppressHydrationWarning>{ctxT('themeSettings') || 'Theme Settings'}</div>
          <button
            onClick={handleThemeToggle}
            className="w-full p-3 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/40 dark:to-amber-900/40 text-left rounded-lg flex items-center space-x-2 transition-all hover:shadow-md dark:hover:shadow-orange-500/20 hover:-translate-y-0.5"
            suppressHydrationWarning
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-orange-600 dark:text-yellow-300" />
            ) : (
              <Moon className="w-5 h-5 text-orange-600 dark:text-yellow-300" />
            )}
            <span className="text-orange-900 dark:text-yellow-100 font-medium" suppressHydrationWarning>
              {theme === 'dark' ? (ctxT('lightMode') || 'Light Mode') : (ctxT('darkMode') || 'Dark Mode')}
            </span>
          </button>
        </div>

        {/* Language Selector */}
        <div className="pt-4">
          <div className="text-sm font-medium mb-2 text-gray-900 dark:text-gray-100" suppressHydrationWarning>{ctxT('language') || 'Language'}</div>
          <div className="w-full">
            {/* Native names for locales */}
            <Select value={selectedLocale} onValueChange={(v) => { setSelectedLocale(v); ctxSetLocale(v); }}>
              <SelectTrigger className="w-full p-3 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/40 dark:to-teal-900/40 rounded-lg text-left border border-emerald-200 dark:border-emerald-700 hover:border-emerald-300 dark:hover:border-emerald-600 transition-all hover:shadow-md dark:hover:shadow-emerald-500/20 hover:-translate-y-0.5">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-green-600 dark:text-green-300" />
                  <SelectValue placeholder={ctxT('selectLanguage') || 'Select language'} />
                </div>
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_LOCALES.map((loc) => {
                  const nativeNames: Record<string, string> = {
                    en: 'English',
                    hi: 'हिन्दी',
                    mr: 'मराठी',
                    bn: 'বাংলা',
                    ta: 'தமிழ்',
                    te: 'తెలుగు',
                    kn: 'ಕನ್ನಡ',
                    ml: 'മലയാളം',
                    gu: 'ગુજરાતી',
                  };
                  const label = nativeNames[loc] || loc.toUpperCase();
                  return (
                    <SelectItem key={loc} value={loc} className="font-native">
                      <span className="flex items-center gap-2">
                        <span className="font-medium">{label}</span>
                        <span className="text-xs text-gray-400">{loc.toUpperCase()}</span>
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Privacy & Data */}
        <div className="pt-2">
          <div className="text-sm font-medium mb-2 text-gray-900 dark:text-gray-100" suppressHydrationWarning>{ctxT('privacySettings') || 'Privacy & Data Settings'}</div>
          <button
            onClick={handleClearHistory}
            className="w-full p-3 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/40 dark:to-cyan-900/40 text-left rounded-lg flex items-center space-x-2 mb-2 transition-all hover:shadow-md dark:hover:shadow-blue-500/20 hover:-translate-y-0.5"
            suppressHydrationWarning
          >
            <History className="w-5 h-5 text-blue-600 dark:text-sky-300" />
            <span className="text-blue-900 dark:text-sky-100 font-medium" suppressHydrationWarning>{ctxT('clearHistory') || 'Clear History'}</span>
          </button>
          <button
            onClick={handleClearSaved}
            className="w-full p-3 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/40 dark:to-cyan-900/40 text-left rounded-lg flex items-center space-x-2 transition-all hover:shadow-md dark:hover:shadow-blue-500/20 hover:-translate-y-0.5"
            suppressHydrationWarning
          >
            <BookMarked className="w-5 h-5 text-blue-600 dark:text-sky-300" />
            <span className="text-blue-900 dark:text-sky-100 font-medium" suppressHydrationWarning>{ctxT('clearSaved') || 'Clear Saved'}</span>
          </button>
        </div>

        {/* Sign Out Button */}
        <button
          onClick={handleLogout}
          className="w-full mt-4 p-3 bg-gradient-to-r from-red-500 via-pink-500 to-orange-500 text-white rounded-lg flex items-center justify-center space-x-2 shadow-md hover:brightness-105 transition"
          suppressHydrationWarning
        >
          <LogOut className="w-5 h-5 text-white" />
          <span className="text-white font-semibold">{ctxT('signOut') || 'Sign Out'}</span>
        </button>
      </div>
    </SheetContent>
  );
});

// Add slow rotation animation for avatar
if (typeof window !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    .animate-spin-slow {
      animation: spin 6s linear infinite;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

SettingsSheet.displayName = 'SettingsSheet';

export function Header() {
  // i18n for header labels
  const { t: ctxT } = useI18nContext();
  const [user, setUser] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [historyCount, setHistoryCount] = useState<number>(0);
  const [savedCount, setSavedCount] = useState<number>(0);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [bio, setBio] = useState<string | null>(null);
  const router = useRouter();

  // Function to sync all user data
  const syncUserData = () => {
    if (typeof window === 'undefined') return;

    const storedUser = localStorage.getItem('whisperchef_user');
    const storedTheme = localStorage.getItem('whisperchef_theme') as 'light' | 'dark' | null;
    const storedAvatar = localStorage.getItem('whisperchef_avatar');
    const storedEmail = localStorage.getItem('whisperchef_email');
    const storedBio = localStorage.getItem('whisperchef_bio');

    setUser(storedUser);
    setAvatar(storedAvatar);
    setEmail(storedEmail);
    setBio(storedBio);

    if (storedTheme) {
      setTheme(storedTheme);
      document.documentElement.classList.toggle('dark', storedTheme === 'dark');
    }

    if (storedUser) {
      try {
        const historyData = localStorage.getItem(`whisperchef_history_${storedUser}`);
        const savedData = localStorage.getItem(`whisperchef_saved_recipes_${storedUser}`);

        setHistoryCount(historyData ? JSON.parse(historyData).length : 0);
        setSavedCount(savedData ? JSON.parse(savedData).length : 0);
      } catch (err) {
        console.error('Error loading user data:', err);
        setHistoryCount(0);
        setSavedCount(0);
      }
    }
  };

  // Initialize data and set up storage event listener
  useEffect(() => {
    syncUserData();
    
    // Listen for localStorage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key && [
        'whisperchef_user',
        'whisperchef_avatar',
        'whisperchef_email',
        'whisperchef_bio',
        'whisperchef_theme',
      ].includes(e.key)) {
        syncUserData();
      }
    };

    // Listen for custom profile update events
    const handleProfileUpdate = () => {
      syncUserData();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('profileUpdate', handleProfileUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('profileUpdate', handleProfileUpdate);
    };
  }, []);

  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('whisperchef_theme', newTheme);
      document.documentElement.classList.toggle('dark', newTheme === 'dark');
    }
  };

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  const handleLogout = () => {
    if (typeof window === 'undefined') return;

    localStorage.removeItem('whisperchef_user');
    localStorage.removeItem('whisperchef_email');
    localStorage.removeItem('whisperchef_bio');
    localStorage.removeItem('whisperchef_avatar');
    setUser(null);

    // Use requestAnimationFrame for smoother transitions
    requestAnimationFrame(() => {
      window.location.reload();
    });
  };




  return (
    <nav className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#0072c6] via-[#00a1ff] to-[#00c896] animate-gradient px-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between py-3">
        {/* Logo */}
        <button 
          onClick={() => handleNavigation('/')} 
          className="flex items-center gap-3 hover:opacity-90 transition-opacity"
          aria-label={ctxT('goHome', 'Go to home page')}
          suppressHydrationWarning
        >
          <span className="logo-pop inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 shadow-lg">
            <ChefHat className="w-7 h-7 text-white" />
          </span>
          <span className="text-white font-headline font-extrabold text-2xl" suppressHydrationWarning>{ctxT('appName') || 'WhisperChef'}</span>
        </button>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-3">
          {/* Account button with avatar and name */}
          <button
            onClick={() => handleNavigation('/profile')}
            className="flex items-center gap-1 px-1 py-0 transition shadow-none mr-2"
            aria-label="Account"
          >
            <span className="w-6 h-6 rounded-full flex items-center justify-center overflow-hidden">
              {avatar ? (
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover rounded-full" />
              ) : (
                <User className="w-5 h-5 text-white" />
              )}
            </span>
            {user && (
              <span className="text-white font-medium text-sm">{user}</span>
            )}
          </button>
            <button
            onClick={() => handleNavigation('/saved')}
            className="px-4 py-2 rounded-full bg-white/20 text-white font-semibold hover:bg-white/30 transition"
            suppressHydrationWarning
          >
            <BookMarked className="w-4 h-4 inline-block mr-2" />
            <span suppressHydrationWarning>{ctxT('savedRecipes') || 'Saved Recipes'}</span>
          </button>
          <button
            onClick={() => handleNavigation('/history')}
            className="px-4 py-2 rounded-full bg-white/20 text-white font-semibold hover:bg-white/30 transition"
            suppressHydrationWarning
          >
            <History className="w-4 h-4 inline-block mr-2" />
            <span suppressHydrationWarning>{ctxT('history') || 'History'}</span>
          </button>
          <Sheet>
            <SheetTrigger asChild>
              <button
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shadow-sm hover:bg-white/20 transition"
                aria-label="Settings"
              >
                <SettingsIcon className="w-5 h-5 text-white" />
              </button>
            </SheetTrigger>
            <SettingsSheet
              theme={theme}
              user={user}
              handleNavigation={handleNavigation}
              savedCount={savedCount}
              historyCount={historyCount}
              handleThemeToggle={handleThemeToggle}
              handleLogout={handleLogout}
            />
          </Sheet>
        </div>

        {/* Mobile Nav */}
        <div className="flex md:hidden items-center gap-2">
          {/* Account button with avatar and name */}
          <button
            onClick={() => handleNavigation('/profile')}
            className="flex items-center gap-1 px-1 py-0 transition shadow-none mr-1"
            aria-label="Account"
          >
            <span className="w-6 h-6 rounded-full flex items-center justify-center overflow-hidden">
              {avatar ? (
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover rounded-full" />
              ) : (
                <User className="w-5 h-5 text-white" />
              )}
            </span>
            {user && (
              <span className="text-white font-medium text-sm">{user}</span>
            )}
          </button>
          <Sheet>
            <SheetTrigger asChild>
              <button
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shadow-sm hover:bg-white/20 transition"
                aria-label="Open Settings"
              >
                <SettingsIcon className="w-6 h-6 text-white" />
              </button>
            </SheetTrigger>
            <SettingsSheet
              theme={theme}
              user={user}
              handleNavigation={handleNavigation}
              savedCount={savedCount}
              historyCount={historyCount}
              handleThemeToggle={handleThemeToggle}
              handleLogout={handleLogout}
            />
          </Sheet>
        </div>
      </div>

      <style jsx>{`
        .logo-pop { 
          animation: pop 600ms cubic-bezier(.2,.9,.3,1); 
        }
        @keyframes pop { 
          0% { transform: scale(0.85); opacity: 0 } 
          60% { transform: scale(1.05); opacity: 1 } 
          100% { transform: scale(1); }
        }
        .animate-gradient { 
          background-size: 200% 200%; 
          animation: gradientShift 6s ease infinite; 
        }
        @keyframes gradientShift { 
          0% { background-position:0% 50% }
          50% { background-position:100% 50% }
          100% { background-position:0% 50% }
        }
      `}</style>
    </nav>
  );
}