
'use server';

import { generateSalesReport } from '@/ai/flows/sales-report-generation';
import type { PosDevice } from '@/lib/types';
// Note: The data from src/lib/data.ts is deprecated.
// This action now primarily works with data passed from the client.

function convertToCsv(data: PosDevice[]): string {
    if (data.length === 0) return '';
    const header = Object.keys(data[0]).join(',');
    const rows = data.map(row => 
        Object.values(row).map(value => 
            `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
    );
    return [header, ...rows].join('\\n');
}

export async function generateReportAction(prevState: { summary: string }, formData: FormData): Promise<{ summary: string; }> {
    try {
        const devicesCsv = formData.get('devicesCsv') as string;
        let devices: PosDevice[];

        if (devicesCsv) {
            // If data is provided from the client, use it
            devices = JSON.parse(devicesCsv);
        } else {
           return { summary: 'No se proporcionaron datos de dispositivos para generar el reporte.' };
        }

        if (devices.length === 0) {
            return { summary: 'No hay datos de dispositivos para generar el reporte.' };
        }
        
        const csvData = convertToCsv(devices);
        const result = await generateSalesReport({ data: csvData });
        return { summary: result.summary };
        
    } catch (error) {
        console.error("Error generating sales report:", error);
        return { summary: 'No se pudo generar el reporte. Inténtalo de nuevo más tarde.' };
    }
}
