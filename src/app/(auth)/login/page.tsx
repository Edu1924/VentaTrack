
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { allUsers } from '@/lib/data';
import { setActiveUserId } from '@/lib/session';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { KeyRound, LogIn, Mail } from 'lucide-react';
import Image from 'next/image';
import ReCAPTCHA from 'react-google-recaptcha';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LoginPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [recaptchaToken, setRecaptchaToken] = React.useState<string | null>(null);
    const [isLoading, setIsLoading] = React.useState(false);

    const isAdministrator = email.toLowerCase() === 'admin@example.com';
    const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const foundUser = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (!foundUser || foundUser.password !== password) {
            toast({
                variant: 'destructive',
                title: 'Credenciales Inválidas',
                description: 'El email o la contraseña no son correctos.',
            });
            setIsLoading(false);
            return;
        }

        if (foundUser.role === 'Administrator' && !recaptchaToken) {
             toast({
                variant: 'destructive',
                title: 'Verificación Requerida',
                description: 'Por favor, completa el reCAPTCHA para continuar.',
            });
            setIsLoading(false);
            return;
        }
        
        // In a real app, you would verify the recaptchaToken on the server
        console.log("Simulating server-side reCAPTCHA validation for token:", recaptchaToken);

        setActiveUserId(foundUser.id!);
        
        toast({
            title: '¡Sesión Iniciada!',
            description: `Has iniciado sesión como ${foundUser.name}.`,
        });

        setTimeout(() => {
            window.location.href = '/dashboard';
        }, 500);
    };

    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center space-y-4">
                 <Image src="/logo.svg" alt="VentaTrack Logo" width={80} height={80} className="mx-auto" data-ai-hint="logo" />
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
                    
                    {isAdministrator && (
                         <div className="flex justify-center">
                            {recaptchaSiteKey ? (
                                <ReCAPTCHA
                                    sitekey={recaptchaSiteKey}
                                    onChange={setRecaptchaToken}
                                />
                            ) : (
                                <Alert variant="destructive" className="text-xs">
                                    <AlertTitle>Falta Configuración</AlertTitle>
                                    <AlertDescription>
                                        La clave de sitio de reCAPTCHA no está configurada. Crea un archivo `.env.local` y añade `NEXT_PUBLIC_RECAPTCHA_SITE_KEY="..."`.
                                    </AlertDescription>
                                </Alert>
                            )}
                        </div>
                    )}

                    <Button type="submit" className="w-full" disabled={isLoading}>
                        <LogIn />
                        {isLoading ? 'Ingresando...' : 'Iniciar Sesión'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
