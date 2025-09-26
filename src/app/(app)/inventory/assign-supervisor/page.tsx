
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useDashboard } from '@/app/(app)/layout';
import { UserCheck, Loader2 } from 'lucide-react';
import type { UserRole, PosDevice, User } from '@/lib/types';
import { Combobox } from '../assign/components/combobox';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch, query, where, getDocs } from 'firebase/firestore';

export default function AssignPosToSupervisorPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user } = useDashboard();
    const firestore = useFirestore();

    const [supervisors, setSupervisors] = React.useState<User[]>([]);
    const [unassignedDevices, setUnassignedDevices] = React.useState<PosDevice[]>([]);

    const [selectedDevices, setSelectedDevices] = React.useState<string[]>([]);
    const [selectedSupervisor, setSelectedSupervisor] = React.useState<string>('');
    const [isAssigning, setIsAssigning] = React.useState(false);

    React.useEffect(() => {
        if (!user || !firestore) return;

        const allowedRoles: UserRole[] = ['Coordinator', 'Administrator', 'HR'];
        if (!allowedRoles.includes(user.role)) {
            router.push('/inventory');
            return;
        }

        const fetchData = async () => {
            // Fetch supervisors
            const usersCollectionRef = collection(firestore, 'users');
            let supervisorQueries: any[] = [];
            if (user.role === 'Administrator' || user.role === 'HR') {
                 supervisorQueries.push(query(usersCollectionRef, where('role', '==', 'Supervisor')));
            }
            if (user.role === 'Coordinator') {
                 if (user.team && user.team.length > 0) {
                    supervisorQueries.push(query(usersCollectionRef, where('id', 'in', user.team)));
                }
            }
            if(supervisorQueries.length > 0) {
                 const supervisorSnapshots = await Promise.all(supervisorQueries.map(q => getDocs(q)));
                 const supervisorData = supervisorSnapshots.flatMap(snap => snap.docs.map(d => ({ id: d.id, ...d.data() } as User)));
                 setSupervisors(supervisorData);
            }

            // Fetch unassigned devices
            const devicesCollectionRef = collection(firestore, 'posDevices');
            const devicesQuery = query(devicesCollectionRef, where('assignmentStatus', '==', 'Unassigned'));
            const deviceSnapshot = await getDocs(devicesQuery);
            const deviceData = deviceSnapshot.docs.map(d => ({ num_serie: d.id, ...d.data() } as PosDevice));
            setUnassignedDevices(deviceData);
        };

        fetchData();
    }, [user, firestore, router]);


    const handleAssign = async () => {
        if (selectedDevices.length === 0 || !selectedSupervisor || !firestore ) {
            toast({
                variant: 'destructive',
                title: 'Error de Asignación',
                description: 'Por favor, selecciona al menos un dispositivo y un supervisor.',
            });
            return;
        }

        setIsAssigning(true);
        const batch = writeBatch(firestore);
        const supervisor = supervisors.find(u => u.id === selectedSupervisor);
        
        selectedDevices.forEach(deviceSerie => {
            const deviceDocRef = doc(firestore, 'posDevices', deviceSerie);
            batch.update(deviceDocRef, {
                possessedBy: supervisor?.id,
                assignmentStatus: 'In Possession',
                assignmentDate: new Date().toISOString(),
                mesa: supervisor?.mesa,
            });
        });

        try {
            await batch.commit();
            toast({
                title: '¡Asignación Exitosa!',
                description: `${selectedDevices.length} dispositivo(s) han sido puestos en posesión de ${supervisor?.name}.`,
            });
            router.push('/inventory');
        } catch (error) {
            console.error("Error assigning devices: ", error);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo completar la asignación.' });
        } finally {
            setIsAssigning(false);
        }
    };

    if (!user) return null;
    
    const unassignedDeviceOptions = unassignedDevices.map(d => ({
        value: d.num_serie,
        label: `${d.num_serie} (${d.producto}) - Sede: ${d.mesa}`,
    }));

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Asignar POS a Supervisor" />
            <div className="flex-1 space-y-6 p-4 md:p-6">
                <Card className="mx-auto max-w-lg">
                    <CardHeader>
                        <CardTitle className="font-headline">Asignar Posesión de POS a Supervisor</CardTitle>
                        <CardDescription>
                            Selecciona dispositivos del almacén central y asígnalos a un supervisor para que los gestione.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Dispositivos en Almacén ({unassignedDeviceOptions.length})</Label>
                            <Combobox
                                options={unassignedDeviceOptions}
                                selectedValues={selectedDevices}
                                onSelectedValuesChange={setSelectedDevices}
                                placeholder="Busca y selecciona dispositivos..."
                                noResultsText="No hay dispositivos en almacén."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="supervisor-select">Supervisores</Label>
                            <Select value={selectedSupervisor} onValueChange={setSelectedSupervisor}>
                                <SelectTrigger id="supervisor-select">
                                    <SelectValue placeholder="Selecciona un supervisor..." />
                                </SelectTrigger>
                                <SelectContent>
                                     {supervisors.length > 0 ? (
                                        supervisors.map(member => (
                                            <SelectItem key={member.id} value={member.id!}>
                                                {member.name}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem value="none" disabled>No hay supervisores para asignar</SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                        <Button onClick={handleAssign} disabled={isAssigning || unassignedDevices.length === 0 || selectedDevices.length === 0 || !selectedSupervisor} className="w-full">
                            {isAssigning ? <Loader2 className="animate-spin" /> : <UserCheck />}
                            Confirmar Asignación
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
