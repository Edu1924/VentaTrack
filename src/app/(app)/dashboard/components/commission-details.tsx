
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useDashboard } from '@/app/(app)/layout';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Trophy } from 'lucide-react';
import type { PosDevice } from '@/lib/types';
import { useMemo } from 'react';

interface CommissionDetailsProps {
  devices: PosDevice[];
}

export function CommissionDetails({ devices }: CommissionDetailsProps) {
  const { user } = useDashboard();
  
  const { totalGpvForBonus } = useMemo(() => {
    if (!devices || devices.length === 0) {
      return { totalGpvForBonus: 0 };
    }
    let totalGpvForBonus = 0;
    devices.forEach(d => {
      const gpvFields = [d.gpv_m0, d.gpv_m1, d.gpv_m2, d.gpv_m3];
      totalGpvForBonus += gpvFields.reduce((a, b) => a + b, 0);
    });
    return { totalGpvForBonus };
  }, [devices]);

  const supervisorBonusThreshold = 650000;
  const supervisorBonusAmount = 700;
  const progress = Math.min((totalGpvForBonus / supervisorBonusThreshold) * 100, 100);
  const hasBonus = totalGpvForBonus >= supervisorBonusThreshold;

  const isExecutive = user?.role === 'Executive';
  const isSupervisor = user?.role === 'Supervisor';
  const isCoordinator = user?.role === 'Coordinator';
  const isAdmin = user?.role === 'Administrator';

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="font-headline">Comisiones y Bonos</CardTitle>
        <CardDescription>Tus ganancias actuales y progreso de bonos.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 justify-between space-y-4">
        {isExecutive && (
          <div className="space-y-3 rounded-lg border border-dashed p-4 text-center">
              <TrendingUp className="mx-auto h-8 w-8 text-primary" />
              <h3 className="font-semibold">Tu Nivel de Vendedor</h3>
              <p className="text-xs text-muted-foreground">¡Supera los objetivos de GPV para alcanzar nuevos niveles y maximizar tus ganancias!</p>
               <Badge>Nivel: Plata</Badge>
          </div>
        )}
        
        {(isAdmin || isCoordinator) && (
           <div className="space-y-2">
              <h3 className="font-semibold">Comisión Global (Mes Actual)</h3>
              <p className="font-headline text-3xl font-bold text-primary">S/ 2,450.75</p>
              <p className="text-xs text-muted-foreground">Este monto es un consolidado. Usa la página de comisiones para el detalle.</p>
          </div>
        )}
        
        {isSupervisor && (
            <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
                <Trophy className="text-amber-500" />
                Progreso Bono Supervisor
            </h3>
            <Progress value={progress} className="w-full" />
            <div className="flex justify-between text-sm">
                <p>S/ {totalGpvForBonus.toLocaleString('es-PE')}</p>
                <p className="text-muted-foreground">S/ {supervisorBonusThreshold.toLocaleString('es-PE')}</p>
            </div>
            {hasBonus ? (
                <p className="text-sm font-semibold text-green-600 bg-green-50 rounded-md p-2 text-center">
                ¡Felicitaciones! ¡Has ganado el bono de S/ {supervisorBonusAmount}!
            </p>
            ) : (
                <p className="text-sm text-muted-foreground text-center">
                Faltan S/ {(supervisorBonusThreshold - totalGpvForBonus).toLocaleString('es-PE')} para el bono de S/ {supervisorBonusAmount}.
                </p>
            )}
            </div>
        )}
      </CardContent>
    </Card>
  );
}
