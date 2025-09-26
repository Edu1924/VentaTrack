
'use client';

import * as React from 'react';
import { useActionState, useFormStatus } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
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
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { createUserAction } from '@/app/actions/user-actions';

interface NewUserFormProps {
    onUserAdded: () => void;
}

const roles: readonly [UserRole, ...UserRole[]] = ['Executive', 'Supervisor', 'Coordinator', 'HR', 'Administrator'];

const userCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio.'),
  email: z.string().email("Email inválido."),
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

const initialState = {
  message: '',
  error: '',
  fieldErrors: {},
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" className="w-full" disabled={pending}>
            {pending ? (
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
    )
}

export function NewUserForm({ onUserAdded }: NewUserFormProps) {
  const { toast } = useToast();
  const { user: currentUser } = useDashboard();
  const firestore = useFirestore();

  const [state, formAction] = useActionState(createUserAction, initialState);

  const usersCollectionRef = React.useMemo(() => firestore ? collection(firestore, 'users') : null, [firestore]);
  const { data: allUsers = [] } = useCollection(useMemoFirebase(() => usersCollectionRef, [usersCollectionRef]));
  
  const form = useForm<z.infer<typeof userCreateSchema>>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: {
        name: '',
        email: '',
        role: 'Executive',
        mesa: '',
        status: 'active',
        supervisorId: 'none',
    },
  });

  const watchedRole = form.watch('role');

  const supervisors = React.useMemo(() => allUsers.filter((u: User) => u.role === 'Supervisor' || u.role === 'Coordinator'), [allUsers]);
  const activeMesas = React.useMemo(() => [...new Set(allUsers.map((u: User) => u.mesa).filter(Boolean))], [allUsers]);

  React.useEffect(() => {
    if (watchedRole !== 'Executive' && form.getValues('supervisorId') !== 'none') {
      form.setValue('supervisorId', 'none');
    }
  }, [watchedRole, form]);

  React.useEffect(() => {
    if (state.message) {
      toast({
        title: 'Usuario Creado',
        description: state.message,
      });
      onUserAdded();
      form.reset();
    }
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Error al Crear Usuario',
        description: state.error,
      });
    }
  }, [state, toast, onUserAdded, form]);
  
  if (!currentUser) return null;

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-6 py-4">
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
                 <FormDescription className='text-xs text-muted-foreground'>La contraseña por defecto será 'password123'.</FormDescription>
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
                       {(activeMesas as string[]).map(mesa => (
                        <SelectItem key={mesa} value={mesa}>{mesa}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>

         <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
            <FormItem className="hidden">
                <FormControl>
                <Input {...field} />
                </FormControl>
            </FormItem>
            )}
        />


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
        
        <SubmitButton />
      </form>
    </Form>
  );
}
