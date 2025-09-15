import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { user } from '@/lib/data';

export default function ProfilePage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Mi Perfil" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card className="mx-auto max-w-lg">
          <CardHeader>
            <CardTitle className="font-headline text-center">Información de Usuario</CardTitle>
            <CardDescription className="text-center">
              Esta es la información de tu perfil de usuario.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait" />
              <AvatarFallback>{user.name.substring(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="text-center">
              <h2 className="text-2xl font-bold font-headline">{user.name}</h2>
              <p className="text-muted-foreground">{user.email}</p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border p-4">
                <span className="font-semibold">Rol:</span>
                <Badge variant="secondary">{user.role}</Badge>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
