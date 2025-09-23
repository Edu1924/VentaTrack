
'use server';
/**
 * @fileOverview A flow to generate a motivational alert about inactive POS devices.
 *
 * - generateInactivePosAlert - A function that returns a motivational alert.
 * - InactivePosAlertInput - The input type for the generateInactivePosAlert function.
 * - InactivePosAlertOutput - The return type for the generateInactivePosAlert function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import {z} from 'genkit';

const InactivePosAlertInputSchema = z.object({
    inactiveDevices: z.number().describe('The number of inactive POS devices.'),
});
export type InactivePosAlertInput = z.infer<typeof InactivePosAlertInputSchema>;

const InactivePosAlertOutputSchema = z.object({
  alert: z.string().describe('A short, actionable, and motivational message in Spanish for a salesperson. The message should urge them to take action on their inactive POS devices, mentioning the risk of equipment recovery or penalties.'),
});
export type InactivePosAlertOutput = z.infer<typeof InactivePosAlertOutputSchema>;


export async function generateInactivePosAlert(input: InactivePosAlertInput): Promise<InactivePosAlertOutput> {
  return inactivePosAlertFlow(input);
}

const prompt = ai.definePrompt({
  name: 'inactivePosAlertPrompt',
  input: {schema: InactivePosAlertInputSchema},
  output: {schema: InactivePosAlertOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are a sales coach. A salesperson has {{{inactiveDevices}}} inactive POS devices. Generate a single, concise, and powerful motivational alert in Spanish. The message must urge the salesperson to contact these clients to generate transactions. Emphasize that taking action now is crucial to avoid penalties or the need to recover the equipment. Frame it as an opportunity for them.`,
});

const inactivePosAlertFlow = ai.defineFlow(
  {
    name: 'inactivePosAlertFlow',
    inputSchema: InactivePosAlertInputSchema,
    outputSchema: InactivePosAlertOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
