
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { allUsers, allMesas } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import type { User, UserRole} from '@/lib/types';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, Loader2 } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const userCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio.'),
  email: z.string().email("Email inválido."),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres."),
  role: z.custom<UserRole>(),
  mesa: z.string().min(1, "La mesa es obligatoria."),
  status: z.enum(['active', 'inactive']),
});

export default function NewUserPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { user: currentUser } = useDashboard();
  
  const form = useForm<z.infer<typeof userCreateSchema>>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: {
        name: '',
        email: '',
        password: '',
        role: 'Executive',
        mesa: '',
        status: 'active',
    },
  });

  React.useEffect(() => {
    if (currentUser && !['Administrator', 'HR'].includes(currentUser.role)) {
      toast({ variant: 'destructive', title: 'Acceso Denegado' });
      router.push('/dashboard');
    }
  }, [currentUser, router, toast]);

  function onSubmit(values: z.infer<typeof userCreateSchema>) {
    console.log('Creating new user:', values);
    
    const newUser: User = {
        id: `usr_${Date.now()}`,
        avatarUrl: `https://picsum.photos/seed/${Date.now()}/100/100`,
        startDate: new Date().toISOString(),
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
        mesa: values.mesa,
        status: values.status,
    };
    allUsers.push(newUser);

    toast({
      title: 'Usuario Creado',
      description: `El perfil para ${values.name} ha sido creado exitosamente.`,
    });

    router.push('/hr/users');
  }

  const roles: UserRole[] = ['Executive', 'Supervisor', 'Coordinator', 'HR', 'Administrator'];
  const activeMesas = allMesas.filter(m => m.status === 'active');
  
  if (!currentUser || !['Administrator', 'HR'].includes(currentUser.role)) {
    return null; // Render nothing while redirecting
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Agregar Nuevo Usuario" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card className="mx-auto max-w-2xl">
          <CardHeader>
            <CardTitle className="font-headline">Crear un Nuevo Perfil</CardTitle>
            <CardDescription>Completa los detalles para registrar un nuevo usuario en el sistema.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre Completo</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ej. Juana de Arco" />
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
                            <Input type="email" {...field} placeholder="usuario@example.com" />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>Contraseña</FormLabel>
                        <FormControl>
                            <Input type="password" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                   <FormField
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rol</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecciona un rol" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {roles.map(role => (
                                <SelectItem key={role} value={role} disabled={role === 'Administrator' && currentUser.role !== 'Administrator'}>{role}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {currentUser.role !== 'Administrator' && <p className='text-xs text-muted-foreground'>Solo los Administradores pueden asignar el rol de Administrador.</p>}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="mesa"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mesa</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecciona una mesa" />
                              </Trigger>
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
                </div>
                
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Creando Usuario...
                    </>
                  ) : (
                    <>
                      <UserPlus />
                      Crear Usuario
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
