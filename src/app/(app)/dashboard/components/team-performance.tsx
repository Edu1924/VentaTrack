
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { PosDevice, User } from '@/lib/types';
import { useMemo } from 'react';
import { Trophy } from 'lucide-react';

interface TeamPerformanceProps {
  devices: PosDevice[];
  teamMembers: User[];
}

export function TeamPerformance({ devices, teamMembers }: TeamPerformanceProps) {
  const executivePerformance = useMemo(() => {
    const executives = teamMembers.filter(m => m.role === 'Executive');
    
    const performanceData = executives.map(exec => {
      const execDevices = devices.filter(d => d.cod_vendedor === exec.deaxCode);
      const totalGpv = execDevices.reduce((acc, d) => acc + d.gpv_m0, 0);
      const salesCount = execDevices.length;
      return {
        ...exec,
        totalGpv,
        salesCount,
      };
    });

    return performanceData.sort((a, b) => b.totalGpv - a.totalGpv);
  }, [devices, teamMembers]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <Trophy className='text-amber-500' />
            Ranking del Equipo (GPV Mes Actual)
        </CardTitle>
        <CardDescription>Rendimiento de los ejecutivos de tu equipo.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ejecutivo</TableHead>
              <TableHead>Ventas</TableHead>
              <TableHead className="text-right">GPV (M0)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {executivePerformance.map((exec, index) => (
              <TableRow key={exec.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="hidden sm:flex">{index + 1}</Badge>
                    <Avatar>
                      <AvatarImage src={exec.avatarUrl} alt={exec.name} />
                      <AvatarFallback>{exec.name.substring(0, 2)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{exec.name}</p>
                      <p className="text-xs text-muted-foreground hidden md:block">{exec.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">{exec.salesCount}</TableCell>
                <TableCell className="text-right font-mono font-semibold">S/ {exec.totalGpv.toLocaleString('es-PE')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
