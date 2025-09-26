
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
import { CheckCheck, Loader2 } from 'lucide-react';
import type { UserRole, PosDevice, User } from '@/lib/types';
import { Combobox } from './components/combobox';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch, query, where, getDocs } from 'firebase/firestore';

export default function AssignPosToExecutivePage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user } = useDashboard();
    const firestore = useFirestore();

    const [teamMembers, setTeamMembers] = React.useState<User[]>([]);
    const [allPosDevices, setAllPosDevices] = React.useState<PosDevice[]>([]);

    const [selectedDevices, setSelectedDevices] = React.useState<string[]>([]);
    const [selectedExecutive, setSelectedExecutive] = React.useState<string>('');
    const [isAssigning, setIsAssigning] = React.useState(false);
    const [devicesInPossession, setDevicesInPossession] = React.useState<PosDevice[]>([]);
    
    React.useEffect(() => {
        if (!user || !firestore) return;

        const allowedRoles: UserRole[] = ['Supervisor', 'Coordinator', 'Administrator'];
        if (!allowedRoles.includes(user.role)) {
            router.push('/inventory');
            return;
        }

        const fetchData = async () => {
            // Fetch team members
            const usersCollectionRef = collection(firestore, 'users');
            let memberQueries: any[] = [];
             if (user.role === 'Supervisor') {
                memberQueries.push(query(usersCollectionRef, where('role', '==', 'Executive'), where('supervisorId', '==', user.id)));
            }
            if (user.role === 'Coordinator' || user.role === 'Administrator') {
                const teamFilter = (user.role === 'Administrator') 
                    ? [] 
                    : user.team || [];

                if (user.role === 'Administrator') {
                    memberQueries.push(query(usersCollectionRef, where('role', '==', 'Executive')));
                } else if (teamFilter.length > 0) {
                    memberQueries.push(query(usersCollectionRef, where('role', '==', 'Executive'), where('supervisorId', 'in', teamFilter)));
                }
            }
            
            if (memberQueries.length > 0) {
                const memberSnapshots = await Promise.all(memberQueries.map(q => getDocs(q)));
                const members = memberSnapshots.flatMap(snap => snap.docs.map(d => ({ id: d.id, ...d.data() } as User)));
                setTeamMembers(members);
            }
            
            // Fetch devices in current user's possession
            const devicesCollectionRef = collection(firestore, 'posDevices');
            const devicesQuery = query(devicesCollectionRef, where('possessedBy', '==', user.id), where('assignmentStatus', '==', 'In Possession'));
            const deviceSnapshot = await getDocs(devicesQuery);
            const myDevices = deviceSnapshot.docs.map(d => ({ num_serie: d.id, ...d.data() } as PosDevice));
            setDevicesInPossession(myDevices);
        };

        fetchData();

    }, [user, firestore, router]);


    const handleAssign = async () => {
        if (selectedDevices.length === 0 || !selectedExecutive || !firestore) {
            toast({
                variant: 'destructive',
                title: 'Error de Asignación',
                description: 'Por favor, selecciona al menos un dispositivo y un ejecutivo.',
            });
            return;
        }

        setIsAssigning(true);
        const batch = writeBatch(firestore);
        const executive = teamMembers.find(u => u.id === selectedExecutive);

        selectedDevices.forEach(deviceSerie => {
            const deviceDocRef = doc(firestore, 'posDevices', deviceSerie);
            batch.update(deviceDocRef, {
                possessedBy: executive?.id,
                assignmentStatus: 'In Possession',
                assignmentDate: new Date().toISOString(),
            });
        });

        try {
            await batch.commit();
            toast({
                title: '¡Asignación Exitosa!',
                description: `${selectedDevices.length} dispositivo(s) han sido puestos en posesión de ${executive?.name}.`,
            });
            
            // Optimistically update local state
            const remainingDevices = devicesInPossession.filter(d => !selectedDevices.includes(d.num_serie));
            setDevicesInPossession(remainingDevices);
            setSelectedDevices([]);
            setSelectedExecutive('');
        } catch (error) {
            console.error("Error assigning devices: ", error);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo completar la asignación.' });
        } finally {
            setIsAssigning(false);
        }
    };

    if (!user) return null;

    const deviceOptions = devicesInPossession.map(d => ({
        value: d.num_serie,
        label: `${d.num_serie} (${d.producto})`,
    }));

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Asignar POS a Ejecutivo" />
            <div className="flex-1 space-y-6 p-4 md:p-6">
                <Card className="mx-auto max-w-lg">
                    <CardHeader>
                        <CardTitle className="font-headline">Asignar Posesión de POS a Ejecutivo</CardTitle>
                        <CardDescription>
                            Selecciona los dispositivos que tienes en tu poder y asígnalos a un ejecutivo de tu equipo.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Dispositivos en tu Posesión ({devicesInPossession.length})</Label>
                             <Combobox
                                options={deviceOptions}
                                selectedValues={selectedDevices}
                                onSelectedValuesChange={setSelectedDevices}
                                placeholder="Busca y selecciona dispositivos..."
                                noResultsText="No tienes dispositivos para asignar."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="executive-select">Ejecutivos del Equipo</Label>
                            <Select value={selectedExecutive} onValueChange={setSelectedExecutive}>
                                <SelectTrigger id="executive-select">
                                    <SelectValue placeholder="Selecciona un ejecutivo..." />
                                </SelectTrigger>
                                <SelectContent>
                                     {teamMembers.length > 0 ? (
                                        teamMembers.map(member => (
                                            <SelectItem key={member.id} value={member.id!}>
                                                {member.name}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem value="none" disabled>No tienes ejecutivos en tu equipo</SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                        <Button onClick={handleAssign} disabled={isAssigning || devicesInPossession.length === 0 || selectedDevices.length === 0 || !selectedExecutive} className="w-full">
                            {isAssigning ? <Loader2 className="animate-spin" /> : <CheckCheck />}
                            Confirmar Asignación de Posesión
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
