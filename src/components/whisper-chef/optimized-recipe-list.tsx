'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import useTranslation from '@/lib/i18n';
import { getRecipes } from '@/app/actions';

interface OptimizedRecipeListProps {
  ingredients: string[];
  locale?: string;
}

export function OptimizedRecipeList({ ingredients, locale }: OptimizedRecipeListProps) {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (!ingredients.length) return;

    const loadRecipes = async () => {
      setIsLoading(true);
      try {
  // First, get quick templates (count only — `getRecipes(ingredients, count?)`)
  const quickTemplates = await getRecipes(ingredients.join(','), 2);
        setRecipes(quickTemplates);

        // Then get AI-generated recipes
  const fullRecipes = await getRecipes(ingredients.join(','), 6);
        setRecipes(fullRecipes);
      } catch (error) {
        console.error('Error loading recipes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadRecipes();
  }, [ingredients, locale]);

  if (!recipes.length && !isLoading) {
    return null;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe, index) => (
        <Card key={index} className="flex flex-col">
          <CardHeader>
            <CardTitle>{recipe.name}</CardTitle>
            <CardDescription>{recipe.description}</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="space-y-2">
              <h4 className="font-bold">{t('ingredients')}</h4>
              <ul className="list-disc pl-5">
                {recipe.ingredients.map((ing: any, i: number) => (
                  <li key={i}>
                    {ing.item} ({ing.amount})
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" size="sm">
              {t('viewRecipe')}
            </Button>
            <Button variant="secondary" size="sm">
              {t('save')}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}