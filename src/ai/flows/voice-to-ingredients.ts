'use server';

/**
 * @fileOverview A flow that converts voice input to a list of ingredients.
 *
 * - voiceToIngredients - A function that handles the voice to ingredients conversion process.
 * - VoiceToIngredientsInput - The input type for the voiceToIngredients function.
 * - VoiceToIngredientsOutput - The return type for the voiceToIngredients function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceToIngredientsInputSchema = z.object({
  voiceDataUri: z
    .string()
    .describe(
      "A voice recording of ingredients, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  locale: z.string().optional().describe('Optional locale code (e.g., en, hi, bn, ta, te) to prefer ingredient names in that language.'),
});

export type VoiceToIngredientsInput = z.infer<typeof VoiceToIngredientsInputSchema>;

const VoiceToIngredientsOutputSchema = z.object({
  ingredients: z.array(z.string()).describe('A list of ingredients extracted from the voice recording.'),
});

export type VoiceToIngredientsOutput = z.infer<typeof VoiceToIngredientsOutputSchema>;

export async function voiceToIngredients(input: VoiceToIngredientsInput): Promise<VoiceToIngredientsOutput> {
  return voiceToIngredientsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voiceToIngredientsPrompt',
  input: {schema: VoiceToIngredientsInputSchema},
  output: {schema: VoiceToIngredientsOutputSchema},
  prompt: `You are a helpful assistant that converts voice recordings of ingredients into a list of ingredients.
  Please extract the ingredients from the following voice recording and return them as a JSON array of strings.

  When a locale is provided in the input (for example 'hi' for Hindi, 'bn' for Bengali, 'ta' for Tamil, 'te' for Telugu), prefer ingredient and spice names in that language when possible. For example, return "masala" or local spice names instead of English 'spices' when appropriate. If translating ingredient names makes sense, provide the ingredient names in the requested language.

  Voice Recording: {{media url=voiceDataUri}}
  `,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const voiceToIngredientsFlow = ai.defineFlow(
  {
    name: 'voiceToIngredientsFlow',
    inputSchema: VoiceToIngredientsInputSchema,
    outputSchema: VoiceToIngredientsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
