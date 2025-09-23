
'use client';

import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Star, Award, Gift } from 'lucide-react';
import Image from 'next/image';

export default function IncentivesPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Incentivos y Premios" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card className="bg-gradient-to-r from-primary/10 via-card to-card">
          <CardHeader>
            <CardTitle className="font-headline text-3xl text-center text-primary flex items-center justify-center gap-2">
              <Trophy className="h-8 w-8" />
              ¡Campaña de Setiembre!
            </CardTitle>
            <CardDescription className="text-center text-lg">
              ¡Supera tus metas y gana increíbles premios!
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <Star className="text-accent"/>
                  Condiciones del Incentivo
                </CardTitle>
                <CardDescription>Válido del 01 al 30 de Setiembre</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
                  <li><span className="font-semibold text-foreground">Meta de Ventas:</span> Llegar a un mínimo de 15 ventas.</li>
                  <li><span className="font-semibold text-foreground">Actividad del 100%:</span> Mantén todos tus POS asignados con actividad.</li>
                  <li><span className="font-semibold text-foreground">Transacciones Mínimas:</span> Lograr que 15 de tus POS tengan un GPV mínimo de S/ 400.</li>
                  <li><span className="font-semibold text-foreground">¡Premio Sorpresa!:</span> Si 2 o más ejecutivos cumplen las condiciones, habrá un premio adicional para el segundo puesto.</li>
                </ul>
              </CardContent>
            </Card>

            <div className="text-center">
                <h2 className="font-headline text-2xl text-primary">Premios para los Ganadores</h2>
                <p className="text-muted-foreground">¡Los mejores vendedores se llevarán a casa estos fantásticos premios!</p>
            </div>
            
            <div className="grid gap-6 md:grid-cols-3">
              <Card className="flex flex-col items-center text-center border-accent border-2 shadow-lg shadow-accent/20">
                <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                        <Trophy className="h-6 w-6" />
                    </div>
                  <CardTitle className="font-headline">1er Puesto</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col items-center justify-between space-y-4">
                  <div className="relative aspect-square w-48">
                    <Image src="https://picsum.photos/seed/tv/300/300" alt="Smart TV" width={300} height={300} objectFit="cover" className="rounded-md" data-ai-hint="smart tv" />
                  </div>
                  <p className="font-bold text-lg">Smart TV de 32"</p>
                </CardContent>
              </Card>
              <Card className="flex flex-col items-center text-center">
                 <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                        <Award className="h-6 w-6" />
                    </div>
                  <CardTitle className="font-headline">2do Puesto</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col items-center justify-between space-y-4">
                  <div className="relative aspect-square w-48">
                    <Image src="https://picsum.photos/seed/phone/300/300" alt="Celular" width={300} height={300} objectFit="cover" className="rounded-md" data-ai-hint="smartphone" />
                  </div>
                   <p className="font-bold text-lg">Celular de 128GB</p>
                </CardContent>
              </Card>
              <Card className="flex flex-col items-center text-center">
                 <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                        <Gift className="h-6 w-6" />
                    </div>
                  <CardTitle className="font-headline">3er Puesto</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col items-center justify-between space-y-4">
                  <div className="relative aspect-square w-48">
                    <Image src="https://picsum.photos/seed/airfryer/300/300" alt="Freidora eléctrica" width={300} height={300} objectFit="cover" className="rounded-md" data-ai-hint="air fryer" />
                  </div>
                   <p className="font-bold text-lg">Freidora Eléctrica</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
