
'use client';
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {config} from 'dotenv';

// Load environment variables from .env file
config();

// Verify that the Gemini API key is available
if (!process.env.GEMINI_API_KEY) {
  console.warn(
    'GEMINI_API_KEY is not defined. Please set it in your .env file or environment variables for AI features to work.'
  );
}

export const ai = genkit({
  plugins: [
    googleAI(),
  ],
});
