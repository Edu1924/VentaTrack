
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { KeyRound, LogIn, Mail, Image as ImageIcon, Loader2, UserPlus } from 'lucide-react';
import NextImage from 'next/image';
import { useAuth } from '@/firebase/provider';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useLogo } from '@/lib/firebase/logo';
import { createUserAction } from '@/app/actions/user-actions';


function Logo() {
  const { logoUrl, isLoading } = useLogo();
  return (
    <div className="relative h-16 w-48 text-white">
        {isLoading ? (
            <div className="h-full w-full animate-pulse rounded-md bg-gray-700" />
        ) : logoUrl ? (
            <NextImage src={logoUrl} alt="VentaTrack Logo" layout="fill" objectFit="contain" />
        ) : (
            <div className="flex h-full w-full items-center justify-center rounded-md bg-sidebar-accent p-2">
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
    const [email, setEmail] = React.useState('admin@ventatrack.com'); // Default user for demo
    const [password, setPassword] = React.useState('password123'); // Default password for demo
    const [isLoading, setIsLoading] = React.useState(false);
    const [isCreatingTestUser, setIsCreatingTestUser] = React.useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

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
                description = 'No se encontró un usuario con esas credenciales. Por favor, verifica el email y la contraseña.';
            } else if (error.code === 'auth/too-many-requests') {
                description = 'Acceso bloqueado temporalmente por demasiados intentos fallidos. Inténtalo de nuevo más tarde.';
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

    const handleCreateTestUser = async () => {
        setIsCreatingTestUser(true);
        const formData = new FormData();
        formData.append('name', 'Usuario de Prueba');
        formData.append('email', 'test@ventatrack.com');
        formData.append('role', 'Executive');
        formData.append('mesa', 'Lima');
        formData.append('status', 'active');
        
        const result = await createUserAction(null, formData);

        if (result?.error) {
            toast({
                variant: 'destructive',
                title: 'Error al Crear Usuario de Prueba',
                description: result.error,
            });
        } else {
            toast({
                title: 'Usuario de Prueba Creado',
                description: 'Puedes iniciar sesión con test@ventatrack.com y la contraseña "password123".',
            });
            setEmail('test@ventatrack.com');
            setPassword('password123');
        }
        setIsCreatingTestUser(false);
    }

    return (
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
                        <Label htmlFor="password">Contraseña</Label>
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
                    
                    <Button type="submit" className="w-full" disabled={isLoading || !auth}>
                        {isLoading ? <Loader2 className="animate-spin" /> : <LogIn />}
                        {isLoading ? 'Ingresando...' : 'Iniciar Sesión'}
                    </Button>
                </form>
            </CardContent>
             <CardFooter className="flex flex-col gap-4 text-center text-xs text-muted-foreground">
                <div>
                    <p>Usuario por defecto: <span className="font-mono">admin@ventatrack.com</span></p>
                    <p>Contraseña por defecto: <span className="font-mono">password123</span></p>
                </div>
                <div className="w-full">
                     <p className="mb-2">¿Cuenta bloqueada?</p>
                     <Button
                        variant="outline"
                        className="w-full"
                        onClick={handleCreateTestUser}
                        disabled={isCreatingTestUser}
                    >
                        {isCreatingTestUser ? <Loader2 className="animate-spin" /> : <UserPlus />}
                        {isCreatingTestUser ? 'Creando...' : 'Crear Usuario de Prueba'}
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}

    