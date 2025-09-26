
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { KeyRound, LogIn, Mail, Image as ImageIcon, Loader2 } from 'lucide-react';
import NextImage from 'next/image';
import { useAuth, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { useLogo } from '@/lib/firebase/logo';
import type { User, RecaptchaConfig } from '@/lib/types';
import ReCAPTCHA from "react-google-recaptcha";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';


function Logo() {
  const { logoUrl, isLoading } = useLogo();
  return (
    <div className="relative h-16 w-48 text-white">
      {isLoading ? (
        <div className="h-full w-full animate-pulse rounded-md bg-gray-700" />
      ) : logoUrl ? (
        <NextImage src={logoUrl} alt="VentaTrack Logo" layout="fill" objectFit="contain" />
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-md bg-sidebar p-2">
          <ImageIcon className="h-8 w-8 text-sidebar-foreground/50" />
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const recaptchaConfigRef = useMemoFirebase(() => firestore ? doc(firestore, 'config', 'recaptcha') : null, [firestore]);
  const { data: recaptchaConfig } = useDoc<RecaptchaConfig>(recaptchaConfigRef);

  const [email, setEmail] = React.useState('admin@superadmin.com');
  const [password, setPassword] = React.useState('password123');
  const [isLoading, setIsLoading] = React.useState(false);
  const [recaptchaToken, setRecaptchaToken] = React.useState<string | null>(null);

  const [isResetDialogOpen, setIsResetDialogOpen] = React.useState(false);
  const [resetEmail, setResetEmail] = React.useState('');
  const [isResetting, setIsResetting] = React.useState(false);


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (recaptchaConfig?.enabled && !recaptchaToken) {
      toast({
        variant: 'destructive',
        title: 'Verificación Requerida',
        description: 'Por favor, completa el reCAPTCHA.',
      });
      setIsLoading(false);
      return;
    }

    if (!auth) {
      toast({
        variant: 'destructive',
        title: 'Error de Autenticación',
        description: 'El servicio de autenticación no está disponible.',
      });
      setIsLoading(false);
      return;
    }

    if (!email || !password) {
      toast({
        variant: 'destructive',
        title: 'Campos Incompletos',
        description: 'Por favor, ingresa tu email y contraseña.',
      });
      setIsLoading(false);
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);

      toast({
        title: '¡Sesión Iniciada!',
        description: `Has iniciado sesión como ${email}.`,
      });

      router.push('/dashboard');
    } catch (error: any) {
      let description = 'El email o la contraseña no son correctos.';
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        description =
          'No se encontró un usuario con esas credenciales. Por favor, verifica el email y la contraseña.';
      } else if (error.code === 'auth/too-many-requests') {
        description = 'Acceso bloqueado temporalmente por demasiados intentos fallidos.';
      }
      toast({
        variant: 'destructive',
        title: 'Error al Iniciar Sesión',
        description: description,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) {
        toast({ variant: 'destructive', title: 'Email requerido', description: 'Por favor, ingresa tu dirección de email.' });
        return;
    }
    setIsResetting(true);
    try {
        await sendPasswordResetEmail(auth, resetEmail);
        toast({
            title: 'Correo Enviado',
            description: 'Si existe una cuenta con ese email, recibirás un enlace para restablecer tu contraseña.',
        });
        setIsResetDialogOpen(false);
        setResetEmail('');
    } catch (error: any) {
        console.error("Password reset error:", error);
        // Avoid giving away info about which emails exist
        toast({
            title: 'Correo Enviado',
            description: 'Si existe una cuenta con ese email, recibirás un enlace para restablecer tu contraseña.',
        });
    } finally {
        setIsResetting(false);
    }
  };


  return (
    <>
    <Card className="w-full max-w-md bg-card/90 backdrop-blur-sm">
      <CardHeader className="text-center space-y-4">
        <div className="mx-auto rounded-md bg-sidebar p-2">
          <Logo />
        </div>
        <CardTitle className="font-headline text-2xl">Bienvenido a VentaTrack</CardTitle>
        <CardDescription>Ingresa tus credenciales para acceder a tu panel de control.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className='flex justify-between items-center'>
                <Label htmlFor="password">Contraseña</Label>
                <Button variant="link" type="button" className="p-0 h-auto text-xs" onClick={() => setIsResetDialogOpen(true)}>
                    ¿Olvidaste tu contraseña?
                </Button>
            </div>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pl-10"
              />
            </div>
          </div>

          {recaptchaConfig?.enabled && recaptchaConfig.siteKey && (
            <div className="flex justify-center">
              <ReCAPTCHA
                sitekey={recaptchaConfig.siteKey}
                onChange={(token) => setRecaptchaToken(token)}
                onExpired={() => setRecaptchaToken(null)}
              />
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading || !auth}>
            {isLoading ? <Loader2 className="animate-spin" /> : <LogIn />}
            {isLoading ? 'Ingresando...' : 'Iniciar Sesión'}
          </Button>
        </form>
      </CardContent>
      <CardFooter>
        <p className="w-full text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} VentaTrack. Todos los derechos reservados.
        </p>
      </CardFooter>
    </Card>

    <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Restablecer Contraseña</DialogTitle>
                <DialogDescription>
                    Ingresa tu dirección de correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
                <Label htmlFor="reset-email">Email</Label>
                <Input
                    id="reset-email"
                    type="email"
                    placeholder="tu@email.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                />
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button onClick={handlePasswordReset} disabled={isResetting}>
                    {isResetting ? <Loader2 className="animate-spin" /> : "Enviar Enlace"}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    </>
  );
}
