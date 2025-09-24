
'use client';

import type { PosDevice } from '@/lib/types';
import { KpiCards } from './kpi-cards';
import { CommissionDetails } from './commission-details';
import { PosTrackingTable } from './pos-tracking-table';
import { SalesReport } from './sales-report';
import { SalesChart } from './sales-chart';
import { useDashboard } from '../../layout';

interface AdminCoordinatorDashboardProps {
  devices: PosDevice[];
}

export function AdminCoordinatorDashboard({ devices }: AdminCoordinatorDashboardProps) {
  const { user } = useDashboard();
  const titlePrefix = user?.role === 'Administrator' ? 'Global' : 'Coordinación';

  return (
    <>
      <KpiCards devices={devices} titlePrefix={titlePrefix} />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SalesChart devices={devices} />
        </div>
        <div className="flex flex-col gap-6">
          <CommissionDetails devices={devices} />
          <SalesReport />
        </div>
      </div>
      <PosTrackingTable 
        devices={devices} 
        title="Vista General de Dispositivos"
        description="Todos los dispositivos vendidos y en posesión del equipo."
      />
    </>
  );
}
