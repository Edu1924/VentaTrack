
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { allMesas, posDevices } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import type { PosDevice } from '@/lib/types';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Loader2 } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const posDeviceSchema = z.object({
  num_serie: z.string().min(1, 'El número de serie es obligatorio.'),
  producto: z.enum(['CULQIFULL', 'CULQIMINI']),
  mesa: z.string().min(1, "La mesa es obligatoria."),
  oferta: z.coerce.number().min(0, "La oferta debe ser un número positivo."),
});

export default function NewInventoryPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { user: currentUser } = useDashboard();
  
  React.useEffect(() => {
    if (currentUser && currentUser.role !== 'Administrator') {
      toast({ variant: 'destructive', title: 'Acceso Denegado' });
      router.push('/inventory');
    }
  }, [currentUser, router, toast]);


  const form = useForm<z.infer<typeof posDeviceSchema>>({
    resolver: zodResolver(posDeviceSchema),
    defaultValues: {
        num_serie: '',
        producto: 'CULQIFULL',
        mesa: 'Lima', // Default to central location
        oferta: 0,
    },
  });

  function onSubmit(values: z.infer<typeof posDeviceSchema>) {
    
    // Check for duplicate serial number
    if (posDevices.some(device => device.num_serie === values.num_serie)) {
        form.setError('num_serie', {
            type: 'manual',
            message: 'Este número de serie ya existe en el inventario.',
        });
        toast({
            variant: 'destructive',
            title: 'Error de Duplicado',
            description: 'El número de serie ingresado ya está registrado.',
        });
        return;
    }

    console.log('Registering new POS device:', values);
    
    const newDevice: PosDevice = {
        id_merchant: `unassigned_${Date.now()}`,
        nbr_comercial: '',
        gpv_m0: 0, trx_m0: 0,
        gpv_m1: 0, trx_m1: 0,
        gpv_m2: 0, trx_m2: 0,
        gpv_m3: 0, trx_m3: 0,
        assignmentStatus: 'Unassigned',
        ...values
    };
    posDevices.unshift(newDevice); // Add to the beginning of the list

    toast({
      title: 'Dispositivo Registrado',
      description: `El POS con serie ${values.num_serie} ha sido agregado al inventario de ${values.mesa}.`,
    });

    router.push('/inventory');
  }

  const activeMesas = allMesas.filter(m => m.status === 'active');
  
  if (!currentUser || currentUser.role !== 'Administrator') {
    return null; // Render nothing while redirecting
  }


  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Registrar Nuevo Inventario" />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <Card className="mx-auto max-w-2xl">
          <CardHeader>
            <CardTitle className="font-headline">Registrar Dispositivo POS</CardTitle>
            <CardDescription>Completa los detalles para añadir un nuevo dispositivo al inventario general.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="num_serie"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Número de Serie</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="P3C..." />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                   <FormField
                      control={form.control}
                      name="producto"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Producto</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecciona un producto" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                               <SelectItem value="CULQIFULL">Culqi Full</SelectItem>
                               <SelectItem value="CULQIMINI">Culqi Mini</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="mesa"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mesa / Sede de Almacenamiento</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecciona una mesa" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                               {activeMesas.map(mesa => (
                                <SelectItem key={mesa.id} value={mesa.name}>{mesa.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="oferta"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Oferta (Precio / Plan)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} placeholder="Ej. 59" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>
                
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? <Loader2 className="animate-spin" /> : <PlusCircle />}
                    {form.formState.isSubmitting ? 'Registrando...' : 'Registrar Dispositivo'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
