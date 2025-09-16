
'use server';

// NOTE: The AI generation part has been temporarily disabled due to API configuration issues.
// This action now returns a static message.

// import { generateSalesReport } from '@/ai/flows/sales-report-generation';
import { posDevices } from '@/lib/data';

function convertToCsv(data: typeof posDevices): string {
    const header = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).join(','));
    return [header, ...rows].join('\\n');
}

export async function generateReportAction(prevState: { summary: string }, formData: FormData) {
    try {
        // AI call is disabled. Returning a fallback message.
        // const csvData = convertToCsv(posDevices);
        // const result = await generateSalesReport({ data: csvData });
        // return { summary: result.summary };
        
        // Simulating a delay and returning a static report
        await new Promise(resolve => setTimeout(resolve, 500));
        return { summary: 'Análisis de IA temporalmente no disponible. Por favor, revise los datos manualmente.\n\n- Volumen total: S/ 1,577.50\n- Dispositivos inactivos: 1' };

    } catch (error) {
        console.error(error);
        return { summary: 'No se pudo generar el reporte.' };
    }
}
