import { config } from 'dotenv';
config();

import '@/ai/flows/image-to-ingredients.ts';
import '@/ai/flows/voice-to-ingredients.ts';
import '@/ai/flows/generate-recipes-from-ingredients.ts';