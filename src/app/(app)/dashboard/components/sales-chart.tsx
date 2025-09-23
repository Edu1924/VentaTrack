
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
import { subMonths, format, startOfMonth, differenceInCalendarMonths, parseISO } from 'date-fns';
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
    const monthLabels = Array.from({ length: 4 }).map((_, i) => {
      const date = subMonths(now, 3 - i);
      return {
        date: startOfMonth(date),
        label: format(date, 'MMM', { locale: es }).replace('.', ''),
      };
    }).map(d => ({ ...d, label: d.label.charAt(0).toUpperCase() + d.label.slice(1) }));

    const monthlyTotals = monthLabels.map(m => ({ month: m.label, gpv: 0 }));

    devices.forEach(device => {
      if (device.saleDate) {
        const saleDate = parseISO(device.saleDate);
        const gpvFields = [device.gpv_m0, device.gpv_m1, device.gpv_m2, device.gpv_m3];
        
        gpvFields.forEach((gpv, index) => {
           const monthDiff = differenceInCalendarMonths(now, saleDate);
           const relativeMonthIndex = monthDiff - index;

            if (relativeMonthIndex >= 0 && relativeMonthIndex < 4) {
                 const targetMonthIndex = 3 - relativeMonthIndex;
                 if (monthlyTotals[targetMonthIndex]) {
                    monthlyTotals[targetMonthIndex].gpv += gpv;
                 }
            }
        });
      }
    });

    return monthlyTotals;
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
