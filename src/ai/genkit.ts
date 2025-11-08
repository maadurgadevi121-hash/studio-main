import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const defaultModel = process.env.GENKIT_MODEL ?? 'googleai/gemini-2.5-flash';

export const ai = genkit({
  plugins: [googleAI()],
  model: defaultModel,
});
