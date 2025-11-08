'use client';

import { useState, useEffect } from 'react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import { useToast } from '@/hooks/use-toast';
import { useI18nContext } from '@/lib/i18n/TranslationProvider';
import { X, Sparkles, Loader2, Salad } from 'lucide-react';
import type { GenerateRecipesFromIngredientsOutput } from '@/ai/flows/generate-recipes-from-ingredients';
import { TextInput } from './text-input';
import { ImageInput } from './image-input';
import { VoiceInput } from './voice-input';
import { RecipeListWrapper } from './recipe-list-wrapper';
import { getRecipes } from '@/app/actions';

export function IngredientInputTabs() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<GenerateRecipesFromIngredientsOutput>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isWaitingForAI, setIsWaitingForAI] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();
  const { t, locale } = useI18nContext();
  // Ensure we mark when client has mounted so we can enable client-only interactions.
  // Do NOT early-return before hooks run — that causes hook-order differences and hydration issues.
  useEffect(() => {
    // Wait for client-side hydration to complete
    setMounted(true);
  }, []);

  // Handler to add ingredients
  const Add_Ingredients = (newIngredients: string[]) => {
    setIngredients((prev) => Array.from(new Set([...prev, ...newIngredients])));
  };

  // Button label for Add Ingredients (capitalized, with space)
  const addIngredientsLabel = 'Add Ingredients';

  // Handler to remove ingredient
  const removeIngredient = (ingredient: string) => {
    setIngredients((prev) => prev.filter((ing) => ing !== ingredient));
  };

  // Handler to generate recipes
  const handleGenerateRecipes = async () => {
    if (ingredients.length === 0) return;
    setIsLoading(true);
    setIsWaitingForAI(true);
    try {
  const result = await getRecipes(ingredients.join(', '), 6, true, locale);
      setRecipes(result);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to generate recipes.' });
    } finally {
      setIsLoading(false);
      setIsWaitingForAI(false);
    }
  };

  // Main render
  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="rounded-3xl border-4 border-transparent bg-gradient-to-br from-yellow-100 via-pink-50 to-lime-100 p-1 shadow-xl mb-8 animate-fade-in">
        <div className="rounded-2xl bg-white/80 dark:bg-gray-900 p-6">
          <Tabs defaultValue="text" className="w-full">
            <TabsList className="grid w-full grid-cols-3 gap-2 bg-transparent mb-4">
                <TabsTrigger value="text" suppressHydrationWarning className="!bg-gradient-to-r !from-yellow-200 !via-pink-100 !to-lime-100 !text-pink-700 !font-semibold !shadow-md !rounded-xl !border-0 flex items-center gap-2 px-4 py-2 text-base transition-all data-[state=active]:font-extrabold data-[state=active]:ring-2 data-[state=active]:ring-pink-400 data-[state=active]:ring-offset-2">
                  <span role="img" aria-label={t('tabText', 'Text')} suppressHydrationWarning className="text-xl">📝</span>
                  <span className="tracking-wide px-2" suppressHydrationWarning>{t('tabText', 'Text')}</span>
                </TabsTrigger>
                <TabsTrigger value="image" suppressHydrationWarning className="!bg-gradient-to-r !from-pink-100 !via-lime-100 !to-yellow-100 !text-lime-700 !font-semibold !shadow-md !rounded-xl !border-0 flex items-center gap-2 px-4 py-2 text-base transition-all data-[state=active]:font-extrabold data-[state=active]:ring-2 data-[state=active]:ring-lime-400 data-[state=active]:ring-offset-2">
                  <span role="img" aria-label={t('tabImage', 'Image')} suppressHydrationWarning className="text-xl">🖼️</span>
                  <span className="tracking-wide px-2" suppressHydrationWarning>{t('tabImage', 'Image')}</span>
                </TabsTrigger>
                <TabsTrigger value="voice" suppressHydrationWarning className="!bg-gradient-to-r !from-lime-100 !via-yellow-100 !to-pink-100 !text-yellow-700 !font-semibold !shadow-md !rounded-xl !border-0 flex items-center gap-2 px-4 py-2 text-base transition-all data-[state=active]:font-extrabold data-[state=active]:ring-2 data-[state=active]:ring-yellow-400 data-[state=active]:ring-offset-2">
                  <span role="img" aria-label={t('tabVoice', 'Voice')} suppressHydrationWarning className="text-xl">🎤</span>
                  <span className="tracking-wide px-2" suppressHydrationWarning>{t('tabVoice', 'Voice')}</span>
                </TabsTrigger>
              </TabsList>
            <TabsContent value="text">
              <TextInput addIngredients={Add_Ingredients} />
            </TabsContent>
            <TabsContent value="image">
              <ImageInput addIngredients={Add_Ingredients} />
            </TabsContent>
            <TabsContent value="voice">
              <VoiceInput addIngredients={Add_Ingredients} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {ingredients.length > 0 && (
        <div className="mt-6">
          <h3 className="flex items-center gap-2 font-extrabold text-xl mb-3 text-gradient-food drop-shadow">
            <Salad className="w-6 h-6 text-lime-600 dark:text-lime-300"/>
            <span className="dark:text-orange-200" suppressHydrationWarning>{t('yourIngredients', 'Your Ingredients')}</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {ingredients.map((ing) => {
              // compute a stable translation key from the ingredient text
              const slug = ing
                .toLowerCase()
                .trim()
                .replace(/[\s\/\\]+/g, '_')
                .replace(/[^a-z0-9_\-]/g, '');
              const translated = t(`ingredients.${slug}`, ing);

              return (
                <Badge key={ing} variant="secondary" className="text-sm py-1 pl-3 pr-2 capitalize bg-gradient-to-r from-yellow-200 via-pink-100 to-lime-100 text-gray-800 border-2 border-yellow-300 shadow-md">
                  <span className="inline-flex items-center gap-2">
                    {/* Ingredient icon logic (emoji) - keep same heuristics but use translated aria-label */}
                    {(() => {
                      const name = ing.toLowerCase();
                      const aria = translated || ing;
                      if (name.includes('chicken')) return <span role="img" aria-label={aria}>🍗</span>;
                      if (name.includes('paneer') || name.includes('cheese')) return <span role="img" aria-label={aria}>🧀</span>;
                      if (name.includes('potato')) return <span role="img" aria-label={aria}>🥔</span>;
                      if (name.includes('tomato')) return <span role="img" aria-label={aria}>🍅</span>;
                      if (name.includes('onion')) return <span role="img" aria-label={aria}>🧅</span>;
                      if (name.includes('carrot')) return <span role="img" aria-label={aria}>🥕</span>;
                      if (name.includes('broccoli')) return <span role="img" aria-label={aria}>🥦</span>;
                      if (name.includes('garlic')) return <span role="img" aria-label={aria}>🧄</span>;
                      if (name.includes('pepper') || name.includes('capsicum')) return <span role="img" aria-label={aria}>🌶️</span>;
                      if (name.includes('egg')) return <span role="img" aria-label={aria}>🥚</span>;
                      if (name.includes('rice')) return <span role="img" aria-label={aria}>🍚</span>;
                      if (name.includes('mushroom')) return <span role="img" aria-label={aria}>🍄</span>;
                      if (name.includes('spinach')) return <span role="img" aria-label={aria}>🥬</span>;
                      if (name.includes('corn')) return <span role="img" aria-label={aria}>🌽</span>;
                      if (name.includes('lemon')) return <span role="img" aria-label={aria}>🍋</span>;
                      if (name.includes('fish')) return <span role="img" aria-label={aria}>🐟</span>;
                      return null;
                    })()}
                    <span className="font-bold text-gray-800 dark:text-black drop-shadow">{translated}</span>
                  </span>
                  <button
                    onClick={() => removeIngredient(ing)}
                    className="ml-1.5 rounded-full hover:bg-yellow-300/60 dark:hover:bg-yellow-700/60 p-0.5 transition-colors"
                    aria-label={t('remove', 'Remove') + ' ' + translated}
                  >
                    <X className="h-3 w-3 text-yellow-700 dark:text-yellow-300 drop-shadow-sm" style={{ filter: 'drop-shadow(0 0 2px #fff)', color: 'inherit' }} />
                  </button>
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-center">
        <Button
          size="lg"
          onClick={handleGenerateRecipes}
          disabled={!mounted || isLoading || ingredients.length === 0}
          className="font-bold text-base bg-gradient-to-r from-yellow-400 via-pink-400 to-lime-400 text-white shadow-lg hover:from-yellow-500 hover:to-lime-500 transition-colors dark:text-gray-100 dark:bg-gradient-to-r dark:from-orange-700 dark:via-pink-700 dark:to-lime-700 dark:hover:from-orange-600 dark:hover:to-lime-600"
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-5 w-5 text-white" />
          )}
          <span suppressHydrationWarning>
            {isLoading ? t('loading', 'Loading...') : t('generateRecipe', 'Generate Recipe')}
          </span>
        </Button>
      </div>

      {/* Animated info while loading */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center mt-4 animate-pulse">
          <div className="text-lg font-bold text-pink-600 dark:text-yellow-200 mb-2">Try Other Dishes</div>
          <div className="flex gap-4 text-3xl">
            <button aria-label="Cheese recipes" className="hover:scale-110 transition-transform" onClick={() => { setIngredients(['cheese']); handleGenerateRecipes(); }}>
              <span role="img" aria-label="Cheese">🧀</span>
            </button>
            <button aria-label="Pizza recipes" className="hover:scale-110 transition-transform" onClick={() => { setIngredients(['pizza', 'cheese', 'tomato', 'flour']); handleGenerateRecipes(); }}>
              <span role="img" aria-label="Pizza">🍕</span>
            </button>
            <button aria-label="Sushi recipes" className="hover:scale-110 transition-transform" onClick={() => { setIngredients(['sushi', 'rice', 'fish', 'seaweed']); handleGenerateRecipes(); }}>
              <span role="img" aria-label="Sushi">🍣</span>
            </button>
            <button aria-label="Salad recipes" className="hover:scale-110 transition-transform" onClick={() => { setIngredients(['salad', 'lettuce', 'tomato', 'cucumber']); handleGenerateRecipes(); }}>
              <span role="img" aria-label="Salad">🥗</span>
            </button>
            <button aria-label="Soup recipes" className="hover:scale-110 transition-transform" onClick={() => { setIngredients(['soup', 'broth', 'vegetables']); handleGenerateRecipes(); }}>
              <span role="img" aria-label="Soup">🍲</span>
            </button>
            <button aria-label="Cake recipes" className="hover:scale-110 transition-transform" onClick={() => { setIngredients(['cake', 'flour', 'sugar', 'egg']); handleGenerateRecipes(); }}>
              <span role="img" aria-label="Cake">🍰</span>
            </button>
          </div>
          <div className="mt-2 text-sm text-gray-500 dark:text-gray-300 animate-bounce">Discover New Flavors!</div>
        </div>
      )}

      <RecipeListWrapper recipes={recipes} isLoading={isLoading || isWaitingForAI} isPreview={isWaitingForAI} />
    </div>
  );
}

