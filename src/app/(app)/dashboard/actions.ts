'use server';

import { generateSalesReport } from '@/ai/flows/sales-report-generation';
import { posDevices } from '@/lib/data';

function convertToCsv(data: typeof posDevices): string {
    const header = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).join(','));
    return [header, ...rows].join('\\n');
}

export async function generateReportAction(prevState: { summary: string }, formData: FormData) {
    try {
        const csvData = convertToCsv(posDevices);
        const result = await generateSalesReport({ data: csvData });
        return { summary: result.summary };
    } catch (error) {
        console.error(error);
        return { summary: 'Failed to generate report.' };
    }
}
