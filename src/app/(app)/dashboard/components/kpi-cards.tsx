'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, BarChart3, Users } from 'lucide-react';

interface KpiCardsProps {
  totalGpv: number;
  totalTrx: number;
  activeDevices: number;
}

export function KpiCards({ totalGpv, totalTrx, activeDevices }: KpiCardsProps) {
  const kpis = [
    {
      title: 'Ventas (GPV) - 4 Meses',
      value: `S/ ${totalGpv.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-primary',
    },
    {
      title: 'Transacciones - 4 Meses',
      value: totalTrx.toLocaleString('es-PE'),
      icon: BarChart3,
      color: 'text-primary',
    },
    {
      title: 'Dispositivos Activos (Mes Actual)',
      value: activeDevices,
      icon: Users,
      color: 'text-primary',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {kpis.map((kpi) => (
        <Card key={kpi.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
            <kpi.icon className={`h-4 w-4 text-muted-foreground ${kpi.color}`} />
          </CardHeader>
          <CardContent>
            <div className="font-headline text-2xl font-bold">{kpi.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
