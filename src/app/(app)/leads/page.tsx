'use client';

import { useState, useRef, useEffect } from 'react';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Target, Camera, Video, AlertCircle, Loader2 } from 'lucide-react';
import type { Lead } from '@/lib/types';
import { leads as initialLeads } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import Image from 'next/image';

const DAILY_GOAL = 10;

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [newLead, setNewLead] = useState({ businessName: '', address: '', contactPerson: '', photo: '' });
  const { toast } = useToast();
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean|null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const progress = (leads.length / DAILY_GOAL) * 100;

  useEffect(() => {
    if (isCameraOpen) {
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
          setIsCameraOpen(false);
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
  }, [isCameraOpen, toast]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewLead(prev => ({ ...prev, [name]: value }));
  };

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.businessName || !newLead.address || !newLead.photo) {
        toast({
            variant: 'destructive',
            title: 'Missing Information',
            description: 'Please fill out all fields and take a photo.',
          });
      return;
    }
    const newLeadData: Lead = {
      id: (leads.length + 1).toString(),
      businessName: newLead.businessName,
      address: newLead.address,
      contactPerson: newLead.contactPerson,
      status: 'Visited',
      date: new Date().toISOString(),
    };
    setLeads(prev => [newLeadData, ...prev]);
    setNewLead({ businessName: '', address: '', contactPerson: '', photo: '' });
    toast({
        title: 'Lead Added',
        description: `${newLead.businessName} has been successfully added.`,
    });
  };

  const openCamera = () => {
    if (!newLead.businessName || !newLead.address) {
        toast({
            variant: 'destructive',
            title: 'Missing Information',
            description: 'Please fill out Business Name and Address before taking a photo.',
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
      <Header title="Lead Tracking" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="font-headline">Add New Prospect</CardTitle>
              <CardDescription>Log a new business you visited today.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddLead} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input id="businessName" name="businessName" value={newLead.businessName} onChange={handleInputChange} placeholder="e.g. Supermercado El Sol" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" name="address" value={newLead.address} onChange={handleInputChange} placeholder="e.g. Av. Principal 123" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact Person (Optional)</Label>
                  <Input id="contactPerson" name="contactPerson" value={newLead.contactPerson} onChange={handleInputChange} placeholder="e.g. Carlos Ruiz" />
                </div>

                <div className="space-y-2">
                    <Label>Photo of Facade</Label>
                    {newLead.photo ? (
                        <div className="relative aspect-video w-full overflow-hidden rounded-md border">
                            <Image src={newLead.photo} alt="Facade photo" layout="fill" objectFit="cover" data-ai-hint="storefront shop" />
                             <Button variant="destructive" size="sm" className="absolute top-2 right-2" onClick={() => {
                                setNewLead(p => ({...p, photo: ''}));
                                openCamera();
                             }}>
                                Retake
                            </Button>
                        </div>
                    ) : (
                        <Button type="button" variant="outline" className="w-full" onClick={openCamera}>
                            <Video />
                            Open Camera
                        </Button>
                    )}
                </div>

                <Button type="submit" className="w-full">
                  <PlusCircle />
                  Add Prospect
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="md:col-span-2 lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-headline">Daily Progress</CardTitle>
              <div className='flex items-center gap-2 text-sm text-muted-foreground pt-1'>
                <Target className="h-4 w-4 text-primary" />
                <span>Goal: {DAILY_GOAL} prospects visited</span>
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
                      <TableHead>Business Name</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell className="font-medium">{lead.businessName}</TableCell>
                        <TableCell>{lead.address}</TableCell>
                        <TableCell>{lead.status}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

       <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Take a Picture</DialogTitle>
            <DialogDescription>
              Center the facade of the business in the frame.
            </DialogDescription>
          </DialogHeader>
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
            </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCameraOpen(false)}>Cancel</Button>
            <Button onClick={handleCapture} disabled={isProcessing || hasCameraPermission === false}>
                {isProcessing ? <Loader2 className="animate-spin" /> : <Camera />}
                Capture
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
