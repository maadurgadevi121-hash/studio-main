'use server';

/**
 * @fileOverview An image-to-ingredients AI agent.
 *
 * - imageToIngredients - A function that handles the image to ingredients process.
 * - ImageToIngredientsInput - The input type for the imageToIngredients function.
 * - ImageToIngredientsOutput - The return type for the imageToIngredients function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImageToIngredientsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of ingredients, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ImageToIngredientsInput = z.infer<typeof ImageToIngredientsInputSchema>;

const ImageToIngredientsOutputSchema = z.object({
  ingredients: z.array(z.string()).describe('A list of ingredients detected in the image.'),
  description: z.string().describe('A brief description of what is shown in the image'),
  possibleDishes: z.array(z.string()).describe('Potential dishes that could be made with these ingredients'),
  nutritionalHints: z.array(z.string()).describe('Basic nutritional information about the ingredients'),
});
export type ImageToIngredientsOutput = z.infer<typeof ImageToIngredientsOutputSchema>;

export async function imageToIngredients(input: ImageToIngredientsInput): Promise<ImageToIngredientsOutput> {
  return imageToIngredientsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'imageToIngredientsPrompt',
  input: {schema: ImageToIngredientsInputSchema},
  output: {schema: ImageToIngredientsOutputSchema},
  prompt: `You are an expert chef and nutritionist analyzing food photos.

  Look at the provided photo and analyze:
  1. List all visible ingredients
  2. Describe what is shown in the image
  3. Suggest possible dishes that could be made with these ingredients
  4. Provide basic nutritional information about the ingredients

  Be specific and detailed in your analysis.

  Photo: {{media url=photoDataUri}}`,
});

const imageToIngredientsFlow = ai.defineFlow(
  {
    name: 'imageToIngredientsFlow',
    inputSchema: ImageToIngredientsInputSchema,
    outputSchema: ImageToIngredientsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
