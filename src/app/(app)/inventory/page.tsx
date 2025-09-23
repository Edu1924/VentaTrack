

'use client';
import { Header } from '@/components/layout/header';
import { posDevices as initialPosDevices } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import { PosInventoryTable } from './components/pos-inventory-table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCheck, Bell, HandCoins, Camera, AlertCircle, Loader2, PlusCircle, UserCheck } from 'lucide-react';
import { useMemo, useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { PosDevice } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';


export default function InventoryPage() {
  const { toast } = useToast();
  const { user } = useDashboard();
  const [devices, setDevices] = useState<PosDevice[]>(initialPosDevices);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<PosDevice | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean|null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const canAssignToExecutive = useMemo(() => user && ['Supervisor', 'Coordinator', 'Administrator'].includes(user.role), [user]);
  const canAssignToSupervisor = useMemo(() => user && ['Coordinator', 'Administrator', 'HR'].includes(user.role), [user]);
  const canRegisterNew = useMemo(() => user && user.role === 'Administrator', [user]);
  
  const pendingDevices = useMemo(() => {
    if (user && user.role === 'Executive') {
      return devices.filter(d => d.assignedTo === user.name && d.assignmentStatus === 'Pending Acceptance');
    }
    return [];
  }, [devices, user]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (isCameraOpen) {
      const getCameraPermission = async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
          setHasCameraPermission(true);
  
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error al acceder a la cámara:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Acceso a cámara denegado',
            description: 'Por favor, habilita los permisos de cámara para continuar.',
          });
          setIsCameraOpen(false);
        }
      };
      getCameraPermission();
    }
  
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (videoRef.current) {
          videoRef.current.srcObject = null;
      }
    };
  }, [isCameraOpen, toast]);

  const handleOpenAcceptance = (device: PosDevice) => {
    setSelectedDevice(device);
    setIsCameraOpen(true);
  };

  const handleConfirmAcceptance = () => {
    if (!selectedDevice) return;
    setIsProcessing(true);

    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
            const photoDataUrl = canvas.toDataURL('image/jpeg');
            console.log('Photo taken for acceptance:', photoDataUrl.substring(0, 50) + '...');
        }
    }

    setTimeout(() => {
        setDevices(currentDevices => 
            currentDevices.map(d => 
                d.num_serie === selectedDevice.num_serie ? { ...d, assignmentStatus: 'Accepted' } : d
            )
        );

        toast({
            title: "¡Dispositivo Aceptado!",
            description: `Has confirmado la recepción del dispositivo ${selectedDevice.num_serie}.`,
        });

        setIsProcessing(false);
        setIsCameraOpen(false);
        setSelectedDevice(null);
    }, 500);
  };


  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Inventario de POS" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        {user?.role === 'Executive' && pendingDevices.length > 0 && (
            <Card className="border-primary bg-primary/5">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline">
                        <Bell className="animate-bounce" />
                        Aceptación de POS Pendiente
                    </CardTitle>
                    <CardDescription>
                        Tienes dispositivos asignados que requieren tu confirmación de recepción con una foto.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {pendingDevices.map(device => (
                        <div key={device.num_serie} className="flex items-center justify-between rounded-lg border bg-card p-3 shadow-sm">
                            <div>
                                <p className="font-semibold">{device.producto}</p>
                                <p className="text-sm text-muted-foreground">{device.num_serie}</p>
                            </div>
                            <Button size="sm" onClick={() => handleOpenAcceptance(device)}>
                                <HandCoins />
                                Aceptar Recepción
                            </Button>
                        </div>
                    ))}
                </CardContent>
            </Card>
        )}

        {(canAssignToExecutive || canAssignToSupervisor || canRegisterNew) && (
            <div className='flex justify-end gap-4'>
                {canRegisterNew && (
                    <Button asChild variant="outline">
                        <Link href="/inventory/new">
                            <PlusCircle />
                            Registrar Nuevo POS
                        </Link>
                    </Button>
                )}
                 {canAssignToSupervisor && (
                    <Button asChild>
                        <Link href="/inventory/assign-supervisor">
                            <UserCheck />
                            Asignar a Supervisor
                        </Link>
                    </Button>
                )}
                {canAssignToExecutive && (
                    <Button asChild>
                        <Link href="/inventory/assign">
                            <HandCoins />
                            Asignar a Ejecutivo
                        </Link>
                    </Button>
                )}
            </div>
        )}
        <PosInventoryTable devices={devices} />
      </main>

      <Dialog open={isCameraOpen} onOpenChange={(isOpen) => { if (!isOpen) setSelectedDevice(null); setIsCameraOpen(isOpen); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Recepción de POS</DialogTitle>
            <DialogDescription>
              Tómate una foto con el dispositivo para confirmar que lo has recibido.
              El POS <span className="font-bold">{selectedDevice?.num_serie}</span> será marcado como aceptado.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className='relative'>
                <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted scale-x-[-1]" autoPlay muted playsInline />
                <canvas ref={canvasRef} className="hidden" />
                {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 rounded-md">
                        <AlertCircle className="h-12 w-12 text-destructive" />
                        <p className="text-white mt-2">Permiso de cámara denegado.</p>
                    </div>
                )}
            </div>
            </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsCameraOpen(false); setSelectedDevice(null); }}>Cancelar</Button>
            <Button onClick={handleConfirmAcceptance} disabled={isProcessing || hasCameraPermission === false}>
                {isProcessing ? <Loader2 className="animate-spin" /> : <Camera />}
                Confirmar y Tomar Foto
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

    
