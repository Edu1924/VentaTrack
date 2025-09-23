
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { allUsers as initialUsers } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import type { User, UserRole } from '@/lib/types';
import { es } from 'date-fns/locale';
import { MoreHorizontal, UserPlus, UserX, UserCheck, Pencil, UserSearch, Upload, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatInTimeZone } from 'date-fns-tz';
import { NewUserForm } from './components/new-user-form';
import { ImportUsersForm } from './components/import-users-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export default function HrUsersPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user: currentUser } = useDashboard();
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  
  useEffect(() => {
    if (!currentUser) return;
    const allowedRoles: UserRole[] = ['HR', 'Administrator'];
    if (!allowedRoles.includes(currentUser.role)) {
      router.push('/dashboard');
    }
  }, [currentUser, router]);

  const canEdit = (user: User) => {
      if (!currentUser) return false;
      if (currentUser.role === 'Administrator') return true;
      if (currentUser.role === 'HR' && user.role !== 'Administrator') return true;
      return false;
  }
  
  const canCreate = currentUser && ['Administrator', 'HR'].includes(currentUser.role);
  const canImport = currentUser && currentUser.role === 'Administrator';

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case 'Administrator': return 'destructive';
      case 'HR': return 'default';
      case 'Coordinator': return 'default';
      case 'Supervisor': return 'secondary';
      case 'Executive': return 'outline';
      default: return 'outline';
    }
  };

  const handleStatusToggle = (userId: string | undefined) => {
    if (!userId) return;
    setUsers(users.map(u => {
        if (u.id === userId) {
            const newStatus = u.status === 'active' ? 'inactive' : 'active';
            toast({
                title: `Usuario ${newStatus === 'active' ? 'Habilitado' : 'Deshabilitado'}`,
                description: `${u.name} ha sido ${newStatus === 'active' ? 'habilitado' : 'deshabilitado'}.`,
            });
            return { ...u, status: newStatus };
        }
        return u;
    }));
  };
  
  const handleUserAdded = (newUser: User) => {
    setUsers(prevUsers => [newUser, ...prevUsers]);
    setIsNewUserDialogOpen(false);
  };
  
  const handleUsersImported = (newUsers: User[]) => {
    setUsers(prevUsers => [...newUsers, ...prevUsers]);
    setIsImportDialogOpen(false);
  };

  if (!currentUser) {
    return null; // or a loading skeleton
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Gestión de Personal" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card>
          <CardHeader>
             <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div className='mb-4 sm:mb-0'>
                    <CardTitle className="font-headline">Lista de Personal</CardTitle>
                    <CardDescription>Directorio de todos los usuarios del sistema. Haz clic en un usuario para ver su perfil detallado.</CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  { canImport && (
                      <Button onClick={() => setIsImportDialogOpen(true)} variant="outline">
                        <Upload />
                        Importar Usuarios (CSV)
                      </Button>
                  )}
                  { canCreate && (
                      <Button onClick={() => setIsNewUserDialogOpen(true)}>
                        <UserPlus />
                        Agregar Nuevo Usuario
                      </Button>
                  )}
                </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="max-h-[70vh] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card/95 backdrop-blur-sm">
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Mesa</TableHead>
                    <TableHead>Fecha de Ingreso</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.email} className={`${u.status === 'inactive' ? 'bg-muted/50 text-muted-foreground' : ''} cursor-pointer`} onClick={() => router.push(`/hr/users/${u.id}`)}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={u.avatarUrl} alt={u.name} data-ai-hint="person portrait" />
                            <AvatarFallback>{u.name.substring(0, 2)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{u.name}</p>
                            <p className="text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </div>
                      </TableCell>
                       <TableCell>
                        <Badge variant={getRoleBadgeVariant(u.role)}>{u.role}</Badge>
                      </TableCell>
                       <TableCell>
                        <Badge variant={u.status === 'active' ? 'default' : 'secondary'} className={u.status === 'active' ? 'bg-green-500 hover:bg-green-600' : ''}>
                          {u.status === 'active' ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </TableCell>
                      <TableCell>{u.mesa || 'N/A'}</TableCell>
                      <TableCell>
                        {u.startDate ? formatInTimeZone(u.startDate, 'UTC', 'dd/MM/yyyy', { locale: es }) : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0" disabled={!canEdit(u) || !u.id}>
                                <span className="sr-only">Abrir menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                               <DropdownMenuItem asChild>
                                <Link href={`/hr/users/${u.id}`}>
                                  <UserSearch /> Ver Perfil
                                </Link>
                              </DropdownMenuItem>
                               <DropdownMenuItem asChild>
                                <Link href={`/hr/users/${u.id}/edit`}>
                                  <Pencil /> Editar Usuario
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                               <DropdownMenuItem onClick={() => handleStatusToggle(u.id)}>
                                {u.status === 'active' ? <UserX /> : <UserCheck />}
                                {u.status === 'active' ? 'Deshabilitar' : 'Habilitar'}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Dialog open={isNewUserDialogOpen} onOpenChange={setIsNewUserDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline">Crear un Nuevo Perfil</DialogTitle>
            <DialogDescription>Completa los detalles para registrar un nuevo usuario en el sistema.</DialogDescription>
          </DialogHeader>
          <NewUserForm onUserAdded={handleUserAdded} />
        </DialogContent>
      </Dialog>
      
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline">Importar Usuarios desde CSV</DialogTitle>
            <DialogDescription>Sube un archivo CSV con las columnas requeridas para añadir usuarios masivamente.</DialogDescription>
          </DialogHeader>
          <ImportUsersForm onUsersImported={handleUsersImported} allCurrentUsers={users} />
        </DialogContent>
      </Dialog>

    </div>
  );
}

    
