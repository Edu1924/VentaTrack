'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { posDevices, allUsers } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import { Calculator, UserSearch, FileDown, AlertTriangle, Info } from 'lucide-react';
import type { User, UserRole, PosDevice } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface CommissionDetail {
    type: 'Venta RUC 20' | 'Venta RUC 10CN' | 'GPV M0+M1' | 'GPV M2' | 'Reversión GPV';
    device: PosDevice;
    amount: number;
    description: string;
}

const GPV_COMMISSIONS_M0_M1 = [
    { min: 2000, max: 5000, commission: 40 },
    { min: 5001, max: 10000, commission: 50 },
    { min: 10001, max: 20000, commission: 70 },
    { min: 20001, max: 30000, commission: 90 },
    { min: 30001, max: 60000, commission: 100 },
    { min: 60001, max: Infinity, commission: 120 },
];

const GPV_COMMISSIONS_M2 = [
    { min: 2000, max: 5000, commission: 50 },
    { min: 5001, max: 10000, commission: 60 },
    { min: 10001, max: 20000, commission: 80 },
    { min: 20001, max: 30000, commission: 100 },
    { min: 30001, max: 60000, commission: 120 },
    { min: 60001, max: Infinity, commission: 150 },
];

export default function CommissionsPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user } = useDashboard();
    const [selectedExecutiveId, setSelectedExecutiveId] = React.useState<string>('');
    const [commissionDetails, setCommissionDetails] = React.useState<CommissionDetail[]>([]);
    const [totalCommission, setTotalCommission] = React.useState(0);
    const [calculationDate, setCalculationDate] = React.useState<Date | null>(null);

    React.useEffect(() => {
        if (!user) return;
        const allowedRoles: UserRole[] = ['Coordinator', 'Administrator'];
        if (!allowedRoles.includes(user.role)) {
            toast({ variant: 'destructive', title: 'Acceso Denegado' });
            router.push('/dashboard');
        }
    }, [user, router, toast]);

    const executives = React.useMemo(() => {
        if (!user) return [];
        if (user.role === 'Administrator') {
            return allUsers.filter(u => u.role === 'Executive');
        }
        if (user.role === 'Coordinator') {
            const managedSupervisorIds = user.team || [];
            return allUsers.filter(u => u.role === 'Executive' && u.supervisorId && managedSupervisorIds.includes(u.supervisorId));
        }
        return [];
    }, [user]);

    const calculateCommissions = () => {
        if (!selectedExecutiveId) {
            toast({ variant: 'destructive', title: 'Selecciona un ejecutivo' });
            return;
        }

        const executive = allUsers.find(u => u.id === selectedExecutiveId);
        if (!executive) return;

        const devices = posDevices.filter(d => d.assignedTo === executive.name);
        let details: CommissionDetail[] = [];
        let total = 0;

        devices.forEach(device => {
            // Assume rucType is part of device data for this calculation
            const rucType = device.id_merchant.startsWith('20') ? 'RUC20' : 'RUC10CN';

            // 1. Venta Commission (M0+15 days -> paid end of M1)
            // This simulation assumes M0 is the current month for calculation simplicity
            if (device.gpv_m0 > 1200) {
                 if (rucType === 'RUC20') {
                    const commission = 30;
                    details.push({
                        type: 'Venta RUC 20',
                        device,
                        amount: commission,
                        description: `Venta nueva a RUC 20 (GPV M0 > 1.2k)`,
                    });
                    total += commission;
                } else { // RUC 10CN
                    const commission = 10;
                    details.push({
                        type: 'Venta RUC 10CN',
                        device,
                        amount: commission,
                        description: `Venta nueva a RUC 10CN (GPV M0 > 1.2k)`,
                    });
                    total += commission;
                }
            }

            // 2. GPV Commission (M0+M1 -> paid end of M2)
            const gpvM0M1 = device.gpv_m0 + device.gpv_m1;
            const m0m1CommissionTier = GPV_COMMISSIONS_M0_M1.find(tier => gpvM0M1 >= tier.min && gpvM0M1 <= tier.max);
            
            if (m0m1CommissionTier) {
                let commission = m0m1CommissionTier.commission;
                let description = `GPV M0+M1 S/${gpvM0M1.toFixed(2)} - Rango [${m0m1CommissionTier.min}-${m0m1CommissionTier.max}]`;
                
                // Check M2 condition
                if (device.gpv_m2 < 400) {
                    const reversion = commission * 0.8;
                    details.push({
                        type: 'Reversión GPV',
                        device,
                        amount: -reversion,
                        description: `Reversión 80% por inactividad en M2 (GPV M2 < 400). Base S/${commission.toFixed(2)}`,
                    });
                    total -= reversion;
                    commission = 0; // No M2 payment either
                }
                 details.push({
                    type: 'GPV M0+M1',
                    device,
                    amount: commission,
                    description,
                });
                total += commission;
            }
            
            // 3. GPV Commission (M2 -> paid end of M3)
            // Only pay if POS was active in M2
            if (device.gpv_m2 >= 400) {
                 const m2CommissionTier = GPV_COMMISSIONS_M2.find(tier => device.gpv_m2 >= tier.min && device.gpv_m2 <= tier.max);
                 if (m2CommissionTier) {
                     const commission = m2CommissionTier.commission;
                     details.push({
                         type: 'GPV M2',
                         device,
                         amount: commission,
                         description: `GPV M2 S/${device.gpv_m2.toFixed(2)} - Rango [${m2CommissionTier.min}-${m2CommissionTier.max}]`,
                     });
                     total += commission;
                 }
            }
        });

        setCommissionDetails(details);
        setTotalCommission(total);
        setCalculationDate(new Date());
    };

    const selectedExecutiveName = allUsers.find(u => u.id === selectedExecutiveId)?.name;

    if (!user || !['Coordinator', 'Administrator'].includes(user.role)) {
        return null; // or a loading skeleton while redirecting
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Cálculo de Comisiones" />
            <main className="flex-1 space-y-6 p-4 md:p-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Panel de Cálculo de Comisiones</CardTitle>
                        <CardDescription>
                            Selecciona un ejecutivo para calcular las comisiones a pagar según las reglas de negocio.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                            <div className="flex-1 space-y-2">
                                <label htmlFor="executive-select" className="text-sm font-medium">Ejecutivo</label>
                                <Select value={selectedExecutiveId} onValueChange={setSelectedExecutiveId}>
                                    <SelectTrigger id="executive-select">
                                        <SelectValue placeholder="Selecciona un ejecutivo..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {executives.map(e => (
                                            <SelectItem key={e.id} value={e.id!}>{e.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button onClick={calculateCommissions} disabled={!selectedExecutiveId}>
                                <Calculator />
                                Calcular
                            </Button>
                        </div>
                         <Alert>
                            <Info className="h-4 w-4" />
                            <AlertTitle>¿Cómo funciona el cálculo?</AlertTitle>
                            <AlertDescription>
                                <ul className="list-disc pl-5 text-xs">
                                    <li><b>Comisión por Venta:</b> Se paga a fin de M1 si el GPV en M0 > S/1,200.</li>
                                    <li><b>Comisión GPV (M0+M1):</b> Se paga a fin de M2. Se revierte el 80% si el GPV en M2 < S/400.</li>
                                    <li><b>Comisión GPV (M2):</b> Se paga a fin de M3. No se paga si el GPV en M2 < S/400.</li>
                                </ul>
                            </AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>

                {calculationDate && (
                    <Card>
                        <CardHeader>
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                    <CardTitle className="font-headline">
                                        Resultado para: <span className="text-primary">{selectedExecutiveName}</span>
                                    </CardTitle>
                                    <CardDescription>
                                        Cálculo realizado el {calculationDate.toLocaleDateString('es-PE')} a las {calculationDate.toLocaleTimeString('es-PE')}.
                                    </CardDescription>
                                </div>
                                <div className="mt-4 flex-col items-end text-right sm:mt-0">
                                     <p className="text-sm text-muted-foreground">Total a Pagar</p>
                                     <p className="font-headline text-3xl font-bold">S/ {totalCommission.toFixed(2)}</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="max-h-[50vh] overflow-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Tipo de Comisión</TableHead>
                                            <TableHead>Dispositivo (Serie)</TableHead>
                                            <TableHead>Detalle</TableHead>
                                            <TableHead className="text-right">Monto</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {commissionDetails.length > 0 ? commissionDetails.map((detail, index) => (
                                            <TableRow key={index} className={detail.type === 'Reversión GPV' ? 'bg-destructive/10' : ''}>
                                                <TableCell>
                                                    <span className={`font-medium ${detail.type === 'Reversión GPV' ? 'text-destructive' : ''}`}>
                                                        {detail.type}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">{detail.device.num_serie}</TableCell>
                                                <TableCell className="text-xs">{detail.description}</TableCell>
                                                <TableCell className={`text-right font-mono ${detail.amount < 0 ? 'text-destructive' : ''}`}>
                                                    S/ {detail.amount.toFixed(2)}
                                                </TableCell>
                                            </TableRow>
                                        )) : (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center text-muted-foreground">
                                                    No se generaron comisiones para este ejecutivo con los datos actuales.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </main>
        </div>
    );
}
