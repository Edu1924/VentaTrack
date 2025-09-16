'use client';

import * as React from 'react';
import { useForm, FormProvider, useWatch, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Send, UploadCloud, FileText } from 'lucide-react';
import type { Sale } from '@/lib/types';
import { user } from '@/lib/data';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const saleSchema = z.object({
    repLegalName: z.string().min(1, "El nombre del representante es obligatorio."),
    email: z.string().email("Email inválido."),
    dni: z.string().length(8, "El DNI debe tener 8 dígitos."),
    phone: z.string().min(9, "El número de celular es obligatorio."),
    ruc: z.string().length(11, "El RUC debe tener 11 dígitos."),
    razonSocial: z.string().min(1, "La razón social es obligatoria."),
    nombreComercial: z.string().min(1, "El nombre comercial es obligatorio."),
    address: z.string().min(1, "La dirección es obligatoria."),
    reference: z.string().min(1, "La referencia es obligatoria."),
    department: z.string().min(1, "El departamento es obligatorio."),
    province: z.string().min(1, "La provincia es obligatoria."),
    district: z.string().min(1, "El distrito es obligatorio."),
    rubro: z.string().min(1, "El rubro es obligatorio."),
    bank: z.string().min(1, "El banco es obligatorio."),
    accountType: z.enum(['ahorro', 'corriente']),
    accountNumber: z.string().min(1, "El número de cuenta es obligatorio."),
    cci: z.string().optional(),
    equipment: z.enum(['culqi-full', 'culqi-mini']),
    equipmentCount: z.coerce.number().int().min(1, "Debe haber al menos 1 equipo."),
    offeredRate: z.coerce.number().min(0, "La tasa no puede ser negativa."),
    price: z.coerce.number().min(0, "El precio no puede ser negativo."),
    paymentType: z.enum(['yape', 'plin', 'transferencia', 'efectivo']),
    depositSchedule: z.enum(['regular', 'fines-de-semana']),
    posSerial: z.string().min(1, "La serie del POS es obligatoria."),
    additionalComments: z.string().optional(),
    photoNegocioUrl: z.any().refine(files => files?.length == 1, "La foto del negocio es requerida.").optional(),
    photoPosUrl: z.any().refine(files => files?.length == 1, "La foto del POS es requerida.").optional(),
    adendaTasaUrl: z.any().optional(),
    adendaCostoCeroUrl: z.any().optional(),
});

function FileUploadButton({ label, fieldName }: { label: string; fieldName: keyof z.infer<typeof saleSchema> }) {
  const { control, setValue, formState: {errors} } = useFormContext();
  const file = useWatch({ control, name: fieldName });

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <Button asChild variant="outline" className="w-full justify-start text-muted-foreground">
          <Label htmlFor={fieldName} className='cursor-pointer'>
            <UploadCloud className="mr-2" />
            {file?.[0]?.name || `Seleccionar archivo...`}
          </Label>
        </Button>
        <Input 
            id={fieldName}
            name={fieldName}
            type="file" 
            className="hidden" 
            onChange={(e) => setValue(fieldName, e.target.files as any)} 
        />
        {file && <FileText className="text-primary" />}
      </div>
      {errors[fieldName] && <p className="text-sm font-medium text-destructive">{errors[fieldName]?.message as string}</p>}
    </div>
  );
}

export default function NewSalePage() {
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof saleSchema>>({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      repLegalName: '',
      email: '',
      dni: '',
      phone: '',
      ruc: '',
      razonSocial: '',
      nombreComercial: '',
      address: '',
      reference: '',
      department: '',
      province: '',
      district: '',
      rubro: '',
      bank: '',
      accountType: 'ahorro',
      accountNumber: '',
      cci: '',
      equipment: 'culqi-full',
      equipmentCount: 1,
      offeredRate: 0,
      price: 0,
      paymentType: 'yape',
      depositSchedule: 'regular',
      posSerial: '',
      additionalComments: '',
    },
  });


  function onSubmit(values: z.infer<typeof saleSchema>) {
    console.log(values);
    toast({
        title: "Venta Registrada Exitosamente",
        description: `La venta para ${values.nombreComercial} ha sido enviada.`,
    });
    form.reset();
  }
  

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Registrar Nueva Venta" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Card className="mx-auto max-w-4xl">
            <CardHeader>
              <CardTitle className="font-headline">Formulario de Venta</CardTitle>
              <CardDescription>Completa todos los campos para registrar una nueva venta.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-4">
                <h3 className="font-headline text-lg">Información del Cliente</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                   <FormField
                        control={form.control}
                        name="repLegalName"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Nombre Rep. Legal</FormLabel>
                            <FormControl>
                                <Input placeholder="Juan Pérez" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <Input type="email" placeholder="cliente@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="dni"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>DNI</FormLabel>
                            <FormControl>
                                <Input placeholder="12345678" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Celular</FormLabel>
                            <FormControl>
                                <Input placeholder="987654321" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
              </div>

               <div className="space-y-4">
                <h3 className="font-headline text-lg">Información del Negocio</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <FormField control={form.control} name="ruc" render={({ field }) => ( <FormItem> <FormLabel>RUC</FormLabel> <FormControl><Input placeholder="10123456789" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="razonSocial" render={({ field }) => ( <FormItem> <FormLabel>Razón Social</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="nombreComercial" render={({ field }) => ( <FormItem> <FormLabel>Nombre Comercial</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="address" render={({ field }) => ( <FormItem className="md:col-span-2"> <FormLabel>Dirección</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="reference" render={({ field }) => ( <FormItem> <FormLabel>Referencia</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="department" render={({ field }) => ( <FormItem> <FormLabel>Departamento</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="province" render={({ field }) => ( <FormItem> <FormLabel>Provincia</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="district" render={({ field }) => ( <FormItem> <FormLabel>Distrito</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="rubro" render={({ field }) => ( <FormItem> <FormLabel>Rubro</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                </div>
              </div>

               <div className="space-y-4">
                <h3 className="font-headline text-lg">Información Bancaria</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <FormField
                      control={form.control}
                      name="bank"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Banco</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecciona un banco" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="BCP">BCP</SelectItem>
                              <SelectItem value="Interbank">Interbank</SelectItem>
                              <SelectItem value="BBVA">BBVA</SelectItem>
                              <SelectItem value="Scotiabank">Scotiabank</SelectItem>
                              <SelectItem value="Otro">Otro</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="accountType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo de Cuenta</FormLabel>
                           <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecciona tipo" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="ahorro">Ahorro</SelectItem>
                              <SelectItem value="corriente">Corriente</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField control={form.control} name="accountNumber" render={({ field }) => ( <FormItem> <FormLabel>N° de Cuenta</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="cci" render={({ field }) => ( <FormItem> <FormLabel>CCI (Opcional)</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-headline text-lg">Detalles de la Venta</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                     <FormField
                       control={form.control}
                       name="equipment"
                       render={({ field }) => (
                         <FormItem>
                           <FormLabel>Equipo</FormLabel>
                           <Select onValueChange={field.onChange} value={field.value}>
                             <FormControl>
                               <SelectTrigger>
                                 <SelectValue placeholder="Selecciona equipo" />
                               </SelectTrigger>
                             </FormControl>
                             <SelectContent>
                               <SelectItem value="culqi-full">Culqi Full</SelectItem>
                               <SelectItem value="culqi-mini">Culqi Mini</SelectItem>
                             </SelectContent>
                           </Select>
                           <FormMessage />
                         </FormItem>
                       )}
                     />
                     <FormField control={form.control} name="equipmentCount" render={({ field }) => ( <FormItem> <FormLabel>Cantidad</FormLabel> <FormControl><Input type="number" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                     <FormField control={form.control} name="offeredRate" render={({ field }) => ( <FormItem> <FormLabel>Tasa Ofrecida (%)</FormLabel> <FormControl><Input type="number" step="0.01" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                     <FormField control={form.control} name="price" render={({ field }) => ( <FormItem> <FormLabel>Precio (S/)</FormLabel> <FormControl><Input type="number" step="0.01" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                     <FormField
                       control={form.control}
                       name="paymentType"
                       render={({ field }) => (
                         <FormItem>
                           <FormLabel>Tipo de Pago</FormLabel>
                           <Select onValueChange={field.onChange} value={field.value}>
                             <FormControl>
                               <SelectTrigger>
                                 <SelectValue placeholder="Selecciona tipo de pago" />
                               </SelectTrigger>
                             </FormControl>
                             <SelectContent>
                               <SelectItem value="yape">Yape</SelectItem>
                               <SelectItem value="plin">Plin</SelectItem>
                               <SelectItem value="transferencia">Transferencia</SelectItem>
                               <SelectItem value="efectivo">Efectivo</SelectItem>
                             </SelectContent>
                           </Select>
                           <FormMessage />
                         </FormItem>
                       )}
                     />
                    <FormField
                      control={form.control}
                      name="depositSchedule"
                      render={({ field }) => {
                        const selectedBank = form.watch('bank');
                        return (
                          <FormItem>
                            <FormLabel>Tipo de Depósito</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecciona el tipo de depósito" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="regular">Regular (L-V)</SelectItem>
                                <SelectItem
                                  value="fines-de-semana"
                                  disabled={selectedBank !== 'BCP'}
                                >
                                  Fines de semana y feriados (Solo BCP)
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />
                     <FormField control={form.control} name="posSerial" render={({ field }) => ( <FormItem> <FormLabel>Serie del POS</FormLabel> <FormControl><Input placeholder="Últimos 4 dígitos" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                </div>
              </div>

               <div className="space-y-4">
                <h3 className="font-headline text-lg">Archivos Adjuntos</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FileUploadButton label="Foto del Negocio" fieldName="photoNegocioUrl" />
                    <FileUploadButton label="Foto del POS" fieldName="photoPosUrl" />
                    <FileUploadButton label="Adenda Tasa (Opcional)" fieldName="adendaTasaUrl" />
                    <FileUploadButton label="Adenda Costo Cero (Opcional)" fieldName="adendaCostoCeroUrl" />
                </div>
              </div>

              <div className="space-y-2">
                <FormField control={form.control} name="additionalComments" render={({ field }) => ( <FormItem> <FormLabel>Comentarios Adicionales</FormLabel> <FormControl><Textarea {...field} /></FormControl> <FormMessage /> </FormItem> )} />
              </div>

              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Enviando...' : 'Registrar Venta'}
                <Send />
              </Button>
            </CardContent>
          </Card>
          </form>
          </FormProvider>
      </main>
    </div>
  );
}
