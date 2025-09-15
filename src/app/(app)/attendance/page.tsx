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
  const [address, setAddress] = useState<string>('Fetching address...');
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
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          setHasCameraPermission(true);
  
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings to use this app.',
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
            title: 'Location Error',
            description: 'Could not get your location. Please enable location services.',
          });
          setIsProcessing(false);
        }
      );
    } else {
      toast({
        variant: 'destructive',
        title: 'Unsupported Browser',
        description: 'Geolocation is not supported by your browser.',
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
            setTimestamp(new Date().toLocaleString());
            setIsCheckedIn(true);
            setShowCamera(false);
            toast({
              title: 'Checked In Successfully!',
              description: 'Your attendance has been recorded.',
            });
        }
    }
    setIsProcessing(false);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Attendance" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle className="font-headline text-center">Daily Check-in</CardTitle>
            <CardDescription className="text-center">
              Clock in to record your attendance with a photo and your current location.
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
                Clock In
                </Button>
            )}

            {showCamera && (
                <div className="space-y-4">
                    <div className='relative'>
                        <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
                        <canvas ref={canvasRef} className="hidden" />
                        {hasCameraPermission === false && (
                           <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 rounded-md">
                                <AlertCircle className="h-12 w-12 text-destructive" />
                                <p className="text-white mt-2">Camera permission denied.</p>
                           </div>
                        )}
                    </div>
                    <Button onClick={handleCapture} disabled={isProcessing || hasCameraPermission === false} className="w-full">
                        {isProcessing ? <Loader2 className="animate-spin" /> : <Camera />}
                        Take Picture
                    </Button>
                </div>
            )}
            
            {isCheckedIn && (
                <>
                <div className='flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-accent p-4 text-center text-accent-foreground'>
                    <CheckCircle className="h-12 w-12" />
                    <p className='font-bold'>You have already checked in today.</p>
                </div>
              <div className="space-y-4 rounded-lg border p-4">
                <h3 className="font-semibold text-center">Today's Record</h3>
                {photo && (
                    <div className="relative aspect-video w-full overflow-hidden rounded-md">
                        <Image src={photo} alt="Attendance photo" layout="fill" objectFit="cover" data-ai-hint="person office" />
                    </div>
                )}
                <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">Timestamp:</span>
                        <span>{timestamp}</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 flex-shrink-0 text-muted-foreground mt-0.5" />
                        <span className="font-medium">Location:</span>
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
