
'use client';
import { useState, useEffect, useMemo } from 'react';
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
import { useDashboard } from '@/app/(app)/layout';
import type { User, UserRole } from '@/lib/types';
import { es } from 'date-fns/locale';
import { MoreHorizontal, UserPlus, UserX, UserCheck, Pencil, UserSearch, Upload, Users, Filter } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatInTimeZone } from 'date-fns-tz';
import { NewUserForm } from './components/new-user-form';
import { ImportUsersForm } from './components/import-users-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, updateDoc, query, getDocs, where } from 'firebase/firestore';

const roles: UserRole[] = ['Executive', 'Supervisor', 'Coordinator', 'HR', 'Administrator'];

export default function HrUsersPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user: currentUser } = useDashboard();
  const firestore = useFirestore();

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

  // State for filters
  const [roleFilter, setRoleFilter] = useState('all');
  const [mesaFilter, setMesaFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  useEffect(() => {
    if (currentUser === null) {
        return; 
    }

    const allowedRoles: UserRole[] = ['HR', 'Administrator'];
    if (!currentUser || !allowedRoles.includes(currentUser.role)) {
      router.push('/dashboard');
    }
  }, [currentUser, router]);

  useEffect(() => {
    if (!firestore) return;
    setIsLoading(true);

    const usersCollectionRef = collection(firestore, 'users');
    const q = query(usersCollectionRef); // Admins/HR can see all users

    getDocs(q).then(snapshot => {
        const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
        setUsers(usersData);
    }).catch(error => {
        console.error("Error fetching users:", error);
        toast({ variant: 'destructive', title: "Error", description: "No se pudieron cargar los usuarios."});
    }).finally(() => {
        setIsLoading(false);
    });

  }, [firestore, toast, isNewUserDialogOpen]); // Re-fetch when a new user might have been added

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

  const handleStatusToggle = async (userId: string | undefined, currentStatus: 'active' | 'inactive') => {
    if (!userId || !firestore) return;
    const userDocRef = doc(firestore, 'users', userId);
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await updateDoc(userDocRef, { status: newStatus });
      setUsers(prevUsers => prevUsers.map(u => u.id === userId ? { ...u, status: newStatus } : u));
      toast({
        title: `Usuario ${currentStatus === 'active' ? 'Deshabilitado' : 'Habilitado'}`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error al cambiar estado',
      });
    }
  };
  
  const allMesas = useMemo(() => {
    if (!users) return [];
    return [...new Set(users.map(u => u.mesa).filter(Boolean))] as string[];
  }, [users]);


  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter(user => {
      const roleMatch = roleFilter === 'all' || user.role === roleFilter;
      const mesaMatch = mesaFilter === 'all' || user.mesa === mesaFilter;
      const statusMatch = statusFilter === 'all' || user.status === statusFilter;
      return roleMatch && mesaMatch && statusMatch;
    });
  }, [users, roleFilter, mesaFilter, statusFilter]);

  const userCounts = useMemo(() => {
    if (!users) return { totalUsers: 0, totalExecutives: 0, executivesByMesa: [] };
    const totalUsers = users.length;
    const totalExecutives = users.filter(u => u.role === 'Executive').length;
    const executivesByMesa = allMesas
        .map(mesa => ({
            name: mesa,
            count: users.filter(u => u.role === 'Executive' && u.mesa === mesa).length
        }))
        .filter(m => m.count > 0);

    return { totalUsers, totalExecutives, executivesByMesa };
  }, [users, allMesas]);


  if (!currentUser) {
    return null; // or a loading skeleton
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Gestión de Personal" />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Estadísticas del Equipo</CardTitle>
                <CardDescription>Recuento general del personal y ejecutivos por mesa.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total de Usuarios</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{userCounts.totalUsers}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total de Ejecutivos</CardTitle>
                         <Users className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{userCounts.totalExecutives}</div>
                    </CardContent>
                </Card>
                 <Card className="sm:col-span-2 lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Ejecutivos por Mesa</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-x-4 gap-y-1">
                        {userCounts.executivesByMesa.length > 0 ? userCounts.executivesByMesa.map(mesa => (
                            <div key={mesa.name} className="text-sm text-muted-foreground">
                                <span className="font-semibold text-foreground">{mesa.name}:</span> {mesa.count}
                            </div>
                        )) : <p className="text-sm text-muted-foreground">No hay ejecutivos asignados a mesas.</p>}
                    </CardContent>
                </Card>
            </CardContent>
        </Card>
        <Card>
          <CardHeader>
             <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div className='mb-4 sm:mb-0'>
                    <CardTitle className="font-headline">Lista de Personal ({filteredUsers.length})</CardTitle>
                    <CardDescription>Directorio de todos los usuarios del sistema. Haz clic en un usuario para ver su perfil detallado.</CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  { canImport && (
                      <Button onClick={() => setIsImportDialogOpen(true)} variant="outline">
                        <Upload />
                        Importar (CSV)
                      </Button>
                  )}
                  { canCreate && (
                      <Button onClick={() => setIsNewUserDialogOpen(true)}>
                        <UserPlus />
                        Agregar Usuario
                      </Button>
                  )}
                </div>
            </div>
             <div className="mt-6 flex flex-wrap items-center gap-4 rounded-lg border bg-card p-4">
                <h3 className="text-sm font-medium flex items-center gap-2"><Filter className="h-4 w-4" /> Filtros:</h3>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Filtrar por rol..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos los Roles</SelectItem>
                        {roles.map(role => <SelectItem key={role} value={role}>{role}</SelectItem>)}
                    </SelectContent>
                </Select>
                <Select value={mesaFilter} onValueChange={setMesaFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Filtrar por mesa..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todas las Mesas</SelectItem>
                        {allMesas.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}
                    </SelectContent>
                </Select>
                 <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Filtrar por estado..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos los Estados</SelectItem>
                        <SelectItem value="active">Activo</SelectItem>
                        <SelectItem value="inactive">Inactivo</SelectItem>
                    </SelectContent>
                </Select>
             </div>
          </CardHeader>
          <CardContent>
            <div className="max-h-[60vh] overflow-auto">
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
                  {isLoading ? (
                    <TableRow><TableCell colSpan={6} className="text-center">Cargando usuarios...</TableCell></TableRow>
                  ) : filteredUsers.map((u) => (
                    <TableRow key={u.id} className={`${u.status === 'inactive' ? 'bg-muted/50 text-muted-foreground' : ''}`}>
                      <TableCell>
                        <Link href={`/hr/users/${u.id}`} className="flex items-center gap-3 hover:bg-muted/50 p-2 rounded-md -m-2">
                          <Avatar>
                            <AvatarImage src={u.avatarUrl} alt={u.name} data-ai-hint="person portrait" />
                            <AvatarFallback>{u.name.substring(0, 2)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{u.name}</p>
                            <p className="text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </Link>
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
                      <TableCell className="text-right">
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
                               <DropdownMenuItem onClick={() => handleStatusToggle(u.id, u.status)}>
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
      </div>
      
      <Dialog open={isNewUserDialogOpen} onOpenChange={setIsNewUserDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline">Crear un Nuevo Perfil</DialogTitle>
            <DialogDescription>Completa los detalles para registrar un nuevo usuario en el sistema.</DialogDescription>
          </DialogHeader>
          <NewUserForm onUserAdded={() => setIsNewUserDialogOpen(false)} />
        </DialogContent>
      </Dialog>
      
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline">Importar Usuarios desde CSV</DialogTitle>
            <DialogDescription>Sube un archivo CSV con las columnas requeridas para añadir usuarios masivamente.</DialogDescription>
          </DialogHeader>
          <ImportUsersForm onUsersImported={() => setIsImportDialogOpen(false)} allCurrentUsers={users || []} />
        </DialogContent>
      </Dialog>

    </div>
  );
}
