// DO NOT MODIFY/DELETE
'use server';

import {
  generateRecipesFromIngredients,
  GenerateRecipesFromIngredientsOutput,
} from '@/ai/flows/generate-recipes-from-ingredients';
import { imageToIngredients, ImageToIngredientsOutput } from '@/ai/flows/image-to-ingredients';
import { voiceToIngredients, VoiceToIngredientsOutput } from '@/ai/flows/voice-to-ingredients';


export async function getRecipes(
  ingredients: string,
  count?: number,
  detailedMode?: boolean,
  locale?: string
): Promise<GenerateRecipesFromIngredientsOutput> {
  if (!ingredients) {
    return [];
  }
  try {
    // `count` here is the number of recipes requested. Keep servings default small (2).
    const recipes = await generateRecipesFromIngredients({
      ingredients,
      count: count || 6,
      servings: 2,
      detailedMode: !!detailedMode,
      locale: locale, // Pass the locale to the generation flow
    });
    return recipes;
  } catch (error) {
    console.error('Error generating recipes:', error);
    throw new Error('Failed to generate recipes. Please check your API key and try again.');
  }
}

export async function getIngredientsFromImage(photoDataUri: string): Promise<ImageToIngredientsOutput> {
  try {
    const result = await imageToIngredients({ photoDataUri });
    return result;
  } catch (error) {
    console.error('Error processing image:', error);
    throw new Error('Failed to detect ingredients from image. Please try again.');
  }
}

export async function getIngredientsFromVoice(voiceDataUri: string): Promise<VoiceToIngredientsOutput> {
  try {
    const result = await voiceToIngredients({ voiceDataUri });
    return result;
  } catch (error) {
    console.error('Error processing voice:', error);
    throw new Error('Failed to transcribe ingredients from voice. Please try again.');
  }
}