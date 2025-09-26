
'use client';

import * as React from 'react';
import { useFormStatus } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDashboard } from '@/app/(app)/layout';
import type { User, UserRole, Mesa} from '@/lib/types';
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
import { useFirestore, useCollection, useMemoFirebase, useAuth } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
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
  deaxCode: z.string().min(1, "El código DEAX es obligatorio."),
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


export function NewUserForm({ onUserAdded }: NewUserFormProps) {
  const { toast } = useToast();
  const { user: currentUser } = useDashboard();
  const auth = useAuth();
  const firestore = useFirestore();

  const [isPending, startTransition] = React.useTransition();


  const [supervisors, setSupervisors] = React.useState<User[]>([]);
  const [activeMesas, setActiveMesas] = React.useState<Mesa[]>([]);
  
  const form = useForm<z.infer<typeof userCreateSchema>>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: {
        name: '',
        email: '',
        role: 'Executive',
        mesa: '',
        status: 'active',
        deaxCode: '',
        supervisorId: 'none',
    },
  });

  const watchedRole = form.watch('role');

  React.useEffect(() => {
    if (!firestore) return;

    const fetchFormData = async () => {
        const usersCollectionRef = collection(firestore, 'users');
        const mesasCollectionRef = collection(firestore, 'mesas');

        const supervisorQuery = query(usersCollectionRef, where('role', 'in', ['Supervisor', 'Coordinator']));
        const mesasQuery = query(mesasCollectionRef, where('status', '==', 'active'));

        try {
            const [supervisorSnapshot, mesasSnapshot] = await Promise.all([
                getDocs(supervisorQuery),
                getDocs(mesasQuery),
            ]);

            const supervisorData = supervisorSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
            setSupervisors(supervisorData);

            const mesasData = mesasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mesa));
            setActiveMesas(mesasData);

        } catch (error) {
            console.error("Error fetching form data:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los datos para el formulario.' });
        }
    };

    fetchFormData();
  }, [firestore, toast]);


  React.useEffect(() => {
    if (watchedRole !== 'Executive' && form.getValues('supervisorId') !== 'none') {
      form.setValue('supervisorId', 'none');
    }
  }, [watchedRole, form]);

  const onSubmit = (values: z.infer<typeof userCreateSchema>) => {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
          if (value) {
            formData.append(key, value as string);
          }
      });
      
      startTransition(async () => {
          // Pass the auth token to the server action
          const idToken = await auth.currentUser?.getIdToken();
          const headers = new Headers();
          if (idToken) {
            headers.append('Authorization', `Bearer ${idToken}`);
          }
          
          // We must manually create a Request object to pass headers
          const request = new Request(window.location.href, {
            method: 'POST',
            headers,
            body: formData,
          });

          const result = await createUserAction(null, request.formData());

          if (result.message) {
              toast({
                title: 'Usuario Creado',
                description: result.message,
              });
              onUserAdded();
              form.reset();
          }
          if (result.error) {
              toast({
                variant: 'destructive',
                title: 'Error al Crear Usuario',
                description: result.error,
              });
          }
      });
  };
  
  if (!currentUser) return null;

  return (
    <Form {...form}>
      <form 
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6 py-4"
      >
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

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
            <FormField
                control={form.control}
                name="deaxCode"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Código DEAX</FormLabel>
                    <FormControl>
                        <Input {...field} placeholder="Ej. DEAX123456" />
                    </FormControl>
                     <FormDescription className='text-xs text-muted-foreground'>El código de vendedor único.</FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>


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
        
        <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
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
