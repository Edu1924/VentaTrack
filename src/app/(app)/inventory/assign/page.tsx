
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
import { CheckCheck, Loader2 } from 'lucide-react';
import type { UserRole } from '@/lib/types';
import { Combobox } from './components/combobox';

export default function AssignPosPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user } = useDashboard();
    const [selectedDevice, setSelectedDevice] = React.useState<string>('');
    const [selectedExecutive, setSelectedExecutive] = React.useState<string>('');
    const [isAssigning, setIsAssigning] = React.useState(false);

    React.useEffect(() => {
        if (!user) return;
        const allowedRoles: UserRole[] = ['Supervisor', 'Coordinator'];
        if (!allowedRoles.includes(user.role)) {
            router.push('/inventory');
        }
    }, [user, router]);


    const unassignedDevices = React.useMemo(() => {
        return posDevices
            .filter(d => d.assignmentStatus === 'Unassigned')
            .map(d => ({
                value: d.num_serie,
                label: `${d.num_serie} (${d.producto})`,
            }));
    }, []);

    const teamMembers = React.useMemo(() => {
        if (!user) return [];
        if (user.role === 'Supervisor') {
            return allUsers.filter(u => u.role === 'Executive' && u.supervisorId === user.id);
        }
        if (user.role === 'Coordinator') {
             // A coordinator can assign to executives managed by their supervisors
             const managedSupervisorIds = user.team || [];
             return allUsers.filter(u => u.role === 'Executive' && u.supervisorId && managedSupervisorIds.includes(u.supervisorId));
        }
        return [];
    }, [user]);

    const handleAssign = () => {
        if (!selectedDevice || !selectedExecutive) {
            toast({
                variant: 'destructive',
                title: 'Error de Asignación',
                description: 'Por favor, selecciona un dispositivo y un ejecutivo.',
            });
            return;
        }

        setIsAssigning(true);

        // Simulate API call
        setTimeout(() => {
            // In a real app, you would update the backend here.
            // For now, we just show a toast and modify local mock data.
            const device = posDevices.find(d => d.num_serie === selectedDevice);
            const executive = allUsers.find(u => u.id === selectedExecutive);
            if(device && executive) {
                device.assignedTo = executive.name;
                device.assignmentStatus = 'Pending Acceptance';
            }

            toast({
                title: '¡Asignación Enviada!',
                description: `El dispositivo ${selectedDevice} está pendiente de aceptación por ${executive?.name}.`,
            });
            setIsAssigning(false);
            // Reset form
            setSelectedDevice('');
            setSelectedExecutive('');
        }, 1000);
    };

    if (!user) {
        return null;
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Asignar Dispositivo POS" />
            <main className="flex-1 space-y-6 p-4 md:p-6">
                <Card className="mx-auto max-w-lg">
                    <CardHeader>
                        <CardTitle className="font-headline">Asignar POS a Ejecutivo</CardTitle>
                        <CardDescription>
                            Busca un dispositivo por su número de serie y asignalo a un ejecutivo de tu equipo.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Dispositivos Sin Asignar</Label>
                             <Combobox
                                options={unassignedDevices}
                                value={selectedDevice}
                                onSelect={setSelectedDevice}
                                placeholder="Busca por N° de Serie..."
                                noResultsText="No se encontraron dispositivos."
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
                        <Button onClick={handleAssign} disabled={isAssigning || unassignedDevices.length === 0 || !selectedDevice || !selectedExecutive} className="w-full">
                            {isAssigning ? <Loader2 className="animate-spin" /> : <CheckCheck />}
                            Asignar Dispositivo
                        </Button>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}

    