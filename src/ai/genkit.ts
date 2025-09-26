
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// Note: dotenv is now loaded in next.config.ts to ensure it's available for all server-side operations.

// Verifica que la API key de Gemini esté disponible
if (!process.env.GEMINI_API_KEY) {
  console.warn(
    'GEMINI_API_KEY is not defined. Please set it in your .env file or environment variables for AI features to work.'
  );
}

export const ai = genkit({
  plugins: [
    googleAI({
      textGenerationModel: 'gemini-pro',
    }),
  ],
});
