'use client';

import { RecipeList } from './recipe-list';
import { useState, useEffect } from 'react';
import type { GenerateRecipesFromIngredientsOutput } from '@/ai/flows/generate-recipes-from-ingredients';

export function RecipeListWrapper({
  recipes,
  isLoading,
  isPreview
}: {
  recipes: GenerateRecipesFromIngredientsOutput;
  isLoading: boolean;
  isPreview: boolean;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="mt-12" />;
  }

  return (
    <div className="mt-12">
      <RecipeList recipes={recipes} isLoading={isLoading} isPreview={isPreview} />
    </div>
  );
}