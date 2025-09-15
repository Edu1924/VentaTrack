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
import { subMonths, format } from 'date-fns';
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
    const gpv_m0 = devices.reduce((sum, d) => sum + d.gpv_m0, 0);
    const gpv_m1 = devices.reduce((sum, d) => sum + d.gpv_m1, 0);
    const gpv_m2 = devices.reduce((sum, d) => sum + d.gpv_m2, 0);
    const gpv_m3 = devices.reduce((sum, d) => sum + d.gpv_m3, 0);

    return [
      { month: format(subMonths(now, 3), 'MMM', { locale: es }), gpv: gpv_m3 },
      { month: format(subMonths(now, 2), 'MMM', { locale: es }), gpv: gpv_m2 },
      { month: format(subMonths(now, 1), 'MMM', { locale: es }), gpv: gpv_m1 },
      { month: format(now, 'MMM', { locale: es }), gpv: gpv_m0 },
    ].map(d => ({ ...d, month: d.month.charAt(0).toUpperCase() + d.month.slice(1) }));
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
