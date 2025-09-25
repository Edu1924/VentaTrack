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
import ReCAPTCHA from 'react-google-recaptcha';

// In a real app, this setting would come from a database or a global state management solution.
// For this prototype, we'll simulate it as a simple boolean.
const IS_RECAPTCHA_ENABLED_GLOBALLY = true;

const LogoSvg = () => (
  <svg width="200" height="50" viewBox="0 0 256.34 71.46" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.28,71.46,0,50.13,13.62,31.42,27.35,50.13,15.07,71.46Zm1.34-3.52,9.3-13.23L13.62,38.31,4.32,54.71Z" fill="#fff"/>
    <path d="M49.65,71.46H38.16V31.42h11.5c4.71,0,8.27,1.15,10.7,3.46,2.44,2.31,3.66,5.39,3.66,9.23,0,3.31-.89,6.08-2.67,8.32s-4.2,3.36-7.25,3.36h-4.46V71.46Zm-1.49-14.89h2.98c2.2,0,3.87-.5,5-1.5s1.7-2.48,1.7-4.42c0-2.06-.57-3.64-1.7-4.75s-2.8-.A1.66-5-1.66h-3Z" fill="#fff"/>
    <path d="M97.16,71.46l-10.4-23.5-10.32,23.5H65.09L80.6,40.1,72.23,21.8h11.4l5,11.57,5-11.57h11.4L96.53,40.1,112.05,71.46Z" fill="#fff"/>
    <path d="M117.84,71.46V31.42h10.32c8.42,0,12.63,4.12,12.63,12.35,0,8.24-4.2,12.35-12.63,12.35h-5.87v15.33Zm0-27.68v12.35h5.87c3.95,0,5.92-2.12,5.92-6.36s-1.97-6.36-5.92-6.36Z" fill="#fff"/>
    -
    <path d="M174.34,71.46,160.72,52.75V71.46H149.23V31.42h11.49l13.62,18.73V31.42h11.49V71.46Z" fill="#fff"/>
    <path d="M211,71.46l-10.4-23.5-10.32,23.5H178.93l15.51-31.36-8.35-18.7h11.4l5,11.57,5-11.57h11.4l-8.35,18.7,15.51,31.36Z" fill="#fff"/>
    <path d="M244.06,71.46H232V31.42h11.4l.35,3.46h.26c1.61-2.56,4.09-3.84,7.44-3.84,2.89,0,5.05,.8,6.48,2.4s2.15,3.85,2.15,6.75v19.86h-11.49V44.29c0-2.94-1.07-4.4-3.21-4.4s-3.52,1.5-3.52,4.46V71.46Z" fill="#fff"/>
    <path d="M256.34,16.53a16.54,16.54,0,0,0-16.54-16.53H16.54A16.54,16.54,0,0,0,0,16.53v.27H256.34Z" fill="#00933a"/>
    <path d="M239.8,16.53a16.54,16_54,0,0,1,16.54-16.53h71.46v16.8H239.8Z" transform="translate(-151.46)" fill="#00933a"/>
  </svg>
);


export default function LoginPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [recaptchaToken, setRecaptchaToken] = React.useState<string | null>(null);
    const [isLoading, setIsLoading] = React.useState(false);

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

        // The reCAPTCHA is checked if it's globally enabled and a site key is provided.
        if (IS_RECAPTCHA_ENABLED_GLOBALLY && recaptchaSiteKey && !recaptchaToken) {
             toast({
                variant: 'destructive',
                title: 'Verificación Requerida',
                description: 'Por favor, completa el reCAPTCHA para continuar.',
            });
            setIsLoading(false);
            return;
        }
        
        // In a real app, you would verify the recaptchaToken on the server
        if (recaptchaToken) {
            console.log("Simulating server-side reCAPTCHA validation for token:", recaptchaToken);
        }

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
        <Card className="w-full max-w-md bg-card/90 backdrop-blur-sm">
            <CardHeader className="text-center space-y-4">
                <div className="mx-auto text-white">
                  <LogoSvg />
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

                    <Button type="submit" className="w-full" disabled={isLoading}>
                        <LogIn />
                        {isLoading ? 'Ingresando...' : 'Iniciar Sesión'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
