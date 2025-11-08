"use client";
import { useEffect, useState } from 'react';
import { RecipeCard } from '@/components/whisper-chef/recipe-card';
import { Button } from '@/components/ui/button';
import useTranslation from '@/lib/i18n';

export default function SavedRecipesPage() {
  const [recipes, setRecipes] = useState<any[] | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const username = localStorage.getItem('whisperchef_user');
      if (!username) {
        setRecipes(null);
        return;
      }
      // Try to fetch from server API
      fetch(`/api/saved?user=${encodeURIComponent(username)}`).then(async (res) => {
        if (res.ok) {
          const json = await res.json();
          setRecipes(json.data || []);
        } else {
          const key = `whisperchef_saved_recipes_${username}`;
          const saved = localStorage.getItem(key);
          setRecipes(saved ? JSON.parse(saved) : []);
        }
      }).catch(() => {
        const key = `whisperchef_saved_recipes_${username}`;
        const saved = localStorage.getItem(key);
        setRecipes(saved ? JSON.parse(saved) : []);
      });
    }
  }, []);

  if (recipes === null) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white/80 dark:bg-gray-900/80 backdrop-blur rounded-3xl p-6 shadow-lg text-center">
          <h2 className="text-2xl font-extrabold mb-2">{t('pleaseLoginToViewSaved') || 'Please login to view saved recipes.'}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">{t('saved.emptyPrompt', 'Sign in to save your favorite recipes and access them here across devices.')}</p>
          <div className="flex items-center justify-center gap-3">
            <a href="/login" className="inline-block w-full md:w-auto text-center px-5 py-2 rounded-lg bg-gradient-to-r from-yellow-400 via-pink-400 to-lime-400 text-white font-semibold shadow hover:brightness-105">{t('signIn', 'Sign in')}</a>
          </div>
        </div>
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-full max-w-lg p-6 bg-white/80 dark:bg-gray-900/80 rounded-3xl shadow-lg">
          <h3 className="text-2xl font-extrabold mb-2">{t('saved.noneTitle', 'You have no saved recipes yet.')}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{t('saved.noneDesc', 'Save recipes you like and come back to them anytime.')}</p>
          <div className="flex gap-3 justify-center">
            <a href="/" className="px-4 py-2 rounded-lg bg-white border border-gray-200">{t('browseRecipes', 'Browse recipes')}</a>
            <a href="/login" className="px-4 py-2 rounded-lg bg-gradient-to-r from-yellow-400 via-pink-400 to-lime-400 text-white">{t('signIn', 'Sign in')}</a>
          </div>
        </div>
      </div>
    );
  }

  // Remove a single recipe
  const handleRemoveRecipe = (idxToRemove: number) => {
    const username = localStorage.getItem('whisperchef_user');
    if (!username) return;
    const key = `whisperchef_saved_recipes_${username}`;
    const updated = recipes.filter((_, idx) => idx !== idxToRemove);
    localStorage.setItem(key, JSON.stringify(updated));
    setRecipes(updated);
  };

  // Remove all recipes
  const handleRemoveAll = () => {
    const username = localStorage.getItem('whisperchef_user');
    if (!username) return;
    const key = `whisperchef_saved_recipes_${username}`;
    localStorage.removeItem(key);
    setRecipes([]);
    // notify other parts of the app to refresh
    try {
      window.dispatchEvent(new Event('profileUpdate'));
    } catch (e) {}
    alert(t('savedCleared') || 'All saved recipes cleared!');
  };

  return (
    <div className="max-w-5xl mx-auto mt-10 px-4">
      <h2 className="text-3xl font-bold mb-6 text-center text-gradient-food drop-shadow">{t('savedRecipes') || 'Saved Recipes'}</h2>
      <div className="flex justify-end mb-4 gap-2">
        <Button variant="destructive" onClick={handleRemoveAll}>{t('clearSaved') || t('clearAll') || 'Remove All'}</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {recipes.map((recipe, idx) => (
          <div key={idx} className="relative">
            <RecipeCard recipe={recipe} />
            <Button size="sm" variant="destructive" className="absolute top-2 right-2 z-10" onClick={() => handleRemoveRecipe(idx)}>{t('remove') || 'Remove'}</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
