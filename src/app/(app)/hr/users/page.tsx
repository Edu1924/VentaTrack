
'use client';
import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { user, allUsers } from '@/lib/data';
import type { UserRole } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function HrUsersPage() {
  const allowedRoles: UserRole[] = ['HR', 'Administrator'];
  if (!allowedRoles.includes(user.role)) {
    redirect('/dashboard');
  }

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

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Gestión de Personal" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Lista de Personal</CardTitle>
            <CardDescription>Directorio de todos los usuarios del sistema.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[70vh] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card/95 backdrop-blur-sm">
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Mesa</TableHead>
                    <TableHead>DNI</TableHead>
                    <TableHead>Teléfono</TableHead>
                    <TableHead>Fecha de Ingreso</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allUsers.map((u) => (
                    <TableRow key={u.email}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={u.avatarUrl} alt={u.name} />
                            <AvatarFallback>{u.name.charAt(0)}</AvatarFallback>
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
                      <TableCell className="text-muted-foreground">{u.mesa || 'N/A'}</TableCell>
                      <TableCell className="text-muted-foreground">{u.dni || 'N/A'}</TableCell>
                      <TableCell className="text-muted-foreground">{u.phone || 'N/A'}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {u.startDate ? format(new Date(u.startDate), 'dd MMM, yyyy', { locale: es }) : 'N/A'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
