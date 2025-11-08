'use client';

import type { GenerateRecipesFromIngredientsOutput } from '@/ai/flows/generate-recipes-from-ingredients';
import { RecipeCard } from './recipe-card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/lib/i18n';

type RecipeListProps = {
  recipes: GenerateRecipesFromIngredientsOutput;
  isLoading: boolean;
  isPreview?: boolean;
};

export function RecipeList({ recipes, isLoading, isPreview }: RecipeListProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-4 rounded-lg border border-orange-100 bg-white dark:bg-gray-900 dark:border-gray-700 p-6 animate-fade-in">
            <Skeleton className="h-6 w-3/4 bg-orange-100 dark:bg-gray-800" />
            <Skeleton className="h-4 w-full bg-orange-50 dark:bg-gray-700" />
            <Skeleton className="h-4 w-5/6 bg-orange-50 dark:bg-gray-700" />
            <Skeleton className="h-10 w-1/2 mt-4 bg-orange-100 dark:bg-gray-800" />
          </div>
        ))}
      </div>
    );
  }

  if (recipes.length === 0) {
    return null;
  }
  
  return (
    <div>
      <h2 className="text-4xl font-headline font-extrabold text-center mb-4 text-gradient-food drop-shadow-lg tracking-tight animate-fade-in">
        🍽️ {t('recipe_inspiration', 'Recipe Inspiration')}
      </h2>
      {isPreview && (
        <p className="text-center text-base font-semibold text-pink-500 mb-4 transition-opacity animate-fade-in">
          ✨ {t('quick_suggestions_note', 'Showing quick suggestions while AI generates full recipes...')}
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {recipes.map((recipe, index) => {
          const translatedRecipe = {
            ...recipe,
            name: t(`recipe_names.${recipe.name.toLowerCase().replace(/[\s\/\\]+/g, '_')}`, recipe.name),
            description: t(`recipe_descriptions.${recipe.name.toLowerCase().replace(/[\s\/\\]+/g, '_')}`, recipe.description),
            ingredients: recipe.ingredients?.map(ing => {
              if (typeof ing === 'string') {
                const translationKey = `ingredients.${String(ing).toLowerCase().replace(/[\s\/\\]+/g, '_')}`;
                return t(translationKey, ing);
              }
              if (typeof ing === 'object' && ing !== null) {
                const translated = {
                  ...ing,
                  item: t(`ingredients.${ing.item.toLowerCase().replace(/[\s\/\\]+/g, '_')}`, ing.item)
                };
                if (ing.amount) {
                  const amountMatch = ing.amount.match(/^([\d.]+)\s*(.+)?$/);
                  if (amountMatch) {
                    const [_, num, unit] = amountMatch;
                    if (unit) {
                      const unitKey = unit.toLowerCase().trim()
                        .replace(/s$/, '')
                        .replace(/[\s\/\\]+/g, '_')
                        .replace(/[^a-z0-9_\-]/g, '');
                      const translatedUnit = t(`units.${unitKey}`, unit);
                      translated.amount = `${num} ${translatedUnit}`;
                    }
                  }
                }
                if (ing.notes) {
                  // Translate preparation notes (optional, chopped, etc.)
                  let translatedNotes = ing.notes;
                  ['optional', 'chopped', 'for_garnish', 'slit_lengthwise'].forEach(prep => {
                    const prepText = prep.replace(/_/g, ' ');
                    if (translatedNotes.toLowerCase().includes(prepText)) {
                      const translatedPrep = t(`units.${prep}`, prepText);
                      translatedNotes = translatedNotes.replace(
                        new RegExp(prepText, 'i'),
                        translatedPrep
                      );
                    }
                  });
                  translated.notes = translatedNotes;
                }
                return translated;
              }
              return ing;
            })
          };
          return (
            <div
              key={index}
              className="relative bg-gradient-to-br from-yellow-50 via-pink-50 to-lime-50 border-2 border-pink-200 rounded-2xl shadow-xl p-4 transition-transform duration-500 ease-out hover:scale-105 hover:shadow-2xl animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {isPreview && <Badge className="absolute right-2 top-2 bg-pink-400 text-white shadow-md">{t('preview', 'Preview')}</Badge>}
              <RecipeCard recipe={translatedRecipe} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
