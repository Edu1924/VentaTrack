
'use client';

import * as React from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDashboard } from '@/app/(app)/layout';
import type { UserRole, User } from '@/lib/types';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Save, Loader2, KeyRound } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, updateDoc, query, where, getDocs } from 'firebase/firestore';
import { Separator } from '@/components/ui/separator';
import { resetPasswordAction } from '@/app/actions/user-actions';

const roles: readonly [UserRole, ...UserRole[]] = ['Executive', 'Supervisor', 'Coordinator', 'HR', 'Administrator'];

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

function PasswordResetForm({ userId }: { userId: string }) {
    const { toast } = useToast();
    const [newPassword, setNewPassword] = React.useState('');
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const handleReset = async () => {
        setIsSubmitting(true);
        const formData = new FormData();
        formData.append('userId', userId);
        formData.append('newPassword', newPassword);

        const result = await resetPasswordAction(null, formData);

        if (result.message) {
            toast({ title: 'Éxito', description: result.message });
            setNewPassword('');
        }
        if (result.error) {
            toast({ variant: 'destructive', title: 'Error', description: result.error });
        }
        setIsSubmitting(false);
    };

    return (
        <div className="space-y-4 rounded-lg border border-dashed border-destructive/50 p-4">
            <h3 className="font-semibold flex items-center gap-2">
                <KeyRound className="text-destructive"/>
                Restablecer Contraseña
            </h3>
            <div className="flex items-center gap-2">
                <Input 
                    type="password" 
                    placeholder="Nueva contraseña..." 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                />
                <Button onClick={handleReset} variant="destructive" disabled={isSubmitting || newPassword.length < 6}>
                    {isSubmitting && <Loader2 className="animate-spin" />}
                    Restablecer
                </Button>
            </div>
            <p className="text-xs text-muted-foreground">La contraseña debe tener al menos 6 caracteres. Esta acción es irreversible.</p>
        </div>
    );
}

export default function EditUserPage() {
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const { user: currentUser } = useDashboard();
  const userId = params.id as string;
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'users', userId) : null, [firestore, userId]);
  const { data: userToEdit, isLoading: isUserLoading } = useDoc<User>(userDocRef);

  const [allUsers, setAllUsers] = React.useState<User[]>([]);
  
  React.useEffect(() => {
    if (!firestore) return;
    const usersCollectionRef = collection(firestore, 'users');
    getDocs(query(usersCollectionRef)).then(snap => {
      setAllUsers(snap.docs.map(d => ({id: d.id, ...d.data()} as User)))
    })
  }, [firestore]);

  const form = useForm<z.infer<typeof userEditSchema>>({
    resolver: zodResolver(userEditSchema),
    defaultValues: {
        name: '', email: '', role: 'Executive', mesa: '', supervisorId: 'none'
    },
  });

  const watchedRole = form.watch('role');
  
  React.useEffect(() => {
    if (userToEdit) {
      // Check permissions
      const canEdit = (currentUser?.role === 'Administrator') || (currentUser?.role === 'HR' && userToEdit?.role !== 'Administrator');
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
    }
  }, [userToEdit, currentUser, router, toast, form]);

  const supervisors = React.useMemo(() => allUsers.filter(u => u.role === 'Supervisor' || u.role === 'Coordinator'), [allUsers]);
  const activeMesas = React.useMemo(() => [...new Set(allUsers.map(u => u.mesa).filter(Boolean))], [allUsers]);

  React.useEffect(() => {
    if (watchedRole !== 'Executive' && form.getValues('supervisorId') !== 'none') {
      form.setValue('supervisorId', 'none');
    }
  }, [watchedRole, form]);

  async function onSubmit(data: z.infer<typeof userEditSchema>) {
    if (!userDocRef) {
      toast({ variant: 'destructive', title: 'Error', description: 'Referencia de base de datos no encontrada.' });
      return;
    }
    
    const finalData = { 
        ...data, 
        supervisorId: data.role === 'Executive' ? data.supervisorId : '' 
    };

    try {
        await updateDoc(userDocRef, finalData);
        toast({
          title: 'Usuario Actualizado',
          description: `El perfil de ${data.name} ha sido guardado.`,
        });
        router.push('/hr/users');
    } catch (error) {
        console.error("Error updating user:", error);
        toast({ variant: 'destructive', title: 'Error al Guardar', description: 'No se pudo actualizar el perfil.' });
    }
  }
  
  if (isUserLoading || !currentUser) {
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Editar Usuario" />
            <div className="flex-1 p-6"><Loader2 className="mx-auto animate-spin" /></div>
        </div>
    );
  }

  if (!userToEdit) {
      notFound();
      return null;
  }
  
  const canResetPassword = currentUser.role === 'Administrator' && currentUser.id !== userId;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Editar Usuario" />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <Card className="mx-auto max-w-2xl">
          <CardHeader>
            <CardTitle className="font-headline">Editando a {userToEdit.name}</CardTitle>
            <CardDescription>Ajusta los detalles del perfil y la configuración de seguridad del usuario.</CardDescription>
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
                               {(activeMesas as string[]).map(mesa => (<SelectItem key={mesa} value={mesa}>{mesa}</SelectItem>))}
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
                
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl><Input {...field} disabled /></FormControl>
                        <FormDescription>El email no se puede modificar.</FormDescription>
                        <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  <Save />
                  {form.formState.isSubmitting ? 'Guardando...' : 'Guardar Cambios de Perfil'}
                </Button>
              </form>
            </Form>
            
            {canResetPassword && (
                <>
                    <Separator className="my-8" />
                    <PasswordResetForm userId={userId} />
                </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

