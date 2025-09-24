
'use client';

import type { PosDevice, User } from '@/lib/types';
import { KpiCards } from './kpi-cards';
import { CommissionDetails } from './commission-details';
import { TeamPerformance } from './team-performance';
import { PosTrackingTable } from './pos-tracking-table';

interface SupervisorDashboardProps {
  devices: PosDevice[];
  teamMembers: User[];
}

export function SupervisorDashboard({ devices, teamMembers }: SupervisorDashboardProps) {
  
  return (
    <div className="grid gap-6">
      <KpiCards devices={devices} titlePrefix="Equipo:" />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-2">
             <TeamPerformance devices={devices} teamMembers={teamMembers} />
          </div>
          <CommissionDetails devices={devices} />
      </div>
      <PosTrackingTable 
        devices={devices} 
        title="Actividad Reciente del Equipo"
        description="Últimas ventas y asignaciones de dispositivos de tus ejecutivos."
      />
    </div>
  );
}
