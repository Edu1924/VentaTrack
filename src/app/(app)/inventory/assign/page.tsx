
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
import { collection, doc, writeBatch } from 'firebase/firestore';

export default function AssignPosToExecutivePage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user } = useDashboard();
    const firestore = useFirestore();

    const usersCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);
    const { data: allUsers } = useCollection<User>(usersCollectionRef, !!firestore);

    const devicesCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'posDevices') : null, [firestore]);
    const { data: allPosDevices } = useCollection<PosDevice>(devicesCollectionRef, !!firestore);

    const [selectedDevices, setSelectedDevices] = React.useState<string[]>([]);
    const [selectedExecutive, setSelectedExecutive] = React.useState<string>('');
    const [isAssigning, setIsAssigning] = React.useState(false);
    const [devicesInPossession, setDevicesInPossession] = React.useState<PosDevice[]>([]);

    React.useEffect(() => {
        if (!user || !allPosDevices) return;
        const allowedRoles: UserRole[] = ['Supervisor', 'Coordinator', 'Administrator'];
        if (!allowedRoles.includes(user.role)) {
            router.push('/inventory');
        } else {
             const myDevices = allPosDevices.filter(d => d.possessedBy === user.id && d.assignmentStatus === 'In Possession');
            setDevicesInPossession(myDevices);
        }
    }, [user, router, allPosDevices]);

    const teamMembers = React.useMemo(() => {
        if (!user || !allUsers) return [];
        if (user.role === 'Supervisor') {
            return allUsers.filter(u => u.role === 'Executive' && u.supervisorId === user.id);
        }
        if (user.role === 'Coordinator' || user.role === 'Administrator') {
             const managedSupervisorIds = user.role === 'Administrator' 
                ? (allUsers.filter(u => u.role === 'Supervisor').map(s => s.id)) 
                : (user.team || []);
             return allUsers.filter(u => u.role === 'Executive' && u.supervisorId && managedSupervisorIds.includes(u.supervisorId));
        }
        return [];
    }, [user, allUsers]);

    const handleAssign = async () => {
        if (selectedDevices.length === 0 || !selectedExecutive || !firestore || !allUsers) {
            toast({
                variant: 'destructive',
                title: 'Error de Asignación',
                description: 'Por favor, selecciona al menos un dispositivo y un ejecutivo.',
            });
            return;
        }

        setIsAssigning(true);
        const batch = writeBatch(firestore);
        const executive = allUsers.find(u => u.id === selectedExecutive);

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
