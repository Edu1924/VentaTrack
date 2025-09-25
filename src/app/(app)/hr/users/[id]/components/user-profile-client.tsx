
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDashboard } from '@/app/(app)/layout';
import type { User, UserRole } from '@/lib/types';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatInTimeZone } from 'date-fns-tz';
import { es } from 'date-fns/locale';
import Image from 'next/image';
import { 
    Mail, Phone, MapPin, Building, CalendarDays, KeyRound, 
    Pencil, ShieldCheck, FileText, Award, LogIn, User as UserIcon, Briefcase
} from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';


interface AttendanceRecord {
    id: string;
    userId: string;
    timestamp: string;
}

interface UserProfileClientPageProps {
    user: User;
    supervisor: User | null;
}

export default function UserProfileClientPage({ user, supervisor }: UserProfileClientPageProps) {
  const router = useRouter();
  const { user: currentUser } = useDashboard();
  const firestore = useFirestore();

  const attendanceCollectionRef = useMemoFirebase(
      () => firestore ? query(collection(firestore, 'attendanceRecords'), where('userId', '==', user.id)) : null,
      [firestore, user.id]
  );
  const { data: userAttendanceRecords } = useCollection<AttendanceRecord>(attendanceCollectionRef);
  
  React.useEffect(() => {
    if (!currentUser) return;
    
    const allowedRoles: UserRole[] = ['HR', 'Administrator', 'Supervisor', 'Coordinator'];
    if (!allowedRoles.includes(currentUser.role)) {
      router.push('/dashboard');
    }
  }, [currentUser, router]);

  const canEdit = React.useMemo(() => {
    if (!currentUser) return false;
    if (currentUser.role === 'Administrator') return true;
    if (currentUser.role === 'HR' && user?.role !== 'Administrator') return true;
    return false;
  }, [currentUser, user]);

  const sortedAttendance = React.useMemo(() => {
    if (!userAttendanceRecords) return [];
    return [...userAttendanceRecords].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [userAttendanceRecords]);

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

  if (!currentUser) {
    return null; 
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Perfil del Empleado" />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Columna Izquierda - Perfil Principal */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader className="items-center text-center">
                <Avatar className="h-24 w-24 border-2 border-primary/50">
                  <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait" />
                  <AvatarFallback>{user.name.substring(0, 2)}</AvatarFallback>
                </Avatar>
                <div className="pt-2">
                    <CardTitle className="font-headline text-2xl">{user.name}</CardTitle>
                    <CardDescription className="flex flex-col items-center gap-2 mt-1">
                        <Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge>
                         <Badge variant={user.status === 'active' ? 'default' : 'secondary'} className={user.status === 'active' ? 'bg-green-500 hover:bg-green-600' : ''}>
                          {user.status === 'active' ? 'Activo' : 'Inactivo'}
                        </Badge>
                    </CardDescription>
                </div>
              </CardHeader>
              <CardFooter>
                 <Button asChild className="w-full" disabled={!canEdit}>
                    <Link href={`/hr/users/${user.id}/edit`}>
                        <Pencil />
                        Editar Perfil
                    </Link>
                </Button>
              </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2">
                        <Award className="text-primary"/>
                        Banner de Reconocimiento
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="relative aspect-video w-full overflow-hidden rounded-md bg-muted flex items-center justify-center">
                        <Image src="https://picsum.photos/seed/award-banner/600/400" alt="Banner de premio" fill objectFit="cover" data-ai-hint="certificate award" />
                        <p className="z-10 text-lg font-bold text-white bg-black/50 p-2 rounded-md">Empleado del Mes</p>
                    </div>
                </CardContent>
            </Card>
          </div>

          {/* Columna Derecha - Información Detallada */}
          <div className="lg:col-span-2 space-y-6">
             <div className="space-y-3 rounded-lg border p-4">
                <h3 className="font-semibold flex items-center gap-2 text-muted-foreground"><UserIcon />Información Personal</h3>
                <Separator />
                <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                    <div className="flex items-center gap-2"><Mail className="h-4 w-4" /><span>{user.email}</span></div>
                    <div className="flex items-center gap-2"><Phone className="h-4 w-4" /><span>{user.phone || 'N/A'}</span></div>
                    <div className="flex items-center gap-2"><KeyRound className="h-4 w-4" /><span>DNI: {user.dni || 'N/A'}</span></div>
                    <div className="flex items-start gap-2 sm:col-span-2"><MapPin className="mt-0.5 h-4 w-4 flex-shrink-0" /><span>{user.address || 'N/A'}</span></div>
                </div>
            </div>

             <div className="space-y-3 rounded-lg border p-4">
                <h3 className="font-semibold flex items-center gap-2 text-muted-foreground"><Briefcase />Información Laboral</h3>
                <Separator />
                <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                    <div className="flex items-center gap-2"><Building className="h-4 w-4" /><span>Mesa: {user.mesa || 'N/A'}</span></div>
                    <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4" /><span>Ingreso: {user.startDate ? formatInTimeZone(user.startDate, 'UTC', "dd 'de' MMMM, yyyy", { locale: es }) : 'N/A'}</span></div>
                    {supervisor && <div className="flex items-center gap-2 sm:col-span-2"><ShieldCheck className="h-4 w-4" /><span>Supervisor: {supervisor.name}</span></div>}
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><LogIn />Registros de Asistencia</CardTitle>
                </CardHeader>
                <CardContent>
                     <div className="max-h-60 overflow-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Fecha</TableHead>
                                    <TableHead>Hora</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedAttendance.length > 0 ? sortedAttendance.map((record) => (
                                    <TableRow key={record.id}>
                                        <TableCell>{formatInTimeZone(new Date(record.timestamp), 'UTC', "EEEE, dd 'de' MMMM", { locale: es })}</TableCell>
                                        <TableCell className="font-mono">{formatInTimeZone(new Date(record.timestamp), 'UTC', "HH:mm:ss")}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow><TableCell colSpan={2} className="text-center">No hay registros de asistencia.</TableCell></TableRow>
                                )}
                            </TableBody>
                        </Table>
                     </div>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><FileText />Documentos Adjuntos</CardTitle>
                </CardHeader>
                <CardContent>
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <Button variant="outline" className="justify-start"><FileText className="mr-2"/> Copia de DNI</Button>
                        <Button variant="outline" className="justify-start"><FileText className="mr-2"/> Contrato de Trabajo</Button>
                        <Button variant="outline" className="justify-start"><FileText className="mr-2"/> CV</Button>
                     </div>
                </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}
