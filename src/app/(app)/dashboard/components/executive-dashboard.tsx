
'use client';

import type { PosDevice } from '@/lib/types';
import { KpiCards } from './kpi-cards';
import { CommissionDetails } from './commission-details';
import { PosTrackingTable } from './pos-tracking-table';

interface ExecutiveDashboardProps {
  devices: PosDevice[];
}

export function ExecutiveDashboard({ devices }: ExecutiveDashboardProps) {
  const devicesSoldByExecutive = devices.filter(d => d.saleDate);
  const devicesInPossession = devices.filter(d => !d.saleDate && d.assignmentStatus === 'In Possession');

  return (
    <div className="grid gap-6">
        <KpiCards devices={devicesSoldByExecutive} titlePrefix="Mi" />
        <div className="grid gap-6 md:grid-cols-2">
            <CommissionDetails devices={devicesSoldByExecutive} />
             <PosTrackingTable 
                devices={devicesInPossession} 
                title="Dispositivos en Mi Posesión"
                description="Estos son los POS que tienes asignados y están listos para la venta."
            />
        </div>
        <PosTrackingTable 
            devices={devicesSoldByExecutive} 
            title="Mis Ventas Recientes"
            description="Un seguimiento de los dispositivos que has vendido."
        />
    </div>
  );
}
