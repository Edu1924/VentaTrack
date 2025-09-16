
'use server';

import { generateSalesReport } from '@/ai/flows/sales-report-generation';
import { allPosDevices, user } from '@/lib/data';
import type { PosDevice } from '@/lib/types';
import { allUsers } from '@/lib/data';

function getTeamMemberNames(): string[] {
    const team: string[] = [user.name];

    if (user.role === 'Supervisor') {
        const myExecutives = allUsers.filter(u => u.supervisorId === user.id);
        team.push(...myExecutives.map(u => u.name));
    } else if (user.role === 'Coordinator') {
        const mySupervisors = allUsers.filter(u => user.team?.includes(u.id!));
        team.push(...mySupervisors.map(u => u.name));
        for (const supervisor of mySupervisors) {
            const supervisorExecutives = allUsers.filter(u => u.supervisorId === supervisor.id);
            team.push(...supervisorExecutives.map(u => u.name));
        }
    }
    
    return team;
}

function getVisibleDevices(): PosDevice[] {
     switch (user.role) {
      case 'Administrator':
        return allPosDevices;
      case 'Coordinator':
      case 'Supervisor':
        const teamMemberNames = getTeamMemberNames();
        return allPosDevices.filter(d => d.assignedTo && teamMemberNames.includes(d.assignedTo));
      case 'Executive':
        return allPosDevices.filter(d => d.assignedTo === user.name);
      case 'HR':
        return [];
      default:
        return [];
    }
}

function convertToCsv(data: typeof allPosDevices): string {
    if (data.length === 0) return '';
    const header = Object.keys(data[0]).join(',');
    const rows = data.map(row => 
        Object.values(row).map(value => 
            `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
    );
    return [header, ...rows].join('\\n');
}

export async function generateReportAction(prevState: { summary: string }, formData: FormData) {
    try {
        const userVisibleDevices = getVisibleDevices();
        if (userVisibleDevices.length === 0) {
            return { summary: 'No hay datos de dispositivos para generar el reporte.' };
        }
        
        const csvData = convertToCsv(userVisibleDevices);
        const result = await generateSalesReport({ data: csvData });
        return { summary: result.summary };
        
    } catch (error) {
        console.error("Error generating sales report:", error);
        return { summary: 'No se pudo generar el reporte. Inténtalo de nuevo más tarde.' };
    }
}
