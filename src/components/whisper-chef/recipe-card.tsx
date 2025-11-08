'use client';

import { useState } from 'react';
import { useI18nContext } from '@/lib/i18n/TranslationProvider';
import { TranslatedText, TranslatedChildren } from '@/components/ui/translated-text';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RecipeDetail } from './recipe-detail';
import type { GenerateRecipesFromIngredientsOutput } from '@/ai/flows/generate-recipes-from-ingredients';

type Recipe = GenerateRecipesFromIngredientsOutput[0];

type RecipeCardProps = {
  recipe: Recipe;
};

export function RecipeCard({ recipe }: RecipeCardProps) {
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { t: ctxT } = useI18nContext();

  const handleSaveRecipe = () => {
    const username = typeof window !== 'undefined' ? localStorage.getItem('whisperchef_user') : null;
    if (!username) {
      if (typeof window !== 'undefined') window.location.href = '/login';
      return;
    }

    // Try server API first
    fetch('/api/saved', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: username, recipe }),
    }).then(res => {
      if (res.ok) {
        setIsSaved(true);
      } else {
        // fallback to localStorage
        try {
          const key = `whisperchef_saved_recipes_${username}`;
          const savedRecipes = JSON.parse(localStorage.getItem(key) || '[]');
          const exists = savedRecipes.some((r: Recipe) => r.name === recipe.name && r.description === recipe.description);
          if (!exists) {
            savedRecipes.push({ ...recipe, savedAt: Date.now() });
            localStorage.setItem(key, JSON.stringify(savedRecipes));
            setIsSaved(true);
          }
        } catch (e) {}
      }
    }).catch(() => {
      // network error -> fallback
      try {
        const key = `whisperchef_saved_recipes_${username}`;
        const savedRecipes = JSON.parse(localStorage.getItem(key) || '[]');
        const exists = savedRecipes.some((r: Recipe) => r.name === recipe.name && r.description === recipe.description);
        if (!exists) {
          savedRecipes.push({ ...recipe, savedAt: Date.now() });
          localStorage.setItem(key, JSON.stringify(savedRecipes));
          setIsSaved(true);
        }
      } catch (e) {}
    });
  };

  // Show ingredients summary in card view
  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  // Normalize ingredient entries so we always have an object with a string `item` property.
  const normalizedIngredients = ingredients.map((ing: any) => {
    if (!ing) return { item: '' };
    if (typeof ing === 'string') return { item: ing };
    const item = ing.item ?? ing.name ?? '';
    return { ...ing, item: typeof item === 'string' ? item : String(item) };
  });
  // Language selection removed; default to English only
  return (
    <>
      <Card
        className="interactive-hover flex flex-col h-full bg-gradient-to-br from-yellow-100 via-pink-50 to-lime-100 border-2 border-pink-200 shadow-xl transform transition-transform duration-300 ease-in-out hover:scale-105 hover:shadow-2xl animate-fade-in dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 dark:border-gray-700 dark:shadow-lg"
      >
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-pink-700 drop-shadow-sm dark:text-amber-300">
            <TranslatedText text={recipe.name} />
          </CardTitle>
          <CardDescription className="text-base pt-2 line-clamp-3 h-[4.5rem] text-lime-700/90 dark:text-amber-100/80">
            <TranslatedText text={recipe.description} />
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          {normalizedIngredients.length > 0 && (
            <div className="mb-2">
              <h4 className="font-bold text-lime-800 text-sm mb-1 dark:text-amber-300">
                <TranslatedText text="recipe_parts.ingredients" fallback="Ingredients:" />
              </h4>
              <ul className="list-disc ml-5 text-sm text-gray-700 dark:text-amber-100">
                {normalizedIngredients.map((ing, i) => {
                  // Safe-guard: ensure item is a string before calling string methods
                  const rawItem = (ing && (ing.item ?? ing.name)) || '';
                  const itemStr = typeof rawItem === 'string' ? rawItem : String(rawItem);
                  // Try to translate the ingredient name using a normalized key
                  const ingKey = itemStr.toLowerCase().trim().replace(/[\s\/\\]+/g, '_').replace(/[^a-z0-9_\-]/g, '');
                  const translatedName = ctxT(`ingredients.${ingKey}`, itemStr);

                  // Parse amount and units if present
                  let translatedAmount = ing.amount;
                  if (ing.amount) {
                    const amountMatch = String(ing.amount).match(/^([\d.]+)\s*(.+)?$/);
                    if (amountMatch) {
                      const [_, num, unit] = amountMatch;
                      if (unit) {
                        // Try to translate the unit (singular and plural forms)
                        const unitKey = unit.toLowerCase().trim()
                          .replace(/s$/, '') // Try singular form
                          .replace(/[\s\/\\]+/g, '_')
                          .replace(/[^a-z0-9_\-]/g, '');
                        const translatedUnit = ctxT(`units.${unitKey}`, unit);
                        translatedAmount = `${num} ${translatedUnit}`;
                      } else {
                        translatedAmount = num;
                      }
                    }
                  }

                  // Translate any notes/preparation instructions
                  let translatedNotes = ing.notes ?? '';
                  if (translatedNotes) {
                    // Look for common preparation instructions
                    ['optional', 'chopped', 'for_garnish', 'slit_lengthwise'].forEach(prep => {
                      try {
                        if (String(translatedNotes).toLowerCase().includes(prep.replace(/_/g, ' '))) {
                          translatedNotes = String(translatedNotes).replace(
                            new RegExp(prep.replace(/_/g, ' '), 'i'),
                            (ctxT(`units.${prep}`, prep.replace(/_/g, ' ')) || prep.replace(/_/g, ' '))
                          );
                        }
                      } catch (e) {
                        // ignore malformed note content
                      }
                    });
                  }

                  return (
                    <li key={i}>
                      <span className="capitalize font-medium">{translatedName}</span>
                      {translatedAmount ? <span className="ml-2 text-gray-500 dark:text-amber-100">({translatedAmount})</span> : null}
                      {translatedNotes ? <span className="ml-2 italic text-gray-400 dark:text-amber-200">- {translatedNotes}</span> : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button onClick={() => setIsDetailOpen(true)} className="interactive-hover w-full font-bold bg-gradient-to-r from-yellow-400 via-pink-400 to-lime-400 text-white shadow hover:from-yellow-500 hover:to-lime-500 transition-colors dark:text-yellow-200 dark:bg-gradient-to-r dark:from-yellow-700 dark:via-pink-700 dark:to-lime-700 dark:hover:from-yellow-600 dark:hover:to-lime-600">
            <TranslatedText text="viewRecipe" fallback="View Full Recipe" />
          </Button>
          <Button onClick={handleSaveRecipe} className="interactive-hover w-full font-bold bg-white/80 text-pink-700 border border-pink-200 hover:bg-pink-100 transition-colors dark:bg-gray-900 dark:text-yellow-200 dark:border-yellow-700 dark:hover:bg-gray-800" variant={isSaved ? 'secondary' : 'default'} disabled={isSaved}>
            <TranslatedText 
              text={isSaved ? 'recipe_saved' : 'save'} 
              fallback={isSaved ? 'Recipe Saved' : 'Save Recipe'} 
            />
          </Button>
        </CardFooter>
      </Card>
      <RecipeDetail
        recipe={recipe}
        isOpen={isDetailOpen}
        onOpenChange={setIsDetailOpen}
      />
    </>
  );
}
