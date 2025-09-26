
'use client';

import * as React from 'react';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useDashboard } from '@/app/(app)/layout';
import { Save, Image as ImageIcon, Loader2, Link as LinkIcon, Shield, KeyRound, Server } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { updateLogoUrl, useLogo } from '@/lib/firebase/logo';
import NextImage from 'next/image';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { MesaSettingsCard } from './components/mesa-settings-card';
import { Switch } from '@/components/ui/switch';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import type { RecaptchaConfig, ApiKeysConfig } from '@/lib/types';

function LogoSettingsCard() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { logoUrl, isLoading: isLogoLoading } = useLogo();
    
    const [newLogoUrl, setNewLogoUrl] = React.useState('');
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
    const [isSaving, setIsSaving] = React.useState(false);

    React.useEffect(() => {
        if (logoUrl) {
            setPreviewUrl(logoUrl);
        }
    }, [logoUrl]);
    
    const handleUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const url = event.target.value;
        setNewLogoUrl(url);
        // Basic validation to show preview instantly if it's a plausible image URL
        if (url.startsWith('http') && (url.endsWith('.png') || url.endsWith('.jpg') || url.endsWith('.jpeg') || url.endsWith('.svg') || url.endsWith('.gif') || url.endsWith('.webp'))) {
           setPreviewUrl(url);
        }
    };

    const handleSaveLogo = async () => {
        if (!newLogoUrl || !newLogoUrl.startsWith('http')) {
            toast({
                variant: 'destructive',
                title: 'URL Inválida',
                description: 'Por favor, ingresa una URL de imagen válida.',
            });
            return;
        }

        setIsSaving(true);
        try {
            await updateLogoUrl(firestore, newLogoUrl);
            toast({
                title: '¡Logo actualizado!',
                description: 'El nuevo logo se mostrará en toda la aplicación.',
            });
            setNewLogoUrl(''); // Clear input after saving
        } catch (error: any) {
            console.error('Error updating logo URL:', error);
            toast({
                variant: 'destructive',
                title: 'Error al guardar la URL',
                description: error.message || 'Hubo un problema al guardar la nueva URL del logo. Revisa las reglas de Firestore.',
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><ImageIcon />Logo del Sistema</CardTitle>
                <CardDescription>Gestiona el logo que se muestra en toda la aplicación pegando una URL de imagen.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                    <Label>Vista Previa del Logo</Label>
                    <div className="relative flex h-24 w-full items-center justify-center rounded-md border bg-muted/50 p-4">
                        {previewUrl ? (
                            <NextImage src={previewUrl} alt="Logo preview" layout="fill" objectFit="contain" />
                        ) : isLogoLoading ? (
                             <Loader2 className="animate-spin text-muted-foreground" />
                        ) : (
                            <p className="text-sm text-muted-foreground">No hay logo configurado</p>
                        )}
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="logo-url">URL del Nuevo Logo</Label>
                    <div className='flex items-center gap-2'>
                        <LinkIcon className='text-muted-foreground' />
                        <Input 
                            id="logo-url" 
                            type="url"
                            placeholder="https://ejemplo.com/mi-logo.png"
                            value={newLogoUrl}
                            onChange={handleUrlChange}
                        />
                    </div>
                    <p className="text-xs text-muted-foreground">Sube tu logo a un servicio como Imgur y pega la dirección de la imagen aquí.</p>
                </div>
                <Button onClick={handleSaveLogo} disabled={isSaving || !newLogoUrl}>
                    {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
                    {isSaving ? 'Guardando...' : 'Guardar Nuevo Logo'}
                </Button>
            </CardContent>
        </Card>
    );
}

function RecaptchaSettingsCard() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const recaptchaConfigRef = useMemoFirebase(() => firestore ? doc(firestore, 'config', 'recaptcha') : null, [firestore]);
    const { data: config, isLoading } = useDoc<RecaptchaConfig>(recaptchaConfigRef);

    const [enabled, setEnabled] = React.useState(false);
    const [siteKey, setSiteKey] = React.useState('');
    const [secretKey, setSecretKey] = React.useState('');
    const [isSaving, setIsSaving] = React.useState(false);

    React.useEffect(() => {
        if (config) {
            setEnabled(config.enabled);
            setSiteKey(config.siteKey);
            setSecretKey(config.secretKey);
        }
    }, [config]);

    const handleSave = async () => {
        if (!firestore) return;
        setIsSaving(true);
        const newConfig: RecaptchaConfig = {
            enabled,
            siteKey,
            secretKey,
            updatedAt: serverTimestamp(),
        };
        try {
            await setDoc(recaptchaConfigRef, newConfig, { merge: true });
            toast({ title: 'Configuración de reCAPTCHA guardada.' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error al guardar', description: 'No se pudo guardar la configuración de reCAPTCHA.' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Shield />Google reCAPTCHA</CardTitle>
                <CardDescription>Protege tu página de inicio de sesión contra bots.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border p-3">
                    <Label htmlFor="recaptcha-enabled">Habilitar reCAPTCHA en el Login</Label>
                    <Switch id="recaptcha-enabled" checked={enabled} onCheckedChange={setEnabled} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="siteKey">Clave del Sitio (Site Key)</Label>
                    <Input id="siteKey" value={siteKey} onChange={(e) => setSiteKey(e.target.value)} placeholder="6L..." />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="secretKey">Clave Secreta (Secret Key)</Label>
                    <Input id="secretKey" type="password" value={secretKey} onChange={(e) => setSecretKey(e.target.value)} placeholder="••••••••" />
                </div>
                <Button onClick={handleSave} disabled={isSaving || isLoading}>
                    {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
                    {isSaving ? 'Guardando...' : 'Guardar Configuración de reCAPTCHA'}
                </Button>
            </CardContent>
        </Card>
    );
}

function ApiKeysSettingsCard() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const apiKeysConfigRef = useMemoFirebase(() => firestore ? doc(firestore, 'config', 'apiKeys') : null, [firestore]);
    const { data: config, isLoading } = useDoc<ApiKeysConfig>(apiKeysConfigRef);

    const [sunatApiKey, setSunatApiKey] = React.useState('');
    const [isSaving, setIsSaving] = React.useState(false);

    React.useEffect(() => {
        if (config) {
            setSunatApiKey(config.sunat);
        }
    }, [config]);

    const handleSave = async () => {
        if (!firestore) return;
        setIsSaving(true);
        const newConfig: ApiKeysConfig = {
            sunat: sunatApiKey,
            updatedAt: serverTimestamp(),
        };
        try {
            await setDoc(apiKeysConfigRef, newConfig, { merge: true });
            toast({ title: 'Claves de API guardadas.' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error al guardar', description: 'No se pudo guardar la configuración de API.' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><KeyRound />Claves de API de Terceros</CardTitle>
                <CardDescription>Gestiona las claves para integraciones con servicios externos.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="sunat-key">API Key de SUNAT</Label>
                    <Input id="sunat-key" type="password" value={sunatApiKey} onChange={(e) => setSunatApiKey(e.target.value)} placeholder="Pega tu clave de API de SUNAT aquí" />
                    <p className="text-xs text-muted-foreground">Esta clave se usará para la búsqueda de RUC.</p>
                </div>
                <Button onClick={handleSave} disabled={isSaving || isLoading}>
                    {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
                    {isSaving ? 'Guardando...' : 'Guardar Claves de API'}
                </Button>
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
            return;
        }
        if (user.role !== 'Administrator') {
            router.push('/dashboard');
        }
    }, [user, router]);

    if (!user || user.role !== 'Administrator') {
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
  
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header title="Configuración del Sistema" />
            <div className="flex-1 space-y-6 p-4 md:p-6">
                <div className="grid gap-6 lg:grid-cols-1 xl:grid-cols-2">
                    <div className="space-y-6">
                        <MesaSettingsCard />
                        <ApiKeysSettingsCard />
                    </div>
                    <div className="space-y-6">
                        <LogoSettingsCard />
                        <RecaptchaSettingsCard />
                        {/* More settings cards can be added here */}
                    </div>
                </div>
            </div>
        </div>
    );
}
