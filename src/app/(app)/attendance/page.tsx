
'use client';

import { useState, useEffect, useRef } from 'react';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Camera, MapPin, Clock, Loader2, CheckCircle, Video, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


export default function AttendancePage() {
  const { toast } = useToast();
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [address, setAddress] = useState<string>('Obteniendo dirección...');
  const [photo, setPhoto] = useState<string | null>(null);
  const [timestamp, setTimestamp] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (showCamera) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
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
            description: 'Por favor, habilita los permisos de cámara en tu navegador para usar esta aplicación.',
          });
          setShowCamera(false);
        }
      };
      getCameraPermission();
    } else {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
    }
  }, [showCamera, toast]);

  const handleClockIn = () => {
    setIsProcessing(true);
    // Get location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lon: longitude });
          // Mock geocoding
          setAddress(`Av. Javier Prado Este 460, San Isidro, Lima, Perú`);
          setShowCamera(true);
          setIsProcessing(false);
        },
        () => {
          toast({
            variant: 'destructive',
            title: 'Error de Ubicación',
            description: 'No se pudo obtener tu ubicación. Por favor, activa los servicios de localización.',
          });
          setIsProcessing(false);
        }
      );
    } else {
      toast({
        variant: 'destructive',
        title: 'Navegador no compatible',
        description: 'La geolocalización no es compatible con tu navegador.',
      });
      setIsProcessing(false);
    }
  };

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
            setPhoto(photoDataUrl);
            setTimestamp(new Date().toLocaleString('es-PE'));
            setIsCheckedIn(true);
            setShowCamera(false);
            toast({
              title: '¡Asistencia Registrada!',
              description: 'Tu asistencia ha sido registrada correctamente.',
            });
        }
    }
    setIsProcessing(false);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Asistencia" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle className="font-headline text-center">Registro Diario</CardTitle>
            <CardDescription className="text-center">
              Marca tu asistencia para registrarla con una foto y tu ubicación actual.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!isCheckedIn && !showCamera && (
                <Button onClick={handleClockIn} disabled={isProcessing} className="w-full">
                {isProcessing ? (
                    <Loader2 className="animate-spin" />
                ) : (
                    <Video />
                )}
                Marcar Asistencia
                </Button>
            )}

            {showCamera && (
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
                    <Button onClick={handleCapture} disabled={isProcessing || hasCameraPermission === false} className="w-full">
                        {isProcessing ? <Loader2 className="animate-spin" /> : <Camera />}
                        Tomar Foto
                    </Button>
                </div>
            )}
            
            {isCheckedIn && (
                <>
                <div className='flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-accent p-4 text-center text-accent-foreground'>
                    <CheckCircle className="h-12 w-12" />
                    <p className='font-bold'>Ya has marcado tu asistencia hoy.</p>
                </div>
              <div className="space-y-4 rounded-lg border p-4">
                <h3 className="font-semibold text-center">Registro de Hoy</h3>
                {photo && (
                    <div className="relative aspect-video w-full overflow-hidden rounded-md">
                        <Image src={photo} alt="Foto de asistencia" width={600} height={400} objectFit="cover" data-ai-hint="person office" />
                    </div>
                )}
                <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">Fecha y Hora:</span>
                        <span>{timestamp}</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 flex-shrink-0 text-muted-foreground mt-0.5" />
                        <span className="font-medium">Ubicación:</span>
                        <span>{address}</span>
                    </div>
                </div>
              </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
