
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating sales reports summarizing key performance indicators.
 *
 * - generateSalesReport - A function that generates a sales report based on input data.
 * - SalesReportInput - The input type for the generateSalesReport function.
 * - SalesReportOutput - The return type for the generateSalesReport function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import {z} from 'genkit';

const SalesReportInputSchema = z.object({
  data: z.string().describe('A string containing sales data in CSV format, with columns like id_merchant, num_serie, producto, oferta, nbr_comercial, gpv_m0, trx_m0, etc.'),
});
export type SalesReportInput = z.infer<typeof SalesReportInputSchema>;

const SalesReportOutputSchema = z.object({
  summary: z.string().describe('A summary of the sales report, including key performance indicators such as average transaction value, number of devices not meeting minimum transaction requirements, and total sales volume.'),
});
export type SalesReportOutput = z.infer<typeof SalesReportOutputSchema>;

export async function generateSalesReport(input: SalesReportInput): Promise<SalesReportOutput> {
  return generateSalesReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'salesReportPrompt',
  input: {schema: SalesReportInputSchema},
  output: {schema: SalesReportOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are an expert sales analyst. Generate a sales report summary based on the following data.\n\nData: {{{data}}}\n\nInclude the following key performance indicators:\n- Average transaction value\n- Number of devices not meeting minimum transaction requirements (minimum 400 soles in 3 transactions)\n- Total sales volume\n\nProvide a concise and informative summary.`,
});

const generateSalesReportFlow = ai.defineFlow(
  {
    name: 'generateSalesReportFlow',
    inputSchema: SalesReportInputSchema,
    outputSchema: SalesReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
