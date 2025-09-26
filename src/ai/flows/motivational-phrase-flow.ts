
'use server';
/**
 * @fileOverview A flow to generate a motivational phrase for sales representatives.
 *
 * - generateMotivationalPhrase - A function that returns a motivational phrase.
 * - MotivationalPhraseOutput - The return type for the generateMotivationalPhrase function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import {z} from 'genkit';

const MotivationalPhraseOutputSchema = z.object({
  phrase: z.string().describe('A short, uplifting, and motivational phrase for a salesperson starting their day. The phrase should be in Spanish.'),
});
export type MotivationalPhraseOutput = z.infer<typeof MotivationalPhraseOutputSchema>;


export async function generateMotivationalPhrase(): Promise<MotivationalPhraseOutput> {
  return motivationalPhraseFlow();
}

const prompt = ai.definePrompt({
  name: 'motivationalPhrasePrompt',
  output: {schema: MotivationalPhraseOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are a motivational coach for a sales team. Generate a single, concise, and powerful motivational phrase in Spanish to inspire a salesperson at the beginning of their day.`,
});

const motivationalPhraseFlow = ai.defineFlow(
  {
    name: 'motivationalPhraseFlow',
    outputSchema: MotivationalPhraseOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
