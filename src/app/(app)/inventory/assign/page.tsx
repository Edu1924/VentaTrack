'use client';

import * as React from 'react';
import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { user, posDevices } from '@/lib/data';
import { CheckCheck, Loader2 } from 'lucide-react';
import type { UserRole } from '@/lib/types';

export default function AssignPosPage() {
    const { toast } = useToast();
    const [selectedDevice, setSelectedDevice] = React.useState<string>('');
    const [selectedExecutive, setSelectedExecutive] = React.useState<string>('');
    const [isAssigning, setIsAssigning] = React.useState(false);

    const allowedRoles: UserRole[] = ['Supervisor', 'Coordinator'];
    if (!allowedRoles.includes(user.role)) {
        redirect('/inventory');
    }

    const unassignedDevices = React.useMemo(() => {
        // A device is unassigned if it has no assignedTo or its status is Unassigned
        return posDevices.filter(d => d.assignmentStatus === 'Unassigned');
    }, []);

    const teamMembers = React.useMemo(() => {
        return user.team || [];
    }, []);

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
            if(device) {
                device.assignedTo = selectedExecutive;
                device.assignmentStatus = 'Pending Acceptance';
            }

            toast({
                title: '¡Asignación Enviada!',
                description: `El dispositivo ${selectedDevice} está pendiente de aceptación por ${selectedExecutive}.`,
            });
            setIsAssigning(false);
            // Reset form
            setSelectedDevice('');
            setSelectedExecutive('');
        }, 1000);
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Asignar Dispositivo POS" />
            <main className="flex-1 space-y-6 p-4 md:p-6">
                <Card className="mx-auto max-w-lg">
                    <CardHeader>
                        <CardTitle className="font-headline">Asignar POS a Ejecutivo</CardTitle>
                        <CardDescription>
                            Selecciona un dispositivo sin asignar y un ejecutivo de tu equipo para asignárselo.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="device-select">Dispositivos Sin Asignar</Label>
                            <Select value={selectedDevice} onValueChange={setSelectedDevice}>
                                <SelectTrigger id="device-select">
                                    <SelectValue placeholder="Selecciona un número de serie..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {unassignedDevices.length > 0 ? (
                                        unassignedDevices.map(device => (
                                            <SelectItem key={device.num_serie} value={device.num_serie}>
                                                {device.num_serie} ({device.producto})
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem value="none" disabled>No hay dispositivos sin asignar</SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="executive-select">Ejecutivos del Equipo</Label>
                            <Select value={selectedExecutive} onValueChange={setSelectedExecutive}>
                                <SelectTrigger id="executive-select">
                                    <SelectValue placeholder="Selecciona un ejecutivo..." />
                                </SelectTrigger>
                                <SelectContent>
                                     {teamMembers.length > 0 ? (
                                        teamMembers.map(name => (
                                            <SelectItem key={name} value={name}>
                                                {name}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem value="none" disabled>No tienes ejecutivos en tu equipo</SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                        <Button onClick={handleAssign} disabled={isAssigning || unassignedDevices.length === 0} className="w-full">
                            {isAssigning ? <Loader2 className="animate-spin" /> : <CheckCheck />}
                            Asignar Dispositivo
                        </Button>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
