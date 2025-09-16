
'use client';

import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

export function ClientInfoStep() {
    const { control } = useFormContext();

    return (
        <div className="space-y-4">
            <h3 className="font-headline text-lg">Información del Cliente</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                <FormField
                    control={control}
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
                    control={control}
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
                    control={control}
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
                    control={control}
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
    );
}
