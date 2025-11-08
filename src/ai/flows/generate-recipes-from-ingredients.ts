"use server";

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getFromCache, setInCache } from '@/lib/recipe-cache';
import { translate, batchTranslate } from './translate';
import { checkQuota, getQuotaReset } from '@/lib/rate-limiter';

const GenerateRecipesFromIngredientsInputSchema = z.object({
  ingredients: z
    .string()
    .describe('A comma separated list of ingredients to generate recipes from.'),
  servings: z
    .number()
    .min(1)
    .default(2)
    .describe('Number of people the recipe should serve'),
  locale: z.string().optional().describe('Optional locale code to produce recipe names, ingredients and instructions in the requested language.'),
  count: z.number().min(1).max(12).default(6).optional().describe('Number of recipes to generate (default 6, max 12).'),
  detailedMode: z.boolean().optional().describe('If true, generate highly detailed recipes (longer, may take more time).'),
});
export type GenerateRecipesFromIngredientsInput = z.infer<
  typeof GenerateRecipesFromIngredientsInputSchema
>;

const RecipeSchema = z.object({
  name: z.string().describe('The name of the recipe.'),
  description: z.string().describe('A short description of the recipe.'),
  servings: z.number().describe('Number of people the recipe serves'),
  prepTime: z.number().describe('Preparation time in minutes'),
  cookTime: z.number().describe('Cooking time in minutes'),
  totalTime: z.number().describe('Total time including prep and cooking in minutes'),
  ingredients: z.array(
    z.object({
      item: z.string().describe('The ingredient name'),
      amount: z.string().describe('The amount needed'),
      notes: z.string().optional().describe('Optional preparation notes')
    })
  ).describe('List of ingredients with amounts'),
  // Accept either a single string or an array of step strings. Prefer an array of steps when possible.
  instructions: z.union([
    z.string(),
    z.array(z.string()),
  ]).describe('Step-by-step instructions for the recipe (preferably an array of steps).'),
  difficultyLevel: z.enum(['Easy', 'Medium', 'Hard']).describe('Recipe difficulty level'),
});

const GenerateRecipesFromIngredientsOutputSchema = z.array(RecipeSchema);
export type GenerateRecipesFromIngredientsOutput = z.infer<
  typeof GenerateRecipesFromIngredientsOutputSchema
>;

import { basicTemplates, categorizeIngredients } from '@/lib/recipe-templates';

export async function generateRecipesFromIngredients(
  input: GenerateRecipesFromIngredientsInput
): Promise<GenerateRecipesFromIngredientsOutput> {
  const baseKey = `recipes:${input.ingredients.trim().toLowerCase()}`;
  const key = input.locale ? `${input.locale}:${baseKey}` : baseKey;
  
  // 1. Check cache first for instant response
  const cached = getFromCache<GenerateRecipesFromIngredientsOutput>(baseKey, input.locale);
  if (cached) {
    return cached;
  }
  
  // 2. Provide instant template-based recipe while AI generates
  const category = categorizeIngredients(input.ingredients);
  const template = basicTemplates[category] || basicTemplates.mixed;
  
  // 3. Build template-based quick recipes and ensure we return at least 6 recipes (or more if requested)
  const templates = basicTemplates[category] || basicTemplates.mixed;
  const minimumCount = 6;
  const desiredCount = Math.max(
    minimumCount,
    (typeof input.count === 'number' && input.count >= 1) ? input.count : 6
  );

  const quickRecipes: GenerateRecipesFromIngredientsOutput = [];
  const inputItems = input.ingredients ? input.ingredients.split(/,\s*/).map(i => i.trim()).filter(Boolean) : [];
  if (templates && templates.length > 0) {
    let idx = 0;
    while (quickRecipes.length < desiredCount) {
      const template = templates[idx % templates.length];
      // Variation index to make repeated templates slightly different
      const variation = Math.floor(quickRecipes.length / templates.length) + 1;

      const ingredients = template.ingredients.map((ing, ingIndex) => {
        if (ing.item === 'mixed vegetables' || ing.item === 'vegetables' || ing.item === 'protein') {
          // Rotate through provided ingredients to create variations
          const pick = inputItems.length > 0 ? inputItems[(quickRecipes.length + ingIndex) % inputItems.length] : ing.item;
          return {
            item: pick || ing.item,
            amount: ing.amount,
            notes: ing.notes || (inputItems.length > 1 ? `or use ${inputItems.slice(1).join(', ')}` : undefined)
          } as any;
        }
        return ing as any;
      });

      quickRecipes.push({
        name: variation > 1 ? `${template.name} (Variation ${variation})` : template.name,
        description: template.description,
        servings: template.servings,
        prepTime: template.prepTime,
        cookTime: template.cookTime,
        totalTime: template.totalTime,
        ingredients,
        instructions: template.instructions,
        difficultyLevel: template.difficultyLevel as "Easy" | "Medium" | "Hard"
      });
      idx += 1;
    }
  }
  
  // If a non-English locale was requested, translate quick templates so UI shows localized text immediately
  const translateString = async (text: string, target?: string) => {
    if (!target || target === 'en' || !text) return text;
    try {
      const r = await translate({ text, target });
      return r.translated || text;
    } catch (e) {
      console.error('translateString error', e);
      return text;
    }
  };

  if (input.locale && input.locale !== 'en') {
    // Translate quick recipes in parallel (name, description, ingredient items/notes, instructions)
    await Promise.all(
      quickRecipes.map(async (rec) => {
        rec.name = await translateString(rec.name, input.locale);
        rec.description = await translateString(rec.description, input.locale);
        // Batch translate ingredient items and notes when possible to reduce model calls
        const items = rec.ingredients.map((ing) => String(ing.item || ''));
        const translatedItems = await batchTranslate(items, input.locale!);
        rec.ingredients = await Promise.all(rec.ingredients.map(async (ing, i) => ({
          ...ing,
          item: translatedItems[i] || ing.item,
          notes: ing.notes ? await translateString(String(ing.notes || ''), input.locale!) : undefined,
        })));

        if (Array.isArray(rec.instructions)) {
          rec.instructions = await batchTranslate(rec.instructions.map((s: any) => String(s)), input.locale!);
        } else if (typeof rec.instructions === 'string') {
          // normalize single-string instructions into an array after translation
          rec.instructions = [await translateString(rec.instructions as string, input.locale)];
        }
      })
    );
  }

  // Store quick recipes in cache for a short time and attempt to obtain full AI recipes
  setInCache(baseKey, quickRecipes, 1000 * 30, input.locale);

  // Helper: promise timeout
  const withTimeout = <T,>(p: Promise<T>, ms: number): Promise<T> => {
    return new Promise<T>((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error('timeout'));
        }
      }, ms);
      p.then((v) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(v);
        }
      }).catch((e) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(e);
        }
      });
    });
  };

  // Try to get full AI recipes within an upper bound (55s). If it resolves in time,
  // return the AI recipes to the caller. If it times out or errors, return quick templates
  // immediately and let the background job finish to update cache for subsequent requests.
  const aiPromise = generateRecipesFromIngredientsFlow(input);

  try {
    // Increase timeout to allow for retries
    const aiRecipes = await withTimeout(aiPromise, 65_000);
    if (aiRecipes && aiRecipes.length > 0) {
      // Format AI recipes
      const formattedRecipes = aiRecipes.map(recipe => {
        let steps: string[] = [];
        if (Array.isArray(recipe.instructions)) {
          steps = recipe.instructions.map(s => String(s).trim()).filter(Boolean);
        } else if (typeof recipe.instructions === 'string') {
          const raw = recipe.instructions as string;
          steps = raw.split(/\n(?=\d+\.)|(?<=\.|\?|\!)\s+/)
            .map(s => s.replace(/^\d+\.\s*/, '').trim())
            .filter(Boolean);
        }
        return {
          ...recipe,
          instructions: steps,
          difficultyLevel: recipe.difficultyLevel || "Medium"
        };
      });

      // If a non-English locale was requested, translate AI results as well (use batched calls when possible)
      if (input.locale && input.locale !== 'en') {
        await Promise.all(
          formattedRecipes.map(async (rec) => {
            rec.name = await translateString(rec.name, input.locale);
            rec.description = await translateString(rec.description, input.locale);
            const items = rec.ingredients.map((ing: any) => String(ing.item || ''));
            const translatedItems = await batchTranslate(items, input.locale!);
            rec.ingredients = await Promise.all(rec.ingredients.map(async (ing: any, i: number) => ({
              ...ing,
              item: translatedItems[i] || ing.item,
              notes: ing.notes ? await translateString(String(ing.notes || ''), input.locale!) : undefined,
            })));

            if (Array.isArray(rec.instructions)) {
              rec.instructions = await batchTranslate(rec.instructions.map((s: any) => String(s)), input.locale!);
            } else if (typeof rec.instructions === 'string') {
              // normalized to array for consistent UI handling
              rec.instructions = [await translateString(rec.instructions as string, input.locale!)];
            }
          })
        );
      }

      // Update cache with AI-generated recipes for 10 minutes (locale-scoped)
      setInCache(baseKey, formattedRecipes, 1000 * 60 * 10, input.locale);
      return formattedRecipes;
    }
  } catch (err) {
    // Timeout or error: fall back to quick templates and continue background update
    // Start background completion that will update cache when ready
  aiPromise.then(async (aiRecipes) => {
      try {
          if (aiRecipes && aiRecipes.length > 0) {
          const formattedRecipes = aiRecipes.map(recipe => {
            let steps: string[] = [];
            if (Array.isArray(recipe.instructions)) {
              steps = recipe.instructions.map(s => String(s).trim()).filter(Boolean);
            } else if (typeof recipe.instructions === 'string') {
              const raw = recipe.instructions as string;
              steps = raw.split(/\n(?=\d+\.)|(?<=\.|\?|\!)\s+/)
                .map(s => s.replace(/^\d+\.\s*/, '').trim())
                .filter(Boolean);
            }
            return { ...recipe, instructions: steps, difficultyLevel: recipe.difficultyLevel || "Medium" };
          });
          // If locale requested, translate before caching
          if (input.locale && input.locale !== 'en') {
            try {
              await Promise.all(
                formattedRecipes.map(async (rec) => {
                  rec.name = await translateString(rec.name, input.locale);
                  rec.description = await translateString(rec.description, input.locale);
                  rec.ingredients = await Promise.all(
                    rec.ingredients.map(async (ing) => ({
                      ...ing,
                      item: await translateString(ing.item, input.locale),
                      notes: ing.notes ? await translateString(ing.notes, input.locale) : undefined,
                    }))
                  );
                  if (Array.isArray(rec.instructions)) {
                    rec.instructions = await Promise.all(rec.instructions.map((s: string) => translateString(s, input.locale)));
                  } else if (typeof rec.instructions === 'string') {
                    // normalize to array
                    rec.instructions = [await translateString(rec.instructions as string, input.locale)];
                  }
                })
              );
            } catch (e) {
              console.error('Background translation failed:', e);
            }
          }
          setInCache(baseKey, formattedRecipes, 1000 * 60 * 10, input.locale);
        }
      } catch (e) {
        console.error('Error formatting background AI recipes', e);
      }
    }).catch(e => {
      console.error('Background AI generation failed:', e);
    });
    return quickRecipes;
  }

  // If AI returned an empty array or nothing matched, return quick templates
  return quickRecipes;
}

const prompt = ai.definePrompt({
  name: 'generateRecipesFromIngredientsPrompt',
  input: { schema: GenerateRecipesFromIngredientsInputSchema },
  output: { schema: GenerateRecipesFromIngredientsOutputSchema },
  prompt: `You are WhisperChef, an experienced chef and teacher. Your job is to generate multiple clear, beginner-friendly recipes for the user.

Input: Ingredients: {{ingredients}}
Locale: {{locale}}

Guidelines for language:
1. If a locale is provided, ALL content MUST be in that language - no English words should remain
2. This includes:
   - Recipe names (use traditional names in target language)
   - Descriptions
   - All ingredient names (use local terms)
   - All measurement units (convert to local conventions)
   - All cooking instructions
   - All notes and hints
3. Use native script and terms for the target language
4. Do not transliterate English words - use proper native vocabulary
5. Respect local cooking terminology and conventions

Guidelines (aim for speed and clarity):
 - Aim to produce useful full recipes quickly. Prefer concise, well-structured output that can be produced fast.
 - Produce between 8 and 15 clear, numbered steps for normal dishes. For inherently complex dishes you may produce up to 25 steps, but prefer shorter step counts when possible to reduce generation time.
 - If the input field 'detailedMode' is true, produce very detailed recipes. For each step include: exact duration (minutes/seconds), heat/flame level (e.g., low/medium/high or stove setting), utensil/equipment required, and any temperature guidance. Even when 'detailedMode' is false, include heat/flame and approximate timing where it improves clarity.
- Start with basic preparation (gathering utensils, washing hands, prepping ingredients) and then list cooking steps in order.
- List every required ingredient with quantities (metric units preferred) and any short prep notes (e.g., "chopped", "diced", "washed").
- Use simple, direct language and avoid unnecessary verbosity. Break complex actions into at least two steps, but avoid extremely granular micro-steps unless the dish requires them.
- Output must include for each recipe:
  1. name (string)
  2. description (short string)
  3. ingredients: array of { item, amount, notes? }
  4. instructions: array of step strings (numbered steps)
  5. prepTime, cookTime, totalTime (numbers in minutes)
  6. servings (number)
  7. difficultyLevel (Easy|Medium|Hard)

Format your response as JSON matching the expected output schema. Keep output parseable and concise so it can be returned quickly.
`,
});

const generateRecipesFromIngredientsFlow = ai.defineFlow(
  {
    name: 'generateRecipesFromIngredientsFlow',
    inputSchema: GenerateRecipesFromIngredientsInputSchema,
    outputSchema: GenerateRecipesFromIngredientsOutputSchema,
  },
  async (input) => {
    // Check quota before making API call
    if (!checkQuota('recipe_generation', 5, 60000)) {
      const resetMs = getQuotaReset('recipe_generation');
      console.log(`Recipe generation quota exceeded. Reset in ${Math.ceil(resetMs / 1000)}s`);
      // Return empty array to trigger fallback to template-based recipes
      return [] as any;
    }

    const maxRetries = 2;
    const baseDelay = 2000; // Start with 2 second delay

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const { output } = await prompt(input);
        return output!;
      } catch (err: any) {
        // Check if it's a quota error
        const msg = String(err?.message || '');
        if (msg.includes('429') || msg.toLowerCase().includes('too many requests') || msg.includes('generate_content_free_tier_requests')) {
          console.log('Recipe generation quota exceeded, using template-based recipes');
          return [] as any;
        }

        // Check if it's a 503 error (service overloaded)
        const is503 = err?.message?.includes('503 Service Unavailable') || 
                     err?.message?.includes('model is overloaded');
        
        if (is503 && attempt < maxRetries - 1) {
          // Calculate delay with exponential backoff
          const delay = baseDelay * Math.pow(2, attempt);
          console.log(`Attempt ${attempt + 1} failed, retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        // If not 503 or last attempt, log and return fallback
        try { console.error('generateRecipesFromIngredientsFlow: model call failed', err); } catch (_) {}
        return [] as any;
      }
    }
    return [] as any;
  }
);
