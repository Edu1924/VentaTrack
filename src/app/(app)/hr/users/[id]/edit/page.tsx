
'use client';

import * as React from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { allUsers, allMesas } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import type { UserRole } from '@/lib/types';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Save } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';

export async function generateStaticParams() {
  return allUsers.map((user) => ({
    id: user.id,
  }));
}

const roles = ['Executive', 'Supervisor', 'Coordinator', 'HR', 'Administrator'] as const;

const userEditSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio.'),
  email: z.string().email("Email inválido."),
  role: z.enum(roles),
  mesa: z.string().min(1, "La mesa es obligatoria."),
  supervisorId: z.string().optional(),
}).refine(data => {
    if (data.role === 'Executive') {
        return !!data.supervisorId && data.supervisorId !== 'none';
    }
    return true;
}, {
    message: 'Se debe asignar un supervisor a los ejecutivos.',
    path: ['supervisorId'],
});


export default function EditUserPage() {
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const { user: currentUser } = useDashboard();
  const userId = params.id as string;
  
  const userToEdit = React.useMemo(() => allUsers.find(u => u.id === userId), [userId]);

  const form = useForm<z.infer<typeof userEditSchema>>({
    resolver: zodResolver(userEditSchema),
    defaultValues: userToEdit ? {
        name: userToEdit.name,
        email: userToEdit.email,
        role: userToEdit.role,
        mesa: userToEdit.mesa || '',
        supervisorId: userToEdit.supervisorId || 'none',
    } : {},
  });

  const watchedRole = form.watch('role');
  
  React.useEffect(() => {
    if (!currentUser) return;
    if (!userToEdit) {
      notFound();
      return;
    }
    
    // Check permissions
    const canEdit = (currentUser.role === 'Administrator') || (currentUser.role === 'HR' && userToEdit?.role !== 'Administrator');
    if (!canEdit) {
        toast({ variant: 'destructive', title: 'Acceso Denegado', description: 'No tienes permiso para editar este usuario.' });
        router.push('/hr/users');
        return;
    }

    // Reset form with user data when it's found
    form.reset({
        name: userToEdit.name,
        email: userToEdit.email,
        role: userToEdit.role,
        mesa: userToEdit.mesa || '',
        supervisorId: userToEdit.supervisorId || 'none',
    });
  }, [userToEdit, currentUser, router, toast, form, userId]);

  const supervisors = React.useMemo(() => allUsers.filter(u => u.role === 'Supervisor' || u.role === 'Coordinator'), []);
  const activeMesas = React.useMemo(() => allMesas.filter(m => m.status === 'active'), []);

  React.useEffect(() => {
    if (watchedRole !== 'Executive' && form.getValues('supervisorId') !== 'none') {
      form.setValue('supervisorId', 'none');
    }
  }, [watchedRole, form]);

  function onSubmit(data: z.infer<typeof userEditSchema>) {
    console.log('Updating user:', userId, data);
    
    const userIndex = allUsers.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
        const finalData = { 
            ...data, 
            supervisorId: data.role === 'Executive' ? data.supervisorId : undefined 
        };
        
        allUsers[userIndex] = { ...allUsers[userIndex], ...finalData };
    }

    toast({
      title: 'Usuario Actualizado',
      description: `El perfil de ${data.name} ha sido guardado.`,
    });
    router.push('/hr/users');
  }
  
  if (!userToEdit || !currentUser) {
    return null; // Render nothing while redirecting or loading
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Editar Usuario" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card className="mx-auto max-w-2xl">
          <CardHeader>
            <CardTitle className="font-headline">Editando a {userToEdit.name}</CardTitle>
            <CardDescription>Ajusta los detalles del perfil del usuario.</CardDescription>
          </CardHeader>
          <CardContent>
            <FormProvider {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre Completo</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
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
                          <Select onValueChange={field.onChange} defaultValue={field.value} disabled={currentUser.role !== 'Administrator'}>
                            <FormControl>
                              <SelectTrigger><SelectValue placeholder="Selecciona un rol" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {roles.map(role => (<SelectItem key={role} value={role}>{role}</SelectItem>))}
                            </SelectContent>
                          </Select>
                          {currentUser.role !== 'Administrator' && <FormDescription>Solo los administradores pueden cambiar roles.</FormDescription>}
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
                              <SelectTrigger><SelectValue placeholder="Selecciona una mesa" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                               {activeMesas.map(mesa => (<SelectItem key={mesa.id} value={mesa.name}>{mesa.name}</SelectItem>))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>

                {watchedRole === 'Executive' && (
                  <FormField
                    control={form.control}
                    name="supervisorId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Supervisor Asignado</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || 'none'}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Asignar un supervisor..." /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="none">Sin Supervisor</SelectItem>
                            {supervisors.map(s => (<SelectItem key={s.id} value={s.id!}>{s.name}</SelectItem>))}
                          </SelectContent>
                        </Select>
                        <FormDescription>Asigna este ejecutivo a un equipo.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl><Input {...field} disabled={currentUser.role !== 'Administrator'} /></FormControl>
                        {currentUser.role !== 'Administrator' && <FormDescription>El email solo puede ser modificado por un Administrador.</FormDescription>}
                        <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  <Save />
                  {form.formState.isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
                </Button>
              </form>
            </FormProvider>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

    

    