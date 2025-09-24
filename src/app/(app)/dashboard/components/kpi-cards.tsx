
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, BarChart3, Users, Smartphone } from 'lucide-react';
import type { PosDevice } from '@/lib/types';
import { useMemo } from 'react';
import { differenceInCalendarMonths, parseISO } from 'date-fns';

interface KpiCardsProps {
  devices: PosDevice[];
  titlePrefix?: string;
}

export function KpiCards({ devices, titlePrefix = "" }: KpiCardsProps) {
  const { totalGpv, totalTrx, activeDevices } = useMemo(() => {
    if (!devices || devices.length === 0) {
      return { totalGpv: 0, totalTrx: 0, activeDevices: 0 };
    }
    
    const now = new Date();
    let totalGpv = 0;
    let totalTrx = 0;
    let activeDevices = 0;

    devices.forEach(d => {
      const gpvFields = [d.gpv_m0, d.gpv_m1, d.gpv_m2, d.gpv_m3];
      const trxFields = [d.trx_m0, d.trx_m1, d.trx_m2, d.trx_m3];
      
      totalGpv += gpvFields.reduce((a, b) => a + b, 0);
      totalTrx += trxFields.reduce((a, b) => a + b, 0);

      // Active devices are those with transactions in the current month (M0 of their sale)
      if (d.saleDate) {
        const saleDate = parseISO(d.saleDate);
        const monthDiff = differenceInCalendarMonths(now, saleDate);
        if (monthDiff === 0 && d.trx_m0 > 0) {
            activeDevices++;
        }
      }
    });

    return { totalGpv, totalTrx, activeDevices };
  }, [devices]);

  const kpis = [
    {
      title: `${titlePrefix} Ventas (GPV) - Total`,
      value: `S/ ${totalGpv.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-primary',
    },
    {
      title: `${titlePrefix} Transacciones - Total`,
      value: totalTrx.toLocaleString('es-PE'),
      icon: BarChart3,
      color: 'text-primary',
    },
    {
      title: `${titlePrefix} Dispositivos Vendidos (Mes Actual)`,
      value: activeDevices,
      icon: Smartphone,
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
