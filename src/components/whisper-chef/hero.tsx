"use client";

import { ChefHat } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export function Hero() {
  const { t } = useTranslation();
  
  return (
    <section className="text-center py-12 md:py-20 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="relative inline-block animate-in fade-in zoom-in-50 duration-1000">
          {/* Subtle animated blobs behind the title for a warmer look */}
          <div aria-hidden className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <span className="blob bg-amber-200/70 dark:bg-amber-900/40"></span>
            <span className="blob blob-sm bg-pink-200/60 dark:bg-pink-900/30"></span>
            <span className="blob blob-md bg-cyan-200/50 dark:bg-cyan-900/20"></span>
          </div>
          <div className="absolute -inset-2 bg-primary/20 rounded-full blur-xl animate-[spin_10s_linear_infinite]" />
          <div className="relative animate-[bounce_5s_ease-in-out_infinite]">
            <ChefHat className="h-20 w-20 md:h-28 md:w-28 text-primary" />
          </div>
        </div>

        <h1 className="mt-6 text-4xl md:text-6xl font-headline font-bold text-foreground tracking-tight animate-in fade-in-0 slide-in-from-top-10 duration-700 delay-200" suppressHydrationWarning>
          {t('appName', 'WhisperChef')}
        </h1>
        <p className="mt-4 text-lg md:text-xl text-muted-foreground animate-in fade-in-0 slide-in-from-top-12 duration-700 delay-400" suppressHydrationWarning>
          {t('appTagline', 'Cook Smarter with Your Ingredients')}
        </p>
      </div>
      <style jsx>{`
        .blob {
          position: absolute;
          width: 260px;
          height: 160px;
          filter: blur(36px);
          border-radius: 48% 52% 50% 50% / 50% 48% 52% 50%;
          transform: translate3d(0,0,0);
          animation: float 8s ease-in-out infinite;
          opacity: 0.9;
        }
        .blob-sm { width: 180px; height: 120px; animation-delay: 1.2s; animation-duration: 9s; }
        .blob-md { width: 220px; height: 140px; animation-delay: 0.6s; animation-duration: 10s; }

        @keyframes float {
          0% { transform: translate3d(-10px, -6px, 0) scale(1); }
          25% { transform: translate3d(12px, -10px, 0) scale(1.06); }
          50% { transform: translate3d(6px, 10px, 0) scale(0.98); }
          75% { transform: translate3d(-8px, 8px, 0) scale(1.03); }
          100% { transform: translate3d(-10px, -6px, 0) scale(1); }
        }
      `}</style>
    </section>
  );
}
