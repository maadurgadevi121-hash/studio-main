'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

// Local fallback for useTranslation hook to avoid "Cannot find module '@/lib/i18n'" during development/build.
// Replace this with the real import from '@/lib/i18n' when the module is available.
function useTranslation() {
  return {
    t: (key: string) => {
      const translations: Record<string, string> = {
        login: 'Sign In to WhisperChef',
        name: 'Name',
        enterYourName: 'Enter your name',
        email: 'Email',
        enterYourEmail: 'Enter your email',
        acceptTerms: 'I accept the',
        termsAndConditions: 'Terms & Conditions',
        signIn: 'Sign in',
      };
      return translations[key] ?? key;
    },
  };
}

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !acceptedTerms) return;
    localStorage.setItem('whisperchef_user', username.trim());
    localStorage.setItem('whisperchef_email', email.trim());
    if (avatar) localStorage.setItem('whisperchef_avatar', avatar);
    router.push('/');
  };

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-200 via-blue-100 to-purple-200 relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-40 h-40 bg-gradient-to-tr from-pink-400 via-purple-400 to-blue-400 opacity-30 rounded-full blur-2xl" />
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-gradient-to-tr from-blue-400 via-pink-400 to-purple-400 opacity-30 rounded-full blur-2xl" />
      </div>
      <div className="w-full flex flex-col items-center justify-center mt-8">
        <div className="text-xl text-gray-500 font-semibold animate-fade-in" style={{letterSpacing: '1px', padding: '16px 0'}}>
          You have no saved recipes yet.
        </div>
      </div>
  <div className="relative z-10 max-w-md w-full mx-auto bg-white/70 dark:bg-black backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/60 dark:border-gray-800">
  <h1 className="text-2xl font-extrabold text-gradient-food drop-shadow mb-6 text-center" suppressHydrationWarning>{t('login') || 'Sign In to WhisperChef'}</h1>
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="flex flex-col items-center mb-6">
            <label htmlFor="avatar" className="cursor-pointer group">
              <div className="w-20 h-20 rounded-full bg-white border-4 border-gradient-to-tr from-pink-400 via-blue-400 to-purple-400 shadow-lg flex items-center justify-center overflow-hidden">
                {avatar ? (
                  <img src={avatar} alt="Avatar" className="object-cover w-full h-full" />
                ) : (
                  <span className="text-4xl text-gray-300">👤</span>
                )}
              </div>
              <input
                id="avatar"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
              <div className="absolute bottom-0 right-0 bg-gradient-to-r from-pink-400 to-purple-400 text-white text-xs px-2 py-1 rounded-full shadow group-hover:scale-105 transition-transform">Upload</div>
            </label>
          </div>
          <div>
            <label className="block font-bold text-lg text-black dark:text-orange-200 mb-1" suppressHydrationWarning>{t('name') || 'Name'}</label>
            <input
              type="text"
              className="w-full border-2 border-blue-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white/80 shadow-sm text-lg text-black"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              placeholder={t('enterYourName') || 'Enter your name'}
            />
          </div>
          <div>
            <label className="block font-bold text-lg text-black dark:text-orange-200 mb-1" suppressHydrationWarning>{t('email') || 'Email'}</label>
            <input
              type="email"
              className="w-full border-2 border-pink-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/80 shadow-sm text-lg text-black"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder={t('enterYourEmail') || 'Enter your email'}
            />
          </div>
          <div className="flex items-center gap-2 mt-4">
            <input
              type="checkbox"
              id="terms"
              checked={acceptedTerms}
              onChange={e => setAcceptedTerms(e.target.checked)}
              className="accent-pink-500 w-5 h-5"
              required
            />
            <label htmlFor="terms" className="text-sm text-black dark:text-white" suppressHydrationWarning>{t('acceptTerms') || 'I accept the'} <a href="#" className="text-pink-400 dark:text-pink-300 underline">{t('termsAndConditions') || 'Terms & Conditions'}</a></label>
          </div>
          <Button type="submit" className="w-full bg-gradient-to-r from-pink-400 via-blue-400 to-purple-400 text-black dark:text-white font-bold py-2 rounded-xl shadow-lg hover:from-pink-500 hover:to-purple-500 transition-all duration-200 mt-4" suppressHydrationWarning>{t('signIn') || 'Sign in'}</Button>
        </form>
      </div>
      <style jsx>{`
        .animate-spin-slow {
          animation: spin 4s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
