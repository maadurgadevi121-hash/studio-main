'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useI18nContext } from '@/lib/i18n/TranslationProvider';

type TextInputProps = {
  addIngredients: (ingredients: string[]) => void;
};

export function TextInput({ addIngredients }: TextInputProps) {
  const { t, locale } = useI18nContext();
  const { toast } = useToast();
  const [text, setText] = React.useState('');

  const handleAdd = React.useCallback(() => {
    if (text.trim() === '') {
      toast({
        variant: 'destructive',
        title: t('noIngredientsTitle', 'No ingredients entered'),
        description: t('noIngredientsDesc', 'Please enter your ingredients, separated by commas or new lines.'),
      });
      return;
    }

    const ingredientsArray = text.split(/[\n,]+/).map((ing) => ing.trim()).filter(Boolean);
    addIngredients(ingredientsArray);
    setText('');
  }, [text, addIngredients, t, toast]);

  // Get text content in the current locale
  const placeholderText = React.useMemo(() => t('ingredient_input.example',
    "Example: Chicken, Rice, Tomatoes, Onions\nOr list each ingredient on a new line:\nChicken\nRice\nTomatoes\nOnions"
  ), [t]);

  const instructionText = React.useMemo(() => t('ingredient_input.instruction',
    'Type each ingredient on a new line, or separate them with commas'
  ), [t]);

  const titleText = React.useMemo(() => t('ingredient_input.title',
    'Enter Your Ingredients'
  ), [t]);

  const buttonText = React.useMemo(() => t('ingredient_input.add_button',
    'Add Ingredients'
  ), [t]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-300 to-pink-300 flex items-center justify-center shadow-md">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M12 2C13 5 16 6 17 9C18 12 15 14 15 17C15 20 12 22 12 22C12 22 9 20 9 17C9 14 6 12 7 9C8 6 11 5 12 2Z" fill="#fff" opacity="0.95"/>
            </svg>
          </div>
          <div>
            <CardTitle className="text-lg font-extrabold text-gray-900 dark:text-yellow-200">
              {titleText}
            </CardTitle>
            <div className="h-1 mt-2 rounded-full w-36 bg-gradient-to-r from-amber-200 via-amber-100 to-transparent" />
          </div>
        </div>
        <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-yellow-200 bg-yellow-50 dark:bg-gray-800 rounded px-3 py-2 shadow-sm border border-yellow-200 dark:border-yellow-700">
          {instructionText}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholderText}
          rows={4}
        />
        <Button
          onClick={handleAdd}
          size="lg"
          className="font-bold text-base bg-gradient-to-r from-yellow-400 via-pink-400 to-lime-400 text-white dark:text-white shadow-lg hover:from-yellow-500 hover:to-lime-500 transition-colors w-full md:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          <span>{buttonText}</span>
        </Button>
      </CardContent>
    </Card>
  );
}
