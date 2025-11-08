"use client";
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { RecipeCard } from '@/components/whisper-chef/recipe-card';
import useTranslation from '@/lib/i18n';

export default function HistoryPage() {
  const [recipes, setRecipes] = useState<any[] | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const username = localStorage.getItem('whisperchef_user');
      if (!username) {
        setRecipes(null);
        return;
      }
      fetch(`/api/history?user=${encodeURIComponent(username)}`).then(async (res) => {
        if (res.ok) {
          const json = await res.json();
          setRecipes(json.data || []);
        } else {
          const key = `whisperchef_history_${username}`;
          const history = localStorage.getItem(key);
          setRecipes(history ? JSON.parse(history) : []);
        }
      }).catch(() => {
        const key = `whisperchef_history_${username}`;
        const history = localStorage.getItem(key);
        setRecipes(history ? JSON.parse(history) : []);
      });
    }
  }, []);

  // Remove a single recipe from history
  const handleRemoveRecipe = (idxToRemove: number) => {
    const username = localStorage.getItem('whisperchef_user');
    if (!username) return;
    const key = `whisperchef_history_${username}`;
    const updated = (recipes || []).filter((_, idx) => idx !== idxToRemove);
    localStorage.setItem(key, JSON.stringify(updated));
    setRecipes(updated);
  };

  // Remove all history
  const handleClearHistory = () => {
    const username = localStorage.getItem('whisperchef_user');
    if (!username) return;
    const key = `whisperchef_history_${username}`;
    localStorage.removeItem(key);
    setRecipes([]);
    alert(t('History Cleared') || 'History cleared!');
  };

  if (recipes === null) {
    return (
      <div className="max-w-2xl mx-auto mt-16 text-center text-xl text-gray-600 font-semibold animate-fade-in">
        {t('Please Login') || 'Please '} <a href="/login" className="text-blue-600 underline">{t('login ') || 'login'}</a> {t('to View History') || ' to view your history.'}
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="max-w-2xl mx-auto mt-16 text-center text-xl text-gray-500 font-semibold animate-fade-in">
        {t('History None') || 'No recipes found in history yet.'}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto mt-10 px-4 bg-white dark:bg-gray-900 rounded-3xl shadow-xl p-6">
      <h2 className="text-3xl font-bold mb-6 text-center text-gradient-food drop-shadow dark:text-orange-200">{t('historyTitle') || 'Recipe Search & Generation History'}</h2>
      <div className="flex justify-end mb-4 gap-2">
        <Button variant="destructive" onClick={handleClearHistory}>{t('clearAll') || 'Remove All'}</Button>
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
