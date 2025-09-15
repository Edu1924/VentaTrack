'use client';
import { Header } from '@/components/layout/header';
import { posDevices, user } from '@/lib/data';
import { PosInventoryTable } from './components/pos-inventory-table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCheck, Bell, HandCoins } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { PosDevice } from '@/lib/types';


export default function InventoryPage() {
  const { toast } = useToast();
  const [devices, setDevices] = useState<PosDevice[]>(posDevices);

  const canAssign = useMemo(() => ['Supervisor', 'Coordinator'].includes(user.role), []);
  
  const pendingDevices = useMemo(() => {
    if (user.role === 'Executive') {
      return devices.filter(d => d.assignedTo === user.name && d.assignmentStatus === 'Pending Acceptance');
    }
    return [];
  }, [devices]);

  const handleAccept = (serialNumber: string) => {
    // Here you would typically open a camera modal to take a picture
    // and then send the data to the backend.
    // For now, we'll just simulate the acceptance.
    
    setDevices(currentDevices => 
        currentDevices.map(d => 
            d.num_serie === serialNumber ? { ...d, assignmentStatus: 'Accepted' } : d
        )
    );

    toast({
        title: "¡Dispositivo Aceptado!",
        description: `Has confirmado la recepción del dispositivo ${serialNumber}.`,
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Inventario de POS" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        {user.role === 'Executive' && pendingDevices.length > 0 && (
            <Card className="border-primary bg-primary/5">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline">
                        <Bell className="animate-bounce" />
                        Aceptación de POS Pendiente
                    </CardTitle>
                    <CardDescription>
                        Tienes dispositivos asignados que requieren tu confirmación de recepción.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {pendingDevices.map(device => (
                        <div key={device.num_serie} className="flex items-center justify-between rounded-lg border bg-card p-3 shadow-sm">
                            <div>
                                <p className="font-semibold">{device.producto}</p>
                                <p className="text-sm text-muted-foreground">{device.num_serie}</p>
                            </div>
                            <Button size="sm" onClick={() => handleAccept(device.num_serie)}>
                                <HandCoins />
                                Aceptar Recepción
                            </Button>
                        </div>
                    ))}
                </CardContent>
            </Card>
        )}

        {canAssign && (
            <div className='flex justify-end'>
                <Button asChild>
                    <Link href="/inventory/assign">
                        <CheckCheck />
                        Asignar Dispositivo
                    </Link>
                </Button>
            </div>
        )}
        <PosInventoryTable devices={devices} />
      </main>
    </div>
  );
}
