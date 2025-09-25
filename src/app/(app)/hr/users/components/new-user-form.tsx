'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { allUsers, allMesas } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import type { User, UserRole} from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, Loader2 } from 'lucide-react';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

interface NewUserFormProps {
    onUserAdded: (user: User) => void;
}

const roles: readonly [UserRole, ...UserRole[]] = ['Executive', 'Supervisor', 'Coordinator', 'HR', 'Administrator'];

const userCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio.'),
  email: z.string().email("Email inválido.").refine(email => !allUsers.some(u => u.email === email), {
    message: "Este email ya está en uso."
  }),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres."),
  role: z.enum(roles),
  mesa: z.string().min(1, "La mesa es obligatoria."),
  status: z.enum(['active', 'inactive']),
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


export function NewUserForm({ onUserAdded }: NewUserFormProps) {
  const { toast } = useToast();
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
        supervisorId: 'none',
    },
  });

  const watchedRole = form.watch('role');

  const supervisors = React.useMemo(() => allUsers.filter(u => u.role === 'Supervisor' || u.role === 'Coordinator'), []);
  const activeMesas = React.useMemo(() => allMesas.filter(m => m.status === 'active'), []);

  React.useEffect(() => {
    if (watchedRole !== 'Executive') {
      form.setValue('supervisorId', 'none');
    }
  }, [watchedRole, form]);

  function onSubmit(values: z.infer<typeof userCreateSchema>) {
    console.log('Creating new user:', values);
    
    const newUser: User = {
        id: `usr_${Date.now()}`,
        avatarUrl: `https://picsum.photos/seed/${values.email}/100/100`,
        startDate: new Date().toISOString(),
        deaxCode: `DEAX${Date.now().toString().slice(-8)}`,
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
        mesa: values.mesa,
        status: values.status,
        supervisorId: values.role === 'Executive' ? values.supervisorId : undefined,
    };
    
    allUsers.unshift(newUser);
    onUserAdded(newUser);

    toast({
      title: 'Usuario Creado',
      description: `El perfil para ${values.name} ha sido creado exitosamente.`,
    });
    form.reset();
  }
  
  if (!currentUser) return null;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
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
                  {currentUser.role !== 'Administrator' && <FormDescription className='text-xs text-muted-foreground'>Solo los Administradores pueden asignar el rol de Administrador.</FormDescription>}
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
                    {supervisors.map(s => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}
                  </SelectContent>
                </Select>
                <FormDescription>Asigna este ejecutivo a un equipo.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        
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
  );
}
