
'use client';

import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useDashboard } from '@/app/(app)/layout';
import { Separator } from '@/components/ui/separator';
import { Mail, Phone, MapPin, Building, CalendarDays, KeyRound } from 'lucide-react';
import { es } from 'date-fns/locale';
import { formatInTimeZone } from 'date-fns-tz';

export default function ProfilePage() {
  const { user } = useDashboard();

  if (!user) {
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Mi Perfil" />
            <main className="flex-1 space-y-6 p-4 md:p-6">
                <Card className="mx-auto max-w-2xl">
                    <CardHeader className="items-center text-center">
                        <Avatar className="h-24 w-24 border-2 border-primary/50">
                            <AvatarFallback />
                        </Avatar>
                         <div className="pt-2 w-full flex flex-col items-center gap-2">
                            <div className="h-6 w-3/5 bg-muted rounded-md animate-pulse" />
                            <div className="h-5 w-1/4 bg-muted rounded-md animate-pulse" />
                        </div>
                    </CardHeader>
                </Card>
            </main>
        </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Mi Perfil" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card className="mx-auto max-w-2xl">
          <CardHeader className="items-center text-center">
             <Avatar className="h-24 w-24 border-2 border-primary/50">
              <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait" />
              <AvatarFallback>{user.name.substring(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="pt-2">
                <CardTitle className="font-headline text-2xl">{user.name}</CardTitle>
                <CardDescription>
                    <Badge variant="secondary" className="mt-1">{user.role}</Badge>
                </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-3 rounded-lg border p-4">
                <h3 className="font-semibold text-muted-foreground">Información de Contacto</h3>
                <Separator />
                <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{user.email}</span>
                    </div>
                     <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{user.phone}</span>
                    </div>
                     <div className="flex items-start gap-2 sm:col-span-2">
                        <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        <span className="text-sm">{user.address}</span>
                    </div>
                </div>
            </div>

            <div className="space-y-3 rounded-lg border p-4">
                <h3 className="font-semibold text-muted-foreground">Información Laboral</h3>
                <Separator />
                <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                        <Building className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">Mesa: <span className="font-medium">{user.mesa}</span></span>
                    </div>
                     <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                            Miembro desde: {user.startDate ? formatInTimeZone(user.startDate, 'UTC', "dd/MM/yyyy", { locale: es }) : 'N/A'}
                        </span>
                    </div>
                     <div className="flex items-center gap-2">
                        <KeyRound className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">DNI: <span className="font-medium">{user.dni}</span></span>
                    </div>
                </div>
            </div>
          </CardContent>
          <CardFooter>
            <p className="w-full text-center text-xs text-muted-foreground">
                Para editar esta información, contacta con RR.HH.
            </p>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}

    