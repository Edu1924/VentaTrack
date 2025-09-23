
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { posDevices, allUsers, allMesas } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import { Calculator, Info, DollarSign, Users } from 'lucide-react';
import type { User, UserRole, PosDevice } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type CommissionPeriod = 'pay_m1' | 'pay_m2' | 'pay_m3';

interface CommissionDetail {
    type: 'Venta RUC 20' | 'Venta RUC 10CN' | 'GPV M0+M1' | 'GPV M2' | 'Reversión GPV';
    device: PosDevice;
    amount: number;
    description: string;
    executiveName?: string;
}

interface CommissionSummary {
    totalCommission: number;
    totalVentaRuc20: number;
    totalVentaRuc10: number;
    totalGpvM0M1: number;
    totalGpvM2: number;
    totalReversion: number;
    executiveCount: number;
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
    const [selectedPeriod, setSelectedPeriod] = React.useState<CommissionPeriod>('pay_m2');
    const [selectedMesa, setSelectedMesa] = React.useState<string>('all');
    const [selectedExecutiveId, setSelectedExecutiveId] = React.useState<string>('');
    const [commissionDetails, setCommissionDetails] = React.useState<CommissionDetail[]>([]);
    const [totalCommission, setTotalCommission] = React.useState(0);
    const [commissionSummary, setCommissionSummary] = React.useState<CommissionSummary | null>(null);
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
        let filteredUsers = allUsers.filter(u => u.role === 'Executive');

        if (selectedMesa !== 'all') {
            filteredUsers = filteredUsers.filter(u => u.mesa === selectedMesa);
        }

        if (user.role === 'Coordinator') {
            const managedSupervisorIds = user.team || [];
            return filteredUsers.filter(u => u.supervisorId && managedSupervisorIds.includes(u.supervisorId));
        }
        
        return filteredUsers;
    }, [user, selectedMesa]);

    const calculateCommissionsForExecutive = (executive: User) => {
        const devices = posDevices.filter(d => d.assignedTo === executive.name);
        let details: CommissionDetail[] = [];
        let total = 0;

        devices.forEach(device => {
            const rucType = device.id_merchant.startsWith('20') ? 'RUC20' : 'RUC10CN';
            const gpvM0 = device.gpv_m0 || 0;
            const gpvM1 = device.gpv_m1 || 0;
            const gpvM2 = device.gpv_m2 || 0;

            if (selectedPeriod === 'pay_m1' && gpvM0 > 1200) {
                 if (rucType === 'RUC20') {
                    const commission = 30;
                    details.push({ type: 'Venta RUC 20', device, amount: commission, description: `Venta nueva a RUC 20 (GPV M0 > 1.2k)` });
                    total += commission;
                } else {
                    const commission = 10;
                    details.push({ type: 'Venta RUC 10CN', device, amount: commission, description: `Venta nueva a RUC 10CN (GPV M0 > 1.2k)` });
                    total += commission;
                }
            }

            if (selectedPeriod === 'pay_m2') {
                const gpvM0M1 = gpvM0 + gpvM1;
                const m0m1CommissionTier = GPV_COMMISSIONS_M0_M1.find(tier => gpvM0M1 >= tier.min && gpvM0M1 <= tier.max);
                
                if (m0m1CommissionTier) {
                    let commission = m0m1CommissionTier.commission;
                    let description = `GPV M0+M1 S/${gpvM0M1.toFixed(2)} - Rango [${m0m1CommissionTier.min}-${m0m1CommissionTier.max}]`;
                    
                    if (gpvM2 < 400) {
                        const reversion = commission * 0.8;
                        details.push({ type: 'Reversión GPV', device, amount: -reversion, description: `Reversión 80% por inactividad en M2 (GPV M2 < 400). Base S/${commission.toFixed(2)}` });
                        total -= reversion;
                        commission = commission * 0.2;
                    }

                    details.push({ type: 'GPV M0+M1', device, amount: commission, description });
                    total += commission;
                }
            }
            
            if (selectedPeriod === 'pay_m3' && gpvM2 >= 400) {
                 const m2CommissionTier = GPV_COMMISSIONS_M2.find(tier => gpvM2 >= tier.min && gpvM2 <= tier.max);
                 if (m2CommissionTier) {
                     const commission = m2CommissionTier.commission;
                     details.push({ type: 'GPV M2', device, amount: commission, description: `GPV M2 S/${gpvM2.toFixed(2)} - Rango [${m2CommissionTier.min}-${m2CommissionTier.max}]` });
                     total += commission;
                 }
            }
        });
        return { details, total };
    };

    const calculateCommissions = () => {
        if (!selectedExecutiveId) {
            toast({ variant: 'destructive', title: 'Selecciona un ejecutivo o "Todos"' });
            return;
        }

        setCalculationDate(new Date());

        if (selectedExecutiveId !== 'all') {
            const executive = allUsers.find(u => u.id === selectedExecutiveId);
            if (!executive) return;
            const { details, total } = calculateCommissionsForExecutive(executive);
            setCommissionDetails(details);
            setTotalCommission(total);
            setCommissionSummary(null);
        } else {
            let allDetails: CommissionDetail[] = [];
            const summary: CommissionSummary = {
                totalCommission: 0,
                totalVentaRuc20: 0,
                totalVentaRuc10: 0,
                totalGpvM0M1: 0,
                totalGpvM2: 0,
                totalReversion: 0,
                executiveCount: executives.length,
            };

            executives.forEach(exec => {
                const { details } = calculateCommissionsForExecutive(exec);
                details.forEach(d => {
                    summary.totalCommission += d.amount;
                    if(d.type === 'Venta RUC 20') summary.totalVentaRuc20 += d.amount;
                    if(d.type === 'Venta RUC 10CN') summary.totalVentaRuc10 += d.amount;
                    if(d.type === 'GPV M0+M1') summary.totalGpvM0M1 += d.amount;
                    if(d.type === 'GPV M2') summary.totalGpvM2 += d.amount;
                    if(d.type === 'Reversión GPV') summary.totalReversion += d.amount;
                });
            });
            
            setCommissionDetails([]);
            setTotalCommission(summary.totalCommission);
            setCommissionSummary(summary);
        }
    };
    
    const isAllExecutivesSelected = selectedExecutiveId === 'all';
    const selectedExecutiveName = isAllExecutivesSelected ? "Todos los Ejecutivos" : allUsers.find(u => u.id === selectedExecutiveId)?.name;
    const periodDescriptions: Record<CommissionPeriod, string> = {
        'pay_m1': 'Liquidación a fin de Mes 1 (Comisión por Venta)',
        'pay_m2': 'Liquidación a fin de Mes 2 (Comisión GPV M0+M1)',
        'pay_m3': 'Liquidación a fin de Mes 3 (Comisión GPV M2)',
    };

    if (!user || !['Coordinator', 'Administrator'].includes(user.role)) {
        return null;
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Cálculo de Comisiones" />
            <main className="flex-1 space-y-6 p-4 md:p-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Panel de Cálculo de Comisiones</CardTitle>
                        <CardDescription>
                            Selecciona un período, equipo y ejecutivo(s) para calcular las comisiones.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
                            <div className="space-y-2 lg:col-span-1">
                                <label htmlFor="period-select" className="text-sm font-medium">Período de Liquidación</label>
                                <Select value={selectedPeriod} onValueChange={(v) => setSelectedPeriod(v as CommissionPeriod)}>
                                    <SelectTrigger id="period-select">
                                        <SelectValue placeholder="Selecciona un período..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pay_m1">Pagar Fin de Mes 1 (Venta)</SelectItem>
                                        <SelectItem value="pay_m2">Pagar Fin de Mes 2 (GPV M0+M1)</SelectItem>
                                        <SelectItem value="pay_m3">Pagar Fin de Mes 3 (GPV M2)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="space-y-2 lg:col-span-1">
                                <label htmlFor="mesa-select" className="text-sm font-medium">Mesa de Trabajo</label>
                                <Select value={selectedMesa} onValueChange={setSelectedMesa}>
                                    <SelectTrigger id="mesa-select">
                                        <SelectValue placeholder="Filtrar por mesa..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todas las mesas</SelectItem>
                                        {allMesas.map(m => <SelectItem key={m.id} value={m.name}>{m.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2 lg:col-span-1">
                                <label htmlFor="executive-select" className="text-sm font-medium">Ejecutivo</label>
                                <Select value={selectedExecutiveId} onValueChange={setSelectedExecutiveId}>
                                    <SelectTrigger id="executive-select">
                                        <SelectValue placeholder="Selecciona un ejecutivo..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todos los Ejecutivos</SelectItem>
                                        {executives.map(e => (
                                            <SelectItem key={e.id} value={e.id!}>{e.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button onClick={calculateCommissions} disabled={!selectedExecutiveId} className="w-full lg:w-auto">
                                <Calculator />
                                Calcular
                            </Button>
                        </div>
                         <Alert>
                            <Info className="h-4 w-4" />
                            <AlertTitle>Ciclos de Pago de Comisiones</AlertTitle>
                            <AlertDescription>
                                <ul className="list-disc pl-5 text-xs">
                                    <li><b>Fin de Mes 1:</b> Se paga la **Comisión por Venta** (basada en GPV de M0).</li>
                                    <li><b>Fin de Mes 2:</b> Se paga la **Comisión por GPV (M0+M1)**. Se revierte el 80% si GPV en M2 &lt; S/400.</li>
                                    <li><b>Fin de Mes 3:</b> Se paga la **Comisión por GPV (M2)**. No se paga si GPV en M2 &lt; S/400.</li>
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
                                    <CardDescription className='font-medium'>{periodDescriptions[selectedPeriod]}</CardDescription>
                                    <CardDescription>
                                        Cálculo realizado el {calculationDate.toLocaleDateString('es-PE')} a las {calculationDate.toLocaleTimeString('es-PE')}.
                                        {isAllExecutivesSelected && ` | ${commissionSummary?.executiveCount} ejecutivos`}
                                    </CardDescription>
                                </div>
                                <div className="mt-4 flex-col items-end text-right sm:mt-0">
                                     <p className="text-sm text-muted-foreground">Total a Pagar en este Período</p>
                                     <p className="font-headline text-3xl font-bold">S/ {totalCommission.toFixed(2)}</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {isAllExecutivesSelected && commissionSummary ? (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Ventas RUC 20</CardTitle>
                                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent><div className="text-2xl font-bold">S/ {commissionSummary.totalVentaRuc20.toFixed(2)}</div></CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Ventas RUC 10</CardTitle>
                                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent><div className="text-2xl font-bold">S/ {commissionSummary.totalVentaRuc10.toFixed(2)}</div></CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total GPV M0+M1</CardTitle>
                                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent><div className="text-2xl font-bold">S/ {commissionSummary.totalGpvM0M1.toFixed(2)}</div></CardContent>
                                    </Card>
                                     <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total GPV M2</CardTitle>
                                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent><div className="text-2xl font-bold">S/ {commissionSummary.totalGpvM2.toFixed(2)}</div></CardContent>
                                    </Card>
                                     <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium text-destructive">Total Reversiones</CardTitle>
                                            <DollarSign className="h-4 w-4 text-destructive" />
                                        </CardHeader>
                                        <CardContent><div className="text-2xl font-bold text-destructive">S/ {commissionSummary.totalReversion.toFixed(2)}</div></CardContent>
                                    </Card>
                                </div>
                            ) : (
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
                                                        No se generaron comisiones para este período y ejecutivo.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </main>
        </div>
    );
}

    