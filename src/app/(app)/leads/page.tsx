
'use client';

import { useState, useRef, useEffect } from 'react';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Target, Camera, Video, AlertCircle, Loader2, Search } from 'lucide-react';
import type { Lead } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import Image from 'next/image';
import { lookupRuc } from '@/lib/services/ruc-lookup-service';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';

const DAILY_GOAL = 10;

export default function LeadsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const leadsCollectionRef = useMemoFirebase(() => firestore && user ? collection(firestore, 'users', user.uid, 'prospects') : null, [firestore, user]);
  const { data: leads = [] } = useCollection<Lead>(leadsCollectionRef);

  const [newLead, setNewLead] = useState({ ruc: '', businessName: '', address: '', contactPerson: '', photo: '' });
  const { toast } = useToast();
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean|null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRucLoading, setIsRucLoading] = useState(false);


  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const progress = (leads.length / DAILY_GOAL) * 100;

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (isCameraOpen) {
      const getCameraPermission = async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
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
            description: 'Por favor, habilita los permisos de cámara en tu navegador para usar esta función.',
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewLead(prev => ({ ...prev, [name]: value }));
  };

  const handleRucLookup = async () => {
    if (newLead.ruc.length !== 11) {
        toast({
            variant: 'destructive',
            title: 'RUC Inválido',
            description: 'El RUC debe tener 11 dígitos.',
        });
        return;
    }
    setIsRucLoading(true);
    try {
        const result = await lookupRuc({ ruc: newLead.ruc });
        setNewLead(prev => ({
            ...prev,
            businessName: result.nombreComercial || result.razonSocial,
            address: result.address,
        }));
        toast({ title: '¡Éxito!', description: 'Datos del negocio autocompletados.' });
    } catch (error) {
        console.error(error);
        toast({ variant: 'destructive', title: 'Error en Búsqueda', description: 'No se pudieron obtener los datos para el RUC ingresado.' });
    } finally {
        setIsRucLoading(false);
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadsCollectionRef) {
        toast({ variant: 'destructive', title: 'Error', description: 'La base de datos no está lista.'});
        return;
    }
    if (!newLead.businessName || !newLead.address || !newLead.photo) {
        toast({
            variant: 'destructive',
            title: 'Información Incompleta',
            description: 'Por favor, completa todos los campos y toma una foto.',
          });
      return;
    }

    const newLeadData = {
      businessName: newLead.businessName,
      address: newLead.address,
      contactName: newLead.contactPerson,
      status: 'Visitado',
      visitDate: new Date().toISOString(),
      // In a real app, you would upload the photo to Firebase Storage and save the URL
      // For now, we are not saving the photo.
    };

    try {
        await addDoc(leadsCollectionRef, newLeadData);
        setNewLead({ ruc: '', businessName: '', address: '', contactPerson: '', photo: '' });
        toast({
            title: 'Prospecto Agregado',
            description: `${newLead.businessName} ha sido agregado exitosamente.`,
        });
    } catch (error) {
        console.error("Error adding lead: ", error);
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar el prospecto.'});
    }
  };

  const openCamera = () => {
    if (!newLead.businessName || !newLead.address) {
        toast({
            variant: 'destructive',
            title: 'Información Incompleta',
            description: 'Por favor, completa el Nombre del Negocio y la Dirección antes de tomar una foto.',
        });
        return;
    }
    setIsCameraOpen(true);
  }

  const handleCapture = () => {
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
            setNewLead(prev => ({ ...prev, photo: photoDataUrl }));
            setIsCameraOpen(false);
        }
    }
    setIsProcessing(false);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Seguimiento de Prospectos" />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="font-headline">Agregar Nuevo Prospecto</CardTitle>
              <CardDescription>Registra un nuevo negocio que visitaste hoy.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddLead} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="ruc">RUC</Label>
                    <div className="flex gap-2">
                        <Input id="ruc" name="ruc" value={newLead.ruc} onChange={handleInputChange} placeholder="10123456789" />
                        <Button type="button" onClick={handleRucLookup} disabled={isRucLoading} variant="outline" size="icon">
                            {isRucLoading ? <Loader2 className="animate-spin" /> : <Search />}
                        </Button>
                    </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessName">Nombre del Negocio</Label>
                  <Input id="businessName" name="businessName" value={newLead.businessName} onChange={handleInputChange} placeholder="Ej. Supermercado El Sol" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Dirección</Label>
                  <Input id="address" name="address" value={newLead.address} onChange={handleInputChange} placeholder="Ej. Av. Principal 123" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Persona de Contacto (Opcional)</Label>
                  <Input id="contactPerson" name="contactPerson" value={newLead.contactPerson} onChange={handleInputChange} placeholder="Ej. Carlos Ruiz" />
                </div>

                <div className="space-y-2">
                    <Label>Foto de Fachada</Label>
                    {newLead.photo ? (
                        <div className="relative aspect-video w-full overflow-hidden rounded-md border">
                            <Image src={newLead.photo} alt="Foto de fachada" width={600} height={400} style={{objectFit: 'cover'}} data-ai-hint="storefront shop" />
                             <Button variant="destructive" size="sm" className="absolute top-2 right-2" onClick={() => {
                                setNewLead(p => ({...p, photo: ''}));
                                openCamera();
                             }}>
                                Tomar de nuevo
                            </Button>
                        </div>
                    ) : (
                        <Button type="button" variant="outline" className="w-full" onClick={openCamera} disabled={!newLead.businessName || !newLead.address}>
                            <Video />
                            Abrir Cámara
                        </Button>
                    )}
                </div>

                <Button type="submit" className="w-full" disabled={!newLead.businessName || !newLead.address || !newLead.photo}>
                  <PlusCircle />
                  Agregar Prospecto
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="md:col-span-2 lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-headline">Progreso Diario</CardTitle>
              <div className='flex items-center gap-2 text-sm text-muted-foreground pt-1'>
                <Target className="h-4 w-4 text-primary" />
                <span>Meta: {DAILY_GOAL} prospectos visitados</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-primary">{leads.length} / {DAILY_GOAL}</span>
                    <span className="text-sm font-medium">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} />
              </div>
              <div className="max-h-96 overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre del Negocio</TableHead>
                      <TableHead>Dirección</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell className="font-medium">{lead.businessName}</TableCell>
                        <TableCell>{lead.address}</TableCell>
                        <TableCell>{'Visitado'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

       <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Tomar una Foto</DialogTitle>
            <DialogDescription>
              Centra la fachada del negocio en el recuadro.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className='relative'>
                <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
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
            <Button variant="outline" onClick={() => setIsCameraOpen(false)}>Cancelar</Button>
            <Button onClick={handleCapture} disabled={isProcessing || hasCameraPermission === false}>
                {isProcessing ? <Loader2 className="animate-spin" /> : <Camera />}
                Capturar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
