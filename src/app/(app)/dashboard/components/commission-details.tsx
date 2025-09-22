
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useDashboard } from '@/app/(app)/layout';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Trophy } from 'lucide-react';

interface CommissionDetailsProps {
  totalGpvForBonus: number;
}

export function CommissionDetails({ totalGpvForBonus }: CommissionDetailsProps) {
  const { user } = useDashboard();
  const supervisorBonusThreshold = 650000;
  const supervisorBonusAmount = 700;
  const progress = Math.min((totalGpvForBonus / supervisorBonusThreshold) * 100, 100);
  const hasBonus = totalGpvForBonus >= supervisorBonusThreshold;

  const isSupervisor = user?.role === 'Supervisor';
  const isExecutive = user?.role === 'Executive';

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
              <h3 className="font-semibold">Tu Rendimiento se Mide por Niveles</h3>
              <p className="text-xs text-muted-foreground">¡Sigue transaccionando y supera los objetivos de GPV para alcanzar nuevos niveles y maximizar tus ganancias!</p>
               <Badge>Nivel: Plata</Badge>
          </div>
        )}
        {!isExecutive && !isSupervisor && (
           <div className="space-y-2">
              <h3 className="font-semibold">Comisión (Mes Actual)</h3>
              <p className="text-3xl font-bold font-headline text-primary">S/ 2,450.75</p>
              <p className="text-xs text-muted-foreground">Este monto es un consolidado. Usa la página de comisiones para el detalle.</p>
          </div>
        )}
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
      </CardContent>
    </Card>
  );
}

    
