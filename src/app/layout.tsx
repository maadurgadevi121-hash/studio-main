import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { HeroBg } from '@/components/layout/hero-bg';
import { Header } from '@/components/layout/header';
import TranslationProvider from '@/lib/i18n/TranslationProvider';
import { cookies } from 'next/headers';
// theme controls removed

export const metadata: Metadata = {
  title: 'WhisperChef',
  description: 'Cook Smart, Eat Well',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Read locale from cookie so server can render with the correct html lang and fonts
  const cookieStore = await cookies();
  let localeCookie = cookieStore.get('whisperchef_locale')?.value;
  
  // Validate that the cookie value is a supported locale
  if (!localeCookie || !['en', 'hi', 'mr', 'bn', 'ta', 'te', 'kn', 'ml', 'gu'].includes(localeCookie)) {
    localeCookie = 'en';
  }

  // Map locale -> Google Fonts family (lightweight: only load necessary family)
  const fontLinks: string[] = [];
  // Base UI fonts
  fontLinks.push('https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Comic+Neue:wght@400;700&display=swap');
  if (['hi','mr'].includes(localeCookie)) {
    fontLinks.push('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;700&display=swap');
  }
  if (['bn'].includes(localeCookie)) {
    fontLinks.push('https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;700&display=swap');
  }
  if (['ta'].includes(localeCookie)) {
    fontLinks.push('https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;700&display=swap');
  }
  if (['te'].includes(localeCookie)) {
    fontLinks.push('https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;700&display=swap');
  }
  // Add fonts for other regional scripts where available
  if (['kn'].includes(localeCookie)) {
    fontLinks.push('https://fonts.googleapis.com/css2?family=Noto+Sans+Kannada:wght@400;700&display=swap');
  }
  if (['ml'].includes(localeCookie)) {
    fontLinks.push('https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;700&display=swap');
  }
  if (['gu'].includes(localeCookie)) {
    fontLinks.push('https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;700&display=swap');
  }

  return (
    <html lang={localeCookie} data-locale={localeCookie} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {fontLinks.map((href) => (
          <link key={href} href={href} rel="stylesheet" />
        ))}
      </head>
      <body className="font-body antialiased">
        {/* Floating eco-friendly background shapes (decorative, aria-hidden) */}
        <div aria-hidden className="floating-leaves pointer-events-none fixed inset-0 -z-10">
          <span className="leaf leaf--1" />
          <span className="leaf leaf--2" />
          <span className="leaf leaf--3" />
          <span className="leaf leaf--4" />
        </div>
        <TranslationProvider initialLocale={localeCookie}>
          <Header />
          <HeroBg />
          {children}
          <Toaster />
        </TranslationProvider>
      </body>
    </html>
  );
}
