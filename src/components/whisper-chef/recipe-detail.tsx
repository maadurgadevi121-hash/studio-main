 'use client';

import { useState, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Youtube } from 'lucide-react';
import type { GenerateRecipesFromIngredientsOutput } from '@/ai/flows/generate-recipes-from-ingredients';
import { AudioPlayer } from './audio-player';
import { useI18nContext } from '@/lib/i18n/TranslationProvider';
import { TranslatedText, TranslatedChildren } from '@/components/ui/translated-text';

type Recipe = GenerateRecipesFromIngredientsOutput[0];

type RecipeDetailProps = {
  recipe: Recipe;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export function RecipeDetail({ recipe, isOpen, onOpenChange }: RecipeDetailProps) {
  const [mounted, setMounted] = useState(false);

  // Translation function from i18n context
  const { t } = useI18nContext();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Normalize instructions: accept either an array of steps or a single string.
  let steps: string[] = [];
  if (Array.isArray((recipe as any).instructions)) {
    steps = (recipe as any).instructions.map((s: string) => String(s).trim()).filter(Boolean);
  } else if (typeof recipe.instructions === 'string') {
    // Split by numbered lines or newlines. Keep each logical sentence as a step.
    const raw = recipe.instructions as string;
    // If the model returned numbered lines like "1. ...\n2. ...", split on those numbers.
    const numbered = raw.split(/\n(?=\d+\.)/g);
    if (numbered.length > 1) {
      steps = numbered.map(s => s.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
    } else {
      // Otherwise, split on newlines and also on sentence boundaries for short lines.
      const byNewline = raw.split('\n').map(s => s.trim()).filter(Boolean);
      if (byNewline.length >= 3) {
        steps = byNewline;
      } else {
        // Split into sentences when there are few newlines so UI shows more steps.
        steps = raw.split(/(?<=[.!?])\s+/).map(s => s.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
      }
    }
  }
  // Prefer explicit ingredients array if present, otherwise attempt to infer from description or first step.
  const explicitIngredients: any[] | undefined = (recipe as any).ingredients;
  let ingredientList: any[] = [];
  if (explicitIngredients && Array.isArray(explicitIngredients) && explicitIngredients.length > 0) {
    ingredientList = explicitIngredients;
  } else {
    // Try to infer from description (comma separated nouns)
    if (recipe.description && recipe.description.includes(',')) {
      ingredientList = recipe.description.split(',').map(s => ({ item: s.trim() })).filter(Boolean);
    }
    // If still empty, try to parse from first instruction line like "1. Prep the ingredients: onion, tomato, garlic."
    if (ingredientList.length === 0 && steps.length > 0) {
      // Look for a step that mentions 'ingredient' or 'prep'
      const stepWithIngredients = steps.find(s => /ingredient|prep|chop|slice|add/i.test(s));
      if (stepWithIngredients) {
        const colonIndex = stepWithIngredients.indexOf(':');
        if (colonIndex !== -1) {
          const after = stepWithIngredients.slice(colonIndex + 1).trim();
          // Split on commas or 'and'
          const parts = after.split(/,| and | & /i).map(s => ({ item: s.replace(/[.]/g,'').trim() })).filter(Boolean);
          if (parts.length > 0) ingredientList = parts;
        }
      }
    }
  }

  const [highlightedStep, setHighlightedStep] = useState<number>(0);

  const handleStepChange = (step: number) => {
    setHighlightedStep(step);
  };


  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl md:max-w-2xl p-0 bg-gradient-to-br from-yellow-100 via-pink-50 to-lime-100 shadow-2xl animate-fade-in">
        <ScrollArea className="h-full">
          <div className="p-6">
            <div className="rounded-3xl bg-white/90 dark:bg-gray-900/90 shadow-lg p-6 border-4 border-pink-200">
              <SheetHeader className="text-left mb-4">
                <SheetTitle className="font-headline text-4xl md:text-5xl text-gradient-food drop-shadow flex items-center gap-3">
                  <span role="img" aria-label="Chef">�‍🍳</span>
                  <TranslatedText text={recipe.name} />
                </SheetTitle>
                <SheetDescription className="text-lg text-lime-700/90 font-semibold mt-2">
                  <TranslatedText text={recipe.description} />
                </SheetDescription>
              </SheetHeader>

              <div className="flex gap-4 items-center mt-4 mb-2">
                <Button asChild variant="outline" className="font-bold bg-gradient-to-r from-yellow-400 via-pink-400 to-lime-400 text-black dark:text-white shadow hover:from-yellow-500 hover:to-lime-500 transition-colors">
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(recipe.name + ' recipe')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Youtube className="mr-2 h-5 w-5 text-red-600" />
                    <TranslatedText text="watch_on_youtube" fallback="Watch on YouTube" />
                  </a>
                </Button>
              </div>

              <Separator className="my-6" />

              <div>
                <div className="mb-6">
                  <h4 className="font-headline text-xl mb-2 text-lime-800 flex items-center gap-2">
                    <span role="img" aria-label="Ingredients">🧾</span> <TranslatedText text="recipe_parts.ingredients" fallback="Ingredients" />
                  </h4>
                  {ingredientList.length > 0 && (
                    <div className="bg-white/90 rounded-lg p-6 shadow-md border-2 border-lime-200">
                      <div className="mb-4 border-b border-lime-100 pb-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xl font-bold text-lime-800 flex items-center gap-2">
                            <span role="img" aria-label={t('recipe_parts.ingredients', 'Ingredients')}>📋</span>
                            <TranslatedText text="recipe_parts.ingredients" fallback="Ingredients Required" />
                          </h4>
                          <span className="bg-lime-100 text-lime-700 text-sm px-3 py-1 rounded-full font-medium">
                            <TranslatedText text="recipe_parts.servings" fallback="Serves" />: {recipe.servings || 2} <TranslatedText text="people" fallback="people" />
                          </span>
                        </div>
                      </div>

                      <div className="divide-y divide-dashed divide-lime-200">
                        {ingredientList
                          .filter(ing => ing && ing.item && ing.item.trim())
                          .map((ing, i) => {
                            // Try to translate ingredient name
                            const ingKey = ing.item.toLowerCase().trim()
                              .replace(/[\s\/\\]+/g, '_')
                              .replace(/[^a-z0-9_\-]/g, '');
                            const translatedName = t(`ingredients.${ingKey}`, ing.item);
                            
                            // Parse and translate amount with units
                            let translatedAmount = ing.amount;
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
                                  translatedAmount = `${num} ${translatedUnit}`;
                                } else {
                                  translatedAmount = num;
                                }
                              }
                            }

                            // Translate preparation notes
                            let translatedNotes = ing.notes;
                            if (ing.notes) {
                              const commonPrep = ['optional', 'chopped', 'for_garnish', 'slit_lengthwise'];
                              commonPrep.forEach(prep => {
                                if (ing.notes?.toLowerCase().includes(prep.replace(/_/g, ' '))) {
                                  const translated = t(`units.${prep}`, prep.replace(/_/g, ' '));
                                  translatedNotes = translatedNotes?.replace(
                                    new RegExp(prep.replace(/_/g, ' '), 'i'),
                                    translated || prep.replace(/_/g, ' ')
                                  );
                                }
                              });
                            }

                            return (
                              <div key={i} className="py-3 flex items-center justify-between group hover:bg-lime-50/50 px-2 rounded transition-colors">
                                <div className="flex items-center gap-3">
                                  <div className="w-6 h-6 bg-lime-100 rounded-full flex items-center justify-center text-sm font-medium text-lime-700">
                                    {i + 1}
                                  </div>
                                  <span className="text-gray-900 font-medium capitalize">
                                    {translatedName}
                                  </span>
                                </div>
                                <div className="flex items-center gap-4">
                                  {translatedAmount && (
                                    <span className="bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium border border-yellow-200">
                                      {translatedAmount}
                                    </span>
                                  )}
                                  {translatedNotes && (
                                    <span className="text-gray-500 text-sm italic hidden group-hover:inline-block">
                                      {translatedNotes}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>

                      <div className="mt-4 bg-orange-50 p-3 rounded-lg text-sm text-orange-700 flex items-start gap-2">
                        <span className="text-lg">💡</span>
                        <div>
                          <TranslatedText text="pro_tip" fallback="Pro Tip" as="span" className="font-medium" />: <TranslatedText text="prep_tip" fallback="Measure and prepare all ingredients before starting to cook for best results." />
                        </div>
                      </div>
                    </div>
                  )}
                  <Separator className="my-4" />
                </div>

                <h3 className="font-headline text-2xl mb-4 text-pink-700 flex items-center gap-2">
                  <span role="img" aria-label="Instructions">📋</span> Instructions
                </h3>

                {steps.length > 0 ? (
                  <>
                    <AudioPlayer steps={steps} initialStep={0} onStepChange={handleStepChange} />
                    <ul className="list-none space-y-4 mt-4 text-base">
                      {steps.map((step, index) => {
                        let clean = String(step || '').replace(/^[0-9]+\.\s*/, '');
                        clean = clean.replace(/^\d+\s*:?\s*/i, '');
                        clean = clean.replace(/(Step:\s*)+/gi, 'Step: ');
                        const isHighlighted = highlightedStep === index;
                        return (
                          <li
                            key={index}
                            className={`relative bg-gradient-to-r from-yellow-50 via-pink-50 to-lime-50 rounded-xl px-4 py-2 shadow-sm border border-yellow-200 text-gray-800 transition-all
                              ${isHighlighted ? 'ring-4 ring-blue-400 scale-105 bg-blue-50 border-blue-400 font-bold animate-pulse' : ''}`}
                            style={isHighlighted ? { zIndex: 2 } : {}}
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-8 text-right font-semibold text-pink-700">{index + 1}.</div>
                              <div className="flex-1 text-gray-800">{clean.replace(/^Step:\s*/i, '')}</div>
                            </div>
                            {isHighlighted && (
                              <span className="absolute left-0 top-0 h-full w-1 bg-blue-500 rounded-r-lg animate-blink" />
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </>
                ) : (
                  <div className="text-sm text-gray-500 italic">
                    <TranslatedText text="no_instructions" fallback="No instructions found for this recipe." />
                  </div>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
