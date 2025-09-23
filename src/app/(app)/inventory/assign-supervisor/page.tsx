
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { posDevices, allUsers } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import { UserCheck, Loader2 } from 'lucide-react';
import type { UserRole, PosDevice } from '@/lib/types';
import { Combobox } from '../assign/components/combobox';

export default function AssignPosToSupervisorPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user } = useDashboard();
    const [selectedDevices, setSelectedDevices] = React.useState<string[]>([]);
    const [selectedSupervisor, setSelectedSupervisor] = React.useState<string>('');
    const [isAssigning, setIsAssigning] = React.useState(false);

    React.useEffect(() => {
        if (!user) return;
        const allowedRoles: UserRole[] = ['Coordinator', 'Administrator', 'HR'];
        if (!allowedRoles.includes(user.role)) {
            router.push('/inventory');
        }
    }, [user, router]);

    const supervisors = React.useMemo(() => {
        if (!user) return [];
        if (user.role === 'Administrator' || user.role === 'HR') {
            return allUsers.filter(u => u.role === 'Supervisor');
        }
        if (user.role === 'Coordinator') {
            return allUsers.filter(u => u.role === 'Supervisor' && user.team?.includes(u.id));
        }
        return [];
    }, [user]);

    const unassignedDevices = React.useMemo(() => {
        return posDevices
            .filter(d => d.assignmentStatus === 'Unassigned')
            .map(d => ({
                value: d.num_serie,
                label: `${d.num_serie} (${d.producto}) - Sede: ${d.mesa}`,
            }));
    }, []);

    const handleAssign = () => {
        if (selectedDevices.length === 0 || !selectedSupervisor) {
            toast({
                variant: 'destructive',
                title: 'Error de Asignación',
                description: 'Por favor, selecciona al menos un dispositivo y un supervisor.',
            });
            return;
        }

        setIsAssigning(true);

        setTimeout(() => {
            const supervisor = allUsers.find(u => u.id === selectedSupervisor);
            
            selectedDevices.forEach(deviceSerie => {
                const device = posDevices.find(d => d.num_serie === deviceSerie);
                if (device && supervisor) {
                    device.possessedBy = supervisor.id;
                    device.assignmentStatus = 'In Possession';
                    device.assignmentDate = new Date().toISOString();
                    device.mesa = supervisor.mesa || device.mesa; // Assign device to supervisor's mesa
                }
            });

            toast({
                title: '¡Asignación Exitosa!',
                description: `${selectedDevices.length} dispositivo(s) han sido puestos en posesión de ${supervisor?.name}.`,
            });

            // In a real app, you would refetch data. Here we just reset.
            router.push('/inventory');

        }, 1000);
    };

    if (!user) return null;

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Asignar POS a Supervisor" />
            <main className="flex-1 space-y-6 p-4 md:p-6">
                <Card className="mx-auto max-w-lg">
                    <CardHeader>
                        <CardTitle className="font-headline">Asignar Posesión de POS a Supervisor</CardTitle>
                        <CardDescription>
                            Selecciona dispositivos del almacén central y asígnalos a un supervisor para que los gestione.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Dispositivos en Almacén ({unassignedDevices.length})</Label>
                            <Combobox
                                options={unassignedDevices}
                                value={selectedDevices.join(', ')}
                                onSelect={(value) => {
                                    const isSelected = selectedDevices.includes(value);
                                    if (isSelected) {
                                        setSelectedDevices(selectedDevices.filter(d => d !== value));
                                    } else {
                                        setSelectedDevices([...selectedDevices, value]);
                                    }
                                }}
                                placeholder="Busca y selecciona dispositivos..."
                                noResultsText="No hay dispositivos en almacén."
                            />
                             <div className="flex flex-wrap gap-1 pt-2">
                                {selectedDevices.map(serie => (
                                    <span key={serie} className="bg-muted text-muted-foreground text-xs font-medium px-2 py-1 rounded-full">{serie}</span>
                                ))}
                             </div>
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
                                            <SelectItem key={member.id} value={member.id}>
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
            </main>
        </div>
    );
}
