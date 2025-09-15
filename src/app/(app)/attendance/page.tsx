'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Camera, MapPin, Clock, Loader2, CheckCircle } from 'lucide-react';
import Image from 'next/image';


export default function AttendancePage() {
  const { toast } = useToast();
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [address, setAddress] = useState<string>('Fetching address...');
  const [photo, setPhoto] = useState<string | null>(null);
  const [timestamp, setTimestamp] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  
  const handleClockIn = () => {
    setIsProcessing(true);
    
    // Trigger file input
    const fileInput = document.getElementById('photo-input') as HTMLInputElement;
    fileInput.click();

    // Get location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lon: longitude });
          // Mock geocoding
          setAddress(`Av. Javier Prado Este 460, San Isidro, Lima, Perú`);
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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
        setTimestamp(new Date().toLocaleString());
        setIsCheckedIn(true);
        toast({
          title: 'Checked In Successfully!',
          description: 'Your attendance has been recorded.',
        });
        setIsProcessing(false);
      };
      reader.readAsDataURL(file);
    } else {
        setIsProcessing(false);
    }
  };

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
            {!isCheckedIn ? (
                <Button onClick={handleClockIn} disabled={isProcessing} className="w-full">
                {isProcessing ? (
                    <Loader2 className="animate-spin" />
                ) : (
                    <Camera />
                )}
                Clock In
                </Button>
            ) : (
                <div className='flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-accent p-4 text-center text-accent-foreground'>
                    <CheckCircle className="h-12 w-12" />
                    <p className='font-bold'>You have already checked in today.</p>
                </div>
            )}
            
            <Input
              id="photo-input"
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
            />

            {isCheckedIn && (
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
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
