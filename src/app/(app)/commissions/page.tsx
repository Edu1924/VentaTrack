'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useDashboard } from '@/app/(app)/layout';
import { Calculator, Info } from 'lucide-react';
import type { User, UserRole, PosDevice, Mesa } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { differenceInCalendarMonths, parseISO, format } from 'date-fns';
import { useFirestore } from '@/firebase';
import { collection, query, where, getDocs, CollectionReference, DocumentData } from 'firebase/firestore';

type CommissionPeriod = 'pay_m1' | 'pay_m2' | 'pay_m3';

interface CommissionDetail {
    type: 'Venta RUC 20' | 'Venta RUC 10CN' | 'GPV M0+M1' | 'GPV M2' | 'Reversión GPV';
    device: PosDevice;
    amount: number;
    description: string;
}

interface ExecutiveCommissionDetails {
    executiveName: string;
    total: number;
    details: CommissionDetail[];
}

const chunkArray = <T,>(arr: T[], size: number) =>
    Array.from({ length: Math.ceil(arr.length / size) }, (v, i) =>
        arr.slice(i * size, i * size + size)
);

const getDocsInChunks = async (ids: string[], collectionRef: CollectionReference<DocumentData>) => {
    if (ids.length === 0) return [];
    const idChunks = chunkArray(ids, 30);
    const queryPromises = idChunks.map(chunk => getDocs(query(collectionRef, where('__name__', 'in', chunk))));
    const querySnapshots = await Promise.all(queryPromises);
    return querySnapshots.flatMap(snap => snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as User)));
}


export default function CommissionsPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user } = useDashboard();
    const firestore = useFirestore();

    const [allUsers, setAllUsers] = React.useState<User[]>([]);
    const [posDevices, setPosDevices] = React.useState<PosDevice[]>([]);
    const [allMesas, setAllMesas] = React.useState<Mesa[]>([]);

    const [selectedPeriod, setSelectedPeriod] = React.useState<CommissionPeriod>('pay_m1');
    const [selectedMesa, setSelectedMesa] = React.useState<string>('all');
    const [selectedExecutiveId, setSelectedExecutiveId] = React.useState<string>('');
    
    const [allExecutivesDetails, setAllExecutivesDetails] = React.useState<ExecutiveCommissionDetails[]>([]);
    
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

     React.useEffect(() => {
        if (!user || !firestore) return;

        const fetchData = async () => {
            const usersCollectionRef = collection(firestore, 'users');
            
            let visibleUsers: User[] = [];

            if (user.role === 'Administrator') {
                const allUsersSnapshot = await getDocs(usersCollectionRef);
                visibleUsers = allUsersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
            } else if (user.role === 'Coordinator') {
                 const managedSupervisorIds = user.team || [];
                 if (managedSupervisorIds.length > 0) {
                    const supervisors = await getDocsInChunks(managedSupervisorIds, usersCollectionRef);
                    const memberQuery = query(usersCollectionRef, where('supervisorId', 'in', managedSupervisorIds));
                    const memberSnapshot = await getDocs(memberQuery);
                    visibleUsers = [
                        ...supervisors,
                        ...memberSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User))
                    ];
                 }
            } else {
                setAllUsers([]);
                setPosDevices([]);
                return;
            }

            setAllUsers(visibleUsers);
                
            // Fetch devices for the visible users
            const visibleDeaxCodes = visibleUsers.map(u => u.deaxCode).filter(Boolean) as string[];
            if (visibleDeaxCodes.length > 0) {
                const devicesCollectionRef = collection(firestore, 'posDevices');
                const deaxChunks = chunkArray(visibleDeaxCodes, 30);
                const devicePromises = deaxChunks.map(chunk => getDocs(query(devicesCollectionRef, where('cod_vendedor', 'in', chunk))));
                const deviceSnapshots = await Promise.all(devicePromises);
                const devicesData = deviceSnapshots.flatMap(snap => snap.docs.map(doc => ({ num_serie: doc.id, ...doc.data() } as PosDevice)));
                setPosDevices(devicesData);
            } else {
                setPosDevices([]);
            }
            
            const mesasSnapshot = await getDocs(collection(firestore, 'mesas'));
            setAllMesas(mesasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mesa)));

        };

        fetchData().catch(error => {
             console.error("Error fetching data for commissions:", error);
             toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los datos para el cálculo.'});
        });
    }, [user, firestore, toast]);

    const executives = React.useMemo(() => {
        if (!user || !allUsers) return [];
        let filteredUsers = allUsers.filter(u => u.role === 'Executive');

        if (selectedMesa !== 'all') {
            filteredUsers = filteredUsers.filter(u => u.mesa === selectedMesa);
        }
        
        return filteredUsers;
    }, [user, allUsers, selectedMesa]);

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
    
    const calculateCommissionsForExecutive = (executive: User, calculationTime: Date): ExecutiveCommissionDetails => {
        if (!posDevices) return { executiveName: executive.name, details: [], total: 0 };
        
        const devices = posDevices.filter(d => d.cod_vendedor === executive.deaxCode && d.saleDate);
        let details: CommissionDetail[] = [];
        let total = 0;

        devices.forEach(device => {
            const saleDate = parseISO(device.saleDate!);
            const monthsSinceSale = differenceInCalendarMonths(calculationTime, saleDate);

            const rucType = device.id_merchant.startsWith('20') ? 'RUC20' : 'RUC10CN';
            
            // --- PAY AT END OF M1 (Sale Commission) ---
            if (selectedPeriod === 'pay_m1' && monthsSinceSale === 1) {
                const gpvTotalM0 = device.gpv_m0;

                if (gpvTotalM0 > 1200) {
                     if (rucType === 'RUC20') {
                        const commission = 30;
                        details.push({ type: 'Venta RUC 20', device, amount: commission, description: `Venta nueva a RUC 20 (GPV M0 > 1.2k)` });
                        total += commission;
                    } else { // RUC10CN
                        const commission = 10;
                        details.push({ type: 'Venta RUC 10CN', device, amount: commission, description: `Venta nueva a RUC 10CN (GPV M0 > 1.2k)` });
                        total += commission;
                    }
                }
            }

            // --- PAY AT END OF M2 (GPV M0+M1 Commission) ---
            if (selectedPeriod === 'pay_m2' && monthsSinceSale === 2) {
                const gpvM0 = device.gpv_m0;
                const gpvM1 = device.gpv_m1;
                const gpvM2 = device.gpv_m2;
                const gpvM0M1 = gpvM0 + gpvM1;
                
                const m0m1CommissionTier = GPV_COMMISSIONS_M0_M1.find(tier => gpvM0M1 >= tier.min && gpvM0M1 <= tier.max);
                
                if (m0m1CommissionTier) {
                    let commission = m0m1CommissionTier.commission;
                    let description = `GPV M0+M1 S/${gpvM0M1.toFixed(2)} - Rango [${m0m1CommissionTier.min}-${m0m1CommissionTier.max}]`;
                    
                    details.push({ type: 'GPV M0+M1', device, amount: commission, description });
                    total += commission;
                    
                    if (gpvM2 < 400) {
                        const reversion = commission * 0.8;
                        details.push({ type: 'Reversión GPV', device, amount: -reversion, description: `Reversión 80% por inactividad en M2 (GPV M2 < 400). Base S/${commission.toFixed(2)}` });
                        total -= reversion;
                    }
                }
            }
            
            // --- PAY AT END OF M3 (GPV M2 Commission) ---
            if (selectedPeriod === 'pay_m3' && monthsSinceSale === 3) {
                 const gpvM2 = device.gpv_m2;

                if (gpvM2 >= 400) {
                    const m2CommissionTier = GPV_COMMISSIONS_M2.find(tier => gpvM2 >= tier.min && gpvM2 <= tier.max);
                    if (m2CommissionTier) {
                        const commission = m2CommissionTier.commission;
                        details.push({ type: 'GPV M2', device, amount: commission, description: `GPV M2 S/${gpvM2.toFixed(2)} - Rango [${m2CommissionTier.min}-${m2CommissionTier.max}]` });
                        total += commission;
                    }
                }
            }
        });
        return { executiveName: executive.name, details, total };
    };

    const calculateCommissions = () => {
        if (!selectedExecutiveId || !allUsers) {
            toast({ variant: 'destructive', title: 'Selecciona un ejecutivo o "Todos"' });
            return;
        }

        const now = new Date(); 
        setCalculationDate(now);

        let finalDetails: ExecutiveCommissionDetails[] = [];
        let grandTotal = 0;

        if (selectedExecutiveId !== 'all') {
            const executive = allUsers.find(u => u.id === selectedExecutiveId);
            if (!executive) return;
            const executiveData = calculateCommissionsForExecutive(executive, now);
            finalDetails = [executiveData];
            grandTotal = executiveData.total;
        } else {
            const allDetails = executives.map(exec => {
                const executiveData = calculateCommissionsForExecutive(exec, now);
                grandTotal += executiveData.total;
                return executiveData;
            });
            finalDetails = allDetails;
        }
        
        setAllExecutivesDetails(finalDetails);
        setTotalCommission(grandTotal);
    };
    
    const isAllExecutivesSelected = selectedExecutiveId === 'all';
    const selectedExecutiveName = allUsers && isAllExecutivesSelected ? "Todos los Ejecutivos" : allUsers?.find(u => u.id === selectedExecutiveId)?.name;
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
            <div className="flex-1 space-y-6 p-4 md:p-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Panel de Cálculo de Comisiones</CardTitle>
                        <CardDescription>
                            Selecciona un período de liquidación, un equipo y un ejecutivo para calcular las comisiones correspondientes a ese ciclo de pago.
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
                                        {allMesas?.map(m => <SelectItem key={m.id} value={m.name}>{m.name}</SelectItem>)}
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
                                    <li><b>Pagar Fin de Mes 1:</b> Comisión por Venta (basada en GPV M0 > 1.2k), pagada 1 mes después de la venta.</li>
                                    <li><b>Pagar Fin de Mes 2:</b> Comisión por GPV (M0+M1), pagada 2 meses después de la venta. Se revierte 80% si GPV en M2 &lt; S/400.</li>
                                    <li><b>Pagar Fin de Mes 3:</b> Comisión por GPV (M2), pagada 3 meses después de la venta. No se paga si GPV en M2 &lt; S/400.</li>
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
                                        {isAllExecutivesSelected && ` | Mostrando ${allExecutivesDetails.filter(d => d.total !== 0).length} de ${allExecutivesDetails.length} ejecutivos con comisiones.`}
                                    </CardDescription>
                                </div>
                                <div className="mt-4 flex-col items-end text-right sm:mt-0">
                                     <p className="text-sm text-muted-foreground">Total a Pagar en este Período</p>
                                     <p className="font-headline text-3xl font-bold">S/ {totalCommission.toFixed(2)}</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="multiple" className="w-full">
                                {allExecutivesDetails.filter(exec => exec.details.length > 0).length > 0 ? (
                                    allExecutivesDetails.filter(exec => exec.details.length > 0).map((exec, index) => (
                                        <AccordionItem value={`item-${index}`} key={index}>
                                            <AccordionTrigger>
                                                <div className="flex w-full justify-between items-center pr-4">
                                                    <span className="font-semibold">{exec.executiveName}</span>
                                                    <span className="font-mono text-primary font-bold">S/ {exec.total.toFixed(2)}</span>
                                                </div>
                                            </AccordionTrigger>
                                            <AccordionContent>
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>Tipo de Comisión</TableHead>
                                                            <TableHead>Dispositivo (Serie)</TableHead>
                                                            <TableHead>Fecha Venta</TableHead>
                                                            <TableHead>Detalle</TableHead>
                                                            <TableHead className="text-right">Monto</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {exec.details.map((detail, detailIndex) => (
                                                            <TableRow key={detailIndex} className={detail.type === 'Reversión GPV' ? 'bg-destructive/10' : ''}>
                                                                <TableCell>
                                                                    <span className={`font-medium ${detail.type === 'Reversión GPV' ? 'text-destructive' : ''}`}>{detail.type}</span>
                                                                </TableCell>
                                                                <TableCell className="text-muted-foreground">{detail.device.num_serie}</TableCell>
                                                                <TableCell className="text-sm text-muted-foreground">
                                                                    {detail.device.saleDate ? format(parseISO(detail.device.saleDate), 'dd/MM/yyyy') : 'N/A'}
                                                                </TableCell>
                                                                <TableCell className="text-xs">{detail.description}</TableCell>
                                                                <TableCell className={`text-right font-mono ${detail.amount < 0 ? 'text-destructive' : ''}`}>S/ {detail.amount.toFixed(2)}</TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))
                                ) : (
                                    <div className="text-center text-muted-foreground py-4">
                                        No se encontraron comisiones para pagar en este período con los filtros seleccionados.
                                    </div>
                                )}
                            </Accordion>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
