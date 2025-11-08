import { Footer } from '@/components/layout/footer';
import { Hero } from '@/components/whisper-chef/hero';
import { IngredientInputTabs } from '@/components/whisper-chef/ingredient-input-tabs';

export default function Home() {
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <main className="flex-1">
        <Hero />
        <div className="container mx-auto px-4 pb-12">
          <IngredientInputTabs />
        </div>
      </main>
      <Footer />
    </div>
  );
}
