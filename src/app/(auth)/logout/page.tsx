import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogIn } from 'lucide-react';
import Link from 'next/link';

export default function LoggedOutPage() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="font-headline text-2xl">Has cerrado sesión</CardTitle>
        <CardDescription>Gracias por usar VentaTrack. ¡Vuelve pronto!</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild className="w-full">
          <Link href="/dashboard">
            <LogIn />
            Volver a Iniciar Sesión
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
