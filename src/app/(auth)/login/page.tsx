
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { KeyRound, LogIn, Mail, Image as ImageIcon, Loader2 } from 'lucide-react';
import ReCAPTCHA from 'react-google-recaptcha';
import { useLogo } from '@/lib/firebase/logo';
import NextImage from 'next/image';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

const IS_RECAPTCHA_ENABLED_GLOBALLY = false;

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
    const auth = useAuth(); // Get the auth instance
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [recaptchaToken, setRecaptchaToken] = React.useState<string | null>(null);
    const [isLoading, setIsLoading] = React.useState(false);

    const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!auth) {
            toast({
                variant: 'destructive',
                title: 'Error de Inicialización',
                description: 'El servicio de autenticación no está listo. Por favor, recarga la página.',
            });
            return;
        }

        setIsLoading(true);

        if (!email || !password) {
            toast({
                variant: 'destructive',
                title: 'Campos Incompletos',
                description: 'Por favor, ingresa tu email y contraseña.',
            });
            setIsLoading(false);
            return;
        }

        if (IS_RECAPTCHA_ENABLED_GLOBALLY && recaptchaSiteKey && !recaptchaToken) {
             toast({
                variant: 'destructive',
                title: 'Verificación Requerida',
                description: 'Por favor, completa el reCAPTCHA para continuar.',
            });
            setIsLoading(false);
            return;
        }
        
        try {
            await signInWithEmailAndPassword(auth, email, password);
            
            toast({
                title: '¡Sesión Iniciada!',
                description: `Has iniciado sesión correctamente.`,
            });
            
            // Redirect after a short delay to allow toast to be seen
            setTimeout(() => {
                router.push('/dashboard');
            }, 500);

        } catch (error: any) {
            console.error("Login Error:", error);
            let description = 'Ocurrió un error inesperado.';
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                description = 'El email o la contraseña no son correctos.';
            } else if (error.code === 'auth/invalid-email') {
                description = 'El formato del email no es válido.';
            }
            toast({
                variant: 'destructive',
                title: 'Credenciales Inválidas',
                description: description,
            });
            setIsLoading(false);
        }
    };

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
                    
                    {IS_RECAPTCHA_ENABLED_GLOBALLY && recaptchaSiteKey && (
                         <div className="flex justify-center">
                            <ReCAPTCHA
                                sitekey={recaptchaSiteKey}
                                onChange={setRecaptchaToken}
                                theme="dark"
                            />
                        </div>
                    )}

                    <Button type="submit" className="w-full" disabled={isLoading || !auth}>
                        {isLoading ? <Loader2 className="animate-spin" /> : <LogIn />}
                        {isLoading ? 'Ingresando...' : 'Iniciar Sesión'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
