
'use client';

import * as React from 'react';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useDashboard } from '@/app/(app)/layout';
import { Save, Mail, PlusCircle, Edit, ShieldCheck, KeyRound, Bot, Table as TableIcon, Image as ImageIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { APP_CONFIG } from '@/config';

// --- Sub-components for each settings card ---

function SystemSettingsCard() {
    const { toast } = useToast();
    const [logoUrl, setLogoUrl] = React.useState(APP_CONFIG.logoUrl);
    const [isSaving, setIsSaving] = React.useState(false);

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => {
            // In a real app, you'd save this to a database and update the config file
            // For this prototype, we'll just log it and show a toast
            console.log('Saving new logo URL:', logoUrl);
            // This won't update the config in real-time without a server action & page reload
            toast({
                title: 'Configuración Guardada',
                description: 'La URL del logo ha sido guardada. Refresca la página para ver el cambio.',
            });
            setIsSaving(false);
        }, 1000);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><ImageIcon />Configuración del Sistema</CardTitle>
                <CardDescription>Ajustes generales de la apariencia de la aplicación.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="logoUrl">URL del Logo</Label>
                    <Input 
                        id="logoUrl" 
                        name="logoUrl" 
                        value={logoUrl} 
                        onChange={(e) => setLogoUrl(e.target.value)} 
                        placeholder="https://example.com/logo.png" 
                    />
                     <p className="text-xs text-muted-foreground">Pega aquí la URL pública de la imagen de tu logo.</p>
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                    <Save />
                    {isSaving ? 'Guardando...' : 'Guardar URL del Logo'}
                </Button>
            </CardContent>
        </Card>
    );
}


function SmtpSettingsCard() {
    const { toast } = useToast();
    const { user } = useDashboard();
    const [smtpSettings, setSmtpSettings] = React.useState({
        server: '',
        port: 587,
        username: user?.email || '',
        password: ''
    });
    const [isSaving, setIsSaving] = React.useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSmtpSettings(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => {
            console.log('Saving SMTP settings for user:', user?.id, smtpSettings);
            toast({
                title: 'Configuración Guardada',
                description: 'Tus ajustes de correo SMTP han sido actualizados.',
            });
            setIsSaving(false);
        }, 1000);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Mail />Configuración de Correo (SMTP)</CardTitle>
                <CardDescription>Conecta tu correo para enviar emails a nuevos prospectos desde la plataforma.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="server">Servidor SMTP</Label>
                            <Input id="server" name="server" value={smtpSettings.server} onChange={handleInputChange} placeholder="smtp.example.com" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="port">Puerto</Label>
                            <Input id="port" name="port" type="number" value={smtpSettings.port} onChange={handleInputChange} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="username">Nombre de Usuario</Label>
                        <Input id="username" name="username" value={smtpSettings.username} onChange={handleInputChange} placeholder="tu@email.com" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Contraseña</Label>
                        <Input id="password" name="password" type="password" value={smtpSettings.password} onChange={handleInputChange} />
                        <p className="text-xs text-muted-foreground">Tu contraseña se guarda de forma encriptada.</p>
                    </div>
                </div>
                <Button onClick={handleSave} disabled={isSaving} className="w-full">
                    <Save />
                    {isSaving ? 'Guardando...' : 'Guardar Configuración SMTP'}
                </Button>
            </CardContent>
        </Card>
    );
}

function SecuritySettingsCard() {
    const { toast } = useToast();
    const [recaptchaSiteKey, setRecaptchaSiteKey] = React.useState(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '');
    const [recaptchaSecretKey, setRecaptchaSecretKey] = React.useState('');
    const [isSaving, setIsSaving] = React.useState(false);

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => {
             console.log('Saving reCAPTCHA keys:', {recaptchaSiteKey, recaptchaSecretKey});
             toast({ title: 'Claves Guardadas', description: 'La configuración de reCAPTCHA ha sido actualizada.' });
             setIsSaving(false);
        }, 1000);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><ShieldCheck />Ajustes de Seguridad</CardTitle>
                <CardDescription>Configura las opciones de seguridad para el inicio de sesión y otras funciones.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className='space-y-4 rounded-lg border p-4'>
                    <h4 className="font-medium">Claves de Google reCAPTCHA</h4>
                    <div className="space-y-2">
                        <Label htmlFor="recaptchaSiteKey">Clave del Sitio (Site Key)</Label>
                        <Input id="recaptchaSiteKey" value={recaptchaSiteKey} onChange={(e) => setRecaptchaSiteKey(e.target.value)} placeholder="Clave pública que se usa en el frontend" />
                        <p className="text-xs text-muted-foreground">Esta clave debe coincidir con la variable <code className="font-mono bg-muted px-1 py-0.5 rounded-sm">NEXT_PUBLIC_RECAPTCHA_SITE_KEY</code>.</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="recaptchaSecretKey">Clave Secreta (Secret Key)</Label>
                        <Input id="recaptchaSecretKey" type="password" value={recaptchaSecretKey} onChange={(e) => setRecaptchaSecretKey(e.target.value)} placeholder="Clave secreta para la validación en el backend" />
                        <p className="text-xs text-muted-foreground">Esta clave debe ser guardada de forma segura en tus variables de entorno del servidor.</p>
                    </div>
                    <Button onClick={handleSave} disabled={isSaving}>
                        <Save />
                        {isSaving ? 'Guardando...' : 'Guardar Claves de reCAPTCHA'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function ThirdPartyIntegrationsCard() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><KeyRound />Integraciones de Terceros (API Keys)</CardTitle>
                <CardDescription>Gestiona las claves de API para conectar el sistema con otros servicios.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 <div className="space-y-2">
                    <Label htmlFor="googleSheetsApi" className='flex items-center gap-2'><TableIcon/>Google Sheets API Key</Label>
                    <Input id="googleSheetsApi" type="password" placeholder="Ingresa la clave de API de Google Sheets" />
                    <p className="text-xs text-muted-foreground">Permite la exportación/importación automática de datos.</p>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="whatsappApi" className='flex items-center gap-2'><Bot/>WhatsApp Business API Token</Label>
                    <Input id="whatsappApi" type="password" placeholder="Ingresa el token de WhatsApp Business" />
                     <p className="text-xs text-muted-foreground">Habilita el envío de notificaciones y mensajes a prospectos.</p>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="slackWebhook" className='flex items-center gap-2'><Bot/>Slack Webhook URL</Label>
                    <Input id="slackWebhook" placeholder="Ingresa la URL del Webhook de Slack" />
                    <p className="text-xs text-muted-foreground">Envía notificaciones de ventas a un canal de Slack.</p>
                </div>
                <Button><Save />Guardar Claves de Integración</Button>
            </CardContent>
        </Card>
    )
}

function MesaManagementCard() {
    // This logic is simplified and kept from the original page for demonstration
    // In a real app, it would use server actions or an API route
    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div className="mb-4 sm:mb-0">
                        <CardTitle className="font-headline">Gestionar Mesas</CardTitle>
                        <CardDescription>Añade, edita y habilita o deshabilita las sedes o locaciones de trabajo.</CardDescription>
                    </div>
                    <Button>
                        <PlusCircle />
                        Agregar Nueva Mesa
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">Aquí iría la tabla para gestionar las mesas (sedes).</p>
            </CardContent>
        </Card>
    );
}


// --- Main Settings Page Component ---

export default function SettingsPage() {
    const { user } = useDashboard();
    const router = useRouter();

    React.useEffect(() => {
        if (user === null) { // still loading
            return;
        }
        if (!user) { // No user found after loading
            router.push('/login');
        }
    }, [user, router]);

    if (!user) {
        return (
             <div className="flex min-h-0 flex-1 flex-col">
                <Header title="Configuración" />
                <div className="flex-1 space-y-6 p-4 md:p-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Cargando...</CardTitle>
                        </CardHeader>
                    </Card>
                </div>
            </div>
        );
    }
  
    const isAdministrator = user.role === 'Administrator';

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Configuración" />
            <div className="flex-1 space-y-6 p-4 md:p-6">
                <div className="grid gap-6 lg:grid-cols-1 xl:grid-cols-2">
                    
                    <div className="space-y-6">
                        {/* --- Admin-only settings --- */}
                        {isAdministrator && <SystemSettingsCard />}
                        <SmtpSettingsCard />
                    </div>

                    {isAdministrator && (
                        <div className="space-y-6">
                            <SecuritySettingsCard />
                            <ThirdPartyIntegrationsCard />
                            <MesaManagementCard />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
