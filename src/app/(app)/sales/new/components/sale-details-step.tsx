'use client';

import * as React from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { UploadCloud, FileText } from 'lucide-react';
import type { z } from 'zod';
import type { saleSchema } from '../page'; // Assuming the schema is exported from the page

function FileUploadButton({ label, fieldName, isRequired }: { label: string; fieldName: any, isRequired?: boolean }) {
    const { control, setValue, formState: { errors } } = useFormContext();
    const file = useWatch({ control, name: fieldName });
  
    return (
      <div className="space-y-2">
        <Label className={isRequired ? "after:content-['*'] after:ml-0.5 after:text-red-500" : ""}>{label}</Label>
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
              onChange={(e) => {
                setValue(fieldName, e.target.files, { shouldValidate: true })
                // Manually clear error if a file is selected
                if(e.target.files && e.target.files.length > 0) {
                    setValue(fieldName, e.target.files, { shouldValidate: true });
                }
              }} 
          />
          {file && file.length > 0 && <FileText className="text-primary" />}
        </div>
        {(errors as any)[fieldName] && <p className="text-sm font-medium text-destructive">{(errors as any)[fieldName]?.message as string}</p>}
      </div>
    );
}

export function SaleDetailsStep() {
    const { control, watch } = useFormContext();
    const selectedBank = watch('bank');

    return (
        <div className="space-y-8">
            <div className="space-y-4">
                <h3 className="font-headline text-lg">Detalles de la Venta</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                     <FormField
                       control={control}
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
                     <FormField control={control} name="equipmentCount" render={({ field }) => ( <FormItem> <FormLabel>Cantidad</FormLabel> <FormControl><Input type="number" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                     <FormField control={control} name="offeredRate" render={({ field }) => ( <FormItem> <FormLabel>Tasa Ofrecida (%)</FormLabel> <FormControl><Input type="number" step="0.01" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                     <FormField control={control} name="price" render={({ field }) => ( <FormItem> <FormLabel>Precio (S/)</FormLabel> <FormControl><Input type="number" step="0.01" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                     <FormField
                       control={control}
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
                      control={control}
                      name="depositSchedule"
                      render={({ field }) => (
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
                      )}
                    />
                     <FormField control={control} name="posSerial" render={({ field }) => ( <FormItem> <FormLabel>Serie del POS</FormLabel> <FormControl><Input placeholder="Últimos 4 dígitos" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                </div>
              </div>

               <div className="space-y-4">
                <h3 className="font-headline text-lg">Archivos Adjuntos</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FileUploadButton label="Foto del Negocio" fieldName="photoNegocioUrl" isRequired />
                    <FileUploadButton label="Foto del POS" fieldName="photoPosUrl" isRequired />
                    <FileUploadButton label="Adenda Tasa (Opcional)" fieldName="adendaTasaUrl" />
                    <FileUploadButton label="Adenda Costo Cero (Opcional)" fieldName="adendaCostoCeroUrl" />
                </div>
              </div>

              <div className="space-y-2">
                <FormField control={control} name="additionalComments" render={({ field }) => ( <FormItem> <FormLabel>Comentarios Adicionales</FormLabel> <FormControl><Textarea {...field} /></FormControl> <FormMessage /> </FormItem> )} />
              </div>
        </div>
    );
}
