
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig
} from '@/components/ui/chart';
import type { PosDevice } from '@/lib/types';
import { useMemo } from 'react';
import { subMonths, format, startOfMonth, getMonth, getYear } from 'date-fns';
import { es } from 'date-fns/locale';

interface SalesChartProps {
  devices: PosDevice[];
}

const chartConfig = {
  gpv: {
    label: 'GPV',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export function SalesChart({ devices }: SalesChartProps) {
  const chartData = useMemo(() => {
    const now = new Date();
    // Create labels for the last 4 months, including the current one.
    const monthLabels = Array.from({ length: 4 }).map((_, i) => {
      const date = subMonths(now, 3 - i);
      const month = getMonth(date);
      const year = getYear(date);
      return {
        key: `${year}-${month}`,
        label: format(date, 'MMM', { locale: es }).replace('.', '').replace(/^\w/, c => c.toUpperCase()),
      };
    });

    const monthlyTotals: { [key: string]: number } = {};
    monthLabels.forEach(m => monthlyTotals[m.key] = 0);
    
    devices.forEach(device => {
        const gpvData = [
            { gpv: device.gpv_m0, date: device.saleDate ? new Date(device.saleDate) : null },
            { gpv: device.gpv_m1, date: device.saleDate ? new Date(new Date(device.saleDate).setMonth(new Date(device.saleDate).getMonth() + 1)) : null },
            { gpv: device.gpv_m2, date: device.saleDate ? new Date(new Date(device.saleDate).setMonth(new Date(device.saleDate).getMonth() + 2)) : null },
            { gpv: device.gpv_m3, date: device.saleDate ? new Date(new Date(device.saleDate).setMonth(new Date(device.saleDate).getMonth() + 3)) : null },
        ];
        
        gpvData.forEach(dataPoint => {
            if(dataPoint.date && dataPoint.gpv > 0) {
                const month = getMonth(dataPoint.date);
                const year = getYear(dataPoint.date);
                const key = `${year}-${month}`;
                if (key in monthlyTotals) {
                    monthlyTotals[key] += dataPoint.gpv;
                }
            }
        });
    });

    return monthLabels.map(m => ({ month: m.label, gpv: monthlyTotals[m.key] || 0 }));
  }, [devices]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Resumen de Ventas (GPV)</CardTitle>
        <CardDescription>Volumen de ventas de los últimos 4 meses.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-64 w-full">
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <YAxis
              tickFormatter={(value) => `S/ ${Number(value) / 1000}k`}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent 
                formatter={(value) => `S/ ${Number(value).toLocaleString('es-PE')}`}
              />}
            />
            <Bar dataKey="gpv" fill="var(--color-gpv)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
