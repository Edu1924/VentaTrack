
'use client';

import * as React from 'react';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useDashboard } from '@/app/(app)/layout';
import { Save, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { uploadLogo, useLogo } from '@/lib/firebase/logo';
import NextImage from 'next/image';
import { useFirestore } from '@/firebase';

function LogoSettingsCard() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { logoUrl, isLoading: isLogoLoading } = useLogo();
    const [newLogoFile, setNewLogoFile] = React.useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
    const [isUploading, setIsUploading] = React.useState(false);

    React.useEffect(() => {
        if (logoUrl) {
            setPreviewUrl(logoUrl);
        }
    }, [logoUrl]);
    
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setNewLogoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveLogo = async () => {
        if (!newLogoFile) {
            toast({
                variant: 'destructive',
                title: 'No se ha seleccionado ningún archivo',
                description: 'Por favor, elige un logo para subir.',
            });
            return;
        }

        setIsUploading(true);
        try {
            await uploadLogo(firestore, newLogoFile);
            toast({
                title: '¡Logo actualizado!',
                description: 'El nuevo logo se mostrará en toda la aplicación en breve.',
            });
            setNewLogoFile(null);
        } catch (error: any) {
            console.error('Error uploading logo:', error);
            toast({
                variant: 'destructive',
                title: 'Error al subir el logo',
                description: error.message || 'Hubo un problema al guardar el nuevo logo. Revisa las reglas de Storage e inténtalo de nuevo.',
            });
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><ImageIcon />Logo del Sistema</CardTitle>
                <CardDescription>Sube y gestiona el logo que se muestra en el inicio de sesión y la barra de navegación.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                    <Label>Vista Previa del Logo Actual</Label>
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
                    <Label htmlFor="logo-upload">Subir Nuevo Logo</Label>
                    <Input id="logo-upload" type="file" accept="image/png, image/jpeg, image/svg+xml, image/webp, image/gif" onChange={handleFileChange} />
                    <p className="text-xs text-muted-foreground">Recomendado: archivo PNG o SVG con fondo transparente.</p>
                </div>
                <Button onClick={handleSaveLogo} disabled={isUploading || !newLogoFile}>
                    {isUploading ? <Loader2 className="animate-spin" /> : <Save />}
                    {isUploading ? 'Guardando...' : 'Guardar Nuevo Logo'}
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
            <Header title="Configuración" />
            <div className="flex-1 space-y-6 p-4 md:p-6">
                <div className="grid gap-6 lg:grid-cols-1 xl:grid-cols-2">
                    <div className="space-y-6">
                        <LogoSettingsCard />
                    </div>
                </div>
            </div>
        </div>
    );
}
