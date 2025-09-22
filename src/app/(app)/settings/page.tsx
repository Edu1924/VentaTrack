'use client';

import * as React from 'react';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { allMesas } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import type { Mesa } from '@/lib/types';
import { PlusCircle, Edit, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useDashboard();

  const [mesas, setMesas] = React.useState<Mesa[]>(allMesas);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [currentMesa, setCurrentMesa] = React.useState<Mesa | null>(null);
  const [mesaName, setMesaName] = React.useState('');
  // Simulating global settings stored in a database
  const [isRecaptchaEnabled, setIsRecaptchaEnabled] = React.useState(true);
  const [recaptchaSiteKey, setRecaptchaSiteKey] = React.useState(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '');
  const [recaptchaSecretKey, setRecaptchaSecretKey] = React.useState('');


  React.useEffect(() => {
    if (user && user.role !== 'Administrator') {
      toast({ variant: 'destructive', title: 'Acceso Denegado' });
      router.push('/dashboard');
    }
  }, [user, router, toast]);


  const handleStatusToggle = (mesaId: string) => {
    setMesas(currentMesas =>
      currentMesas.map(m =>
        m.id === mesaId ? { ...m, status: m.status === 'active' ? 'inactive' : 'active' } : m
      )
    );
  };

  const handleOpenDialog = (mesa: Mesa | null) => {
    setCurrentMesa(mesa);
    setMesaName(mesa ? mesa.name : '');
    setIsDialogOpen(true);
  };

  const handleSaveMesa = () => {
    if (!mesaName.trim()) {
      toast({ variant: 'destructive', title: 'El nombre no puede estar vacío.' });
      return;
    }

    if (currentMesa) {
      // Edit
      setMesas(mesas.map(m => (m.id === currentMesa.id ? { ...m, name: mesaName } : m)));
      toast({ title: 'Mesa actualizada', description: `Se ha cambiado el nombre a "${mesaName}".` });
    } else {
      // Add
      const newMesa: Mesa = {
        id: `mesa_${mesaName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`,
        name: mesaName,
        status: 'active',
      };
      setMesas([...mesas, newMesa]);
      toast({ title: 'Mesa Agregada', description: `La mesa "${mesaName}" ha sido creada.` });
    }

    setIsDialogOpen(false);
    setCurrentMesa(null);
    setMesaName('');
  };
  
  const handleRecaptchaToggle = (enabled: boolean) => {
    setIsRecaptchaEnabled(enabled);
    toast({
        title: 'Configuración de Seguridad Actualizada',
        description: `La verificación reCAPTCHA ha sido ${enabled ? 'habilitada' : 'deshabilitada'}.`,
    });
  }
  
  if (!user || user.role !== 'Administrator') {
    return null; // Render nothing while redirecting
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Configuración del Sistema" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <div className="mb-4 sm:mb-0">
                    <CardTitle className="font-headline">Gestionar Mesas</CardTitle>
                    <CardDescription>Añade, edita y habilita o deshabilita las sedes o locaciones de trabajo.</CardDescription>
                  </div>
                  <Button onClick={() => handleOpenDialog(null)}>
                    <PlusCircle />
                    Agregar Nueva Mesa
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="max-h-[60vh] overflow-auto">
                  <Table>
                    <TableHeader className="sticky top-0 bg-card/95 backdrop-blur-sm">
                      <TableRow>
                        <TableHead>Nombre de la Mesa</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mesas.map(mesa => (
                        <TableRow key={mesa.id} className={mesa.status === 'inactive' ? 'bg-muted/50 text-muted-foreground' : ''}>
                          <TableCell className="font-medium">{mesa.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                               <Switch
                                checked={mesa.status === 'active'}
                                onCheckedChange={() => handleStatusToggle(mesa.id)}
                                aria-label={`Estado de ${mesa.name}`}
                              />
                              <Badge variant={mesa.status === 'active' ? 'default' : 'secondary'} className={mesa.status === 'active' ? 'bg-green-500' : ''}>
                                {mesa.status === 'active' ? 'Activa' : 'Inactiva'}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(mesa)}>
                              <Edit className="h-4 w-4" />
                              <span className="sr-only">Editar</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Ajustes de Seguridad</CardTitle>
                    <CardDescription>Configura las opciones de seguridad para el inicio de sesión y otras funciones.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className='flex items-center justify-between rounded-lg border p-4'>
                        <div>
                            <h4 className="font-medium flex items-center gap-2"><ShieldCheck />Verificación reCAPTCHA</h4>
                            <p className="text-sm text-muted-foreground">Requerir a los usuarios pasar una prueba de reCAPTCHA al iniciar sesión.</p>
                        </div>
                        <Switch
                            checked={isRecaptchaEnabled}
                            onCheckedChange={handleRecaptchaToggle}
                            aria-label="Toggle reCAPTCHA"
                        />
                    </div>
                     <div className='space-y-4 rounded-lg border p-4'>
                        <h4 className="font-medium">Claves de Google reCAPTCHA</h4>
                        <div className="space-y-2">
                          <Label htmlFor="recaptchaSiteKey">Clave del Sitio (Site Key)</Label>
                          <Input id="recaptchaSiteKey" value={recaptchaSiteKey} onChange={(e) => setRecaptchaSiteKey(e.target.value)} placeholder="Clave pública que se usa en el frontend" />
                           <p className="text-xs text-muted-foreground">
                            Esta clave se debe configurar como la variable de entorno <code className="font-mono bg-muted px-1 py-0.5 rounded-sm">NEXT_PUBLIC_RECAPTCHA_SITE_KEY</code>.
                           </p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="recaptchaSecretKey">Clave Secreta (Secret Key)</Label>
                          <Input id="recaptchaSecretKey" type="password" value={recaptchaSecretKey} onChange={(e) => setRecaptchaSecretKey(e.target.value)} placeholder="Clave secreta para la validación en el backend" />
                           <p className="text-xs text-muted-foreground">
                            Esta clave debe ser guardada de forma segura en tus variables de entorno del servidor.
                           </p>
                        </div>
                        <Button>Guardar Claves</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentMesa ? 'Editar Mesa' : 'Agregar Nueva Mesa'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Nombre
              </Label>
              <Input
                id="name"
                value={mesaName}
                onChange={(e) => setMesaName(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSaveMesa}>Guardar Cambios</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
