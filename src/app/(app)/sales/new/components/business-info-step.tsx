
'use client';

import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Search } from 'lucide-react';

interface BusinessInfoStepProps {
    onRucLookup: () => void;
    isRucLoading: boolean;
}

export function BusinessInfoStep({ onRucLookup, isRucLoading }: BusinessInfoStepProps) {
    const { control } = useFormContext();

    return (
        <div className="space-y-4">
            <h3 className="font-headline text-lg">Información del Negocio</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                <FormField 
                    control={control} 
                    name="ruc" 
                    render={({ field }) => ( 
                        <FormItem> 
                            <FormLabel>RUC</FormLabel> 
                            <div className="flex gap-2">
                                <FormControl>
                                    <Input placeholder="10123456789" {...field} />
                                </FormControl>
                                <Button type="button" onClick={onRucLookup} disabled={isRucLoading} variant="outline" size="icon">
                                    {isRucLoading ? <Loader2 className="animate-spin" /> : <Search />}
                                </Button>
                            </div>
                            <FormMessage /> 
                        </FormItem> 
                    )} 
                />
                <FormField control={control} name="razonSocial" render={({ field }) => ( <FormItem className="lg:col-span-2"> <FormLabel>Razón Social</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={control} name="nombreComercial" render={({ field }) => ( <FormItem> <FormLabel>Nombre Comercial</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={control} name="address" render={({ field }) => ( <FormItem className="md:col-span-2"> <FormLabel>Dirección</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={control} name="reference" render={({ field }) => ( <FormItem> <FormLabel>Referencia (Opcional)</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={control} name="department" render={({ field }) => ( <FormItem> <FormLabel>Departamento</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={control} name="province" render={({ field }) => ( <FormItem> <FormLabel>Provincia</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={control} name="district" render={({ field }) => ( <FormItem> <FormLabel>Distrito</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={control} name="rubro" render={({ field }) => ( <FormItem> <FormLabel>Rubro</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
            </div>
      </div>
    );
}
