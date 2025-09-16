'use server';
/**
 * @fileOverview A flow to look up business information by its RUC number.
 *
 * - lookupRuc - A function that fetches business data for a given RUC.
 * - RucLookupInput - The input type for the lookupRuc function.
 * - RucLookupOutput - The return type for the lookupRuc function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const RucLookupInputSchema = z.object({
  ruc: z.string().length(11, 'El RUC debe tener 11 dígitos.').describe('The 11-digit RUC number of the business.'),
});
export type RucLookupInput = z.infer<typeof RucLookupInputSchema>;

const RucLookupOutputSchema = z.object({
  razonSocial: z.string().describe('The official business name (Razón Social).'),
  nombreComercial: z.string().describe('The commercial name of the business.'),
  address: z.string().describe('The fiscal address of the business.'),
});
export type RucLookupOutput = z.infer<typeof RucLookupOutputSchema>;


// Mock tool that simulates fetching data from an external API (like SUNAT)
const getBusinessInfoByRuc = ai.defineTool(
    {
      name: 'getBusinessInfoByRuc',
      description: 'Obtiene información de una empresa (razón social, nombre comercial, dirección) a partir de su número de RUC. Simula una consulta a la SUNAT.',
      inputSchema: RucLookupInputSchema,
      outputSchema: RucLookupOutputSchema,
    },
    async ({ ruc }) => {
      console.log(`Tool: Looking up RUC ${ruc}...`);
      // In a real application, this would call the SUNAT API.
      // We'll return mock data for demonstration.
      const mockDatabase: { [key: string]: RucLookupOutput } = {
        '20602636376': {
          razonSocial: 'CULQI S.A.C.',
          nombreComercial: 'Culqi',
          address: 'AV. JAVIER PRADO ESTE NRO. 460 INT. 2101 LIMA - LIMA - SAN ISIDRO',
        },
        '20100047218': {
          razonSocial: 'BCP S.A.',
          nombreComercial: 'BCP',
          address: 'CAL. LAS CAMELIAS NRO. 750 INT. PISO 9 LIMA - LIMA - SAN ISIDRO',
        },
        '20546252348': {
          razonSocial: 'TIENDAS TAMBO S.A.C.',
          nombreComercial: 'Tambo',
          address: 'AV. PRIMAVERA NRO. 1878 INT. 601 LIMA - LIMA - SANTIAGO DE SURCO',
        },
      };

      if(mockDatabase[ruc]) {
        return mockDatabase[ruc];
      }

      return {
        razonSocial: 'Empresa de Ejemplo S.A.C.',
        nombreComercial: 'La Esquina Feliz',
        address: `Av. Siempre Viva 742, ${ruc.slice(2,5)}`,
      };
    }
);

// This is the main flow that the frontend will call.
const rucLookupFlow = ai.defineFlow(
  {
    name: 'rucLookupFlow',
    inputSchema: RucLookupInputSchema,
    outputSchema: RucLookupOutputSchema,
  },
  async ({ ruc }) => {
    console.log(`Flow: Starting RUC lookup for ${ruc}`);
    
    // We directly call the tool here. In a more complex scenario,
    // we could let an LLM decide which tool to use.
    const businessInfo = await getBusinessInfoByRuc({ ruc });
    
    console.log(`Flow: Found data for ${ruc}:`, businessInfo);
    return businessInfo;
  }
);


export async function lookupRuc(input: RucLookupInput): Promise<RucLookupOutput> {
  return rucLookupFlow(input);
}
