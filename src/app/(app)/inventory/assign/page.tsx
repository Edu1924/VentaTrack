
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
import type { UserRole, PosDevice } from '@/lib/types';
import { Combobox } from './components/combobox';

export default function AssignPosToExecutivePage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user } = useDashboard();
    const [selectedDevices, setSelectedDevices] = React.useState<string[]>([]);
    const [selectedExecutive, setSelectedExecutive] = React.useState<string>('');
    const [isAssigning, setIsAssigning] = React.useState(false);
    const [devicesInPossession, setDevicesInPossession] = React.useState<PosDevice[]>([]);

    React.useEffect(() => {
        if (!user) return;
        const allowedRoles: UserRole[] = ['Supervisor', 'Coordinator', 'Administrator'];
        if (!allowedRoles.includes(user.role)) {
            router.push('/inventory');
        } else {
             // Supervisors can only assign devices they possess
            const myDevices = posDevices.filter(d => d.possessedBy === user.id && d.assignmentStatus === 'In Possession');
            setDevicesInPossession(myDevices);
        }
    }, [user, router]);

    const teamMembers = React.useMemo(() => {
        if (!user) return [];
        if (user.role === 'Supervisor') {
            return allUsers.filter(u => u.role === 'Executive' && u.supervisorId === user.id);
        }
        if (user.role === 'Coordinator' || user.role === 'Administrator') {
             const managedSupervisorIds = user.role === 'Administrator' ? allUsers.filter(u => u.role === 'Supervisor').map(s => s.id) : (user.team || []);
             return allUsers.filter(u => u.role === 'Executive' && u.supervisorId && managedSupervisorIds.includes(u.supervisorId));
        }
        return [];
    }, [user]);

    const handleAssign = () => {
        if (selectedDevices.length === 0 || !selectedExecutive) {
            toast({
                variant: 'destructive',
                title: 'Error de Asignación',
                description: 'Por favor, selecciona al menos un dispositivo y un ejecutivo.',
            });
            return;
        }

        setIsAssigning(true);

        setTimeout(() => {
            const executive = allUsers.find(u => u.id === selectedExecutive);
            
            selectedDevices.forEach(deviceSerie => {
                const device = posDevices.find(d => d.num_serie === deviceSerie);
                if (device && executive) {
                    device.possessedBy = executive.id;
                    device.assignmentStatus = 'In Possession';
                    device.assignmentDate = new Date().toISOString();
                }
            });

            toast({
                title: '¡Asignación Exitosa!',
                description: `${selectedDevices.length} dispositivo(s) han sido puestos en posesión de ${executive?.name}.`,
            });
            setIsAssigning(false);
            
            // Refresh local data and reset form
            const remainingDevices = devicesInPossession.filter(d => !selectedDevices.includes(d.num_serie));
            setDevicesInPossession(remainingDevices);
            setSelectedDevices([]);
            setSelectedExecutive('');
        }, 1000);
    };

    if (!user) return null;

    const deviceOptions = devicesInPossession.map(d => ({
        value: d.num_serie,
        label: `${d.num_serie} (${d.producto})`,
    }));

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Asignar POS a Ejecutivo" />
            <main className="flex-1 space-y-6 p-4 md:p-6">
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
                                value={selectedDevices.join(', ')}
                                onSelect={(value) => {
                                    // This is a simplified multi-select. A real one would be better.
                                    const isSelected = selectedDevices.includes(value);
                                    if (isSelected) {
                                        setSelectedDevices(selectedDevices.filter(d => d !== value));
                                    } else {
                                        setSelectedDevices([...selectedDevices, value]);
                                    }
                                }}
                                placeholder="Busca y selecciona dispositivos..."
                                noResultsText="No tienes dispositivos para asignar."
                            />
                             <div className="flex flex-wrap gap-1 pt-2">
                                {selectedDevices.map(serie => (
                                    <span key={serie} className="bg-muted text-muted-foreground text-xs font-medium px-2 py-1 rounded-full">{serie}</span>
                                ))}
                             </div>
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
                                            <SelectItem key={member.id} value={member.id}>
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
            </main>
        </div>
    );
}

    
