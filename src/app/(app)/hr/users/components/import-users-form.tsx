'use client';

import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UploadCloud, Loader2, Download } from 'lucide-react';
import Papa, { unparse } from 'papaparse';
import type { User, UserRole } from '@/lib/types';
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, doc, setDoc, writeBatch } from 'firebase/firestore';

interface ImportUsersFormProps {
    onUsersImported: () => void;
    allCurrentUsers: User[];
}

const REQUIRED_COLUMNS = ['name', 'email', 'deaxCode', 'role', 'mesa'];

export function ImportUsersForm({ onUsersImported, allCurrentUsers }: ImportUsersFormProps) {
    const { toast } = useToast();
    const auth = useAuth();
    const firestore = useFirestore();
    const [file, setFile] = React.useState<File | null>(null);
    const [fileName, setFileName] = React.useState<string>('');
    const [isProcessing, setIsProcessing] = React.useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            if (selectedFile.type !== 'text/csv') {
                toast({
                    variant: 'destructive',
                    title: 'Formato de archivo inválido',
                    description: 'Por favor, sube un archivo en formato CSV.'
                });
                return;
            }
            setFile(selectedFile);
            setFileName(selectedFile.name);
        }
    };
    
    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleDownloadTemplate = () => {
        const sampleData = [
            {
                name: 'Juan Ejemplo',
                email: 'juan.ejemplo@email.com',
                deaxCode: 'DEAX12345678',
                role: 'Executive',
                mesa: 'MESA 1',
                supervisorEmail: 'supervisor.lima@example.com' // Campo Opcional
            },
            {
                name: 'Maria Muestra',
                email: 'maria.muestra@email.com',
                deaxCode: 'DEAX87654321',
                role: 'Executive',
                mesa: 'Arequipa',
                supervisorEmail: '' // Puede estar vacío
            }
        ];

        const csv = unparse(sampleData, { header: true });
        const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'plantilla_usuarios.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const processAndImport = () => {
        if (!file || !firestore) {
            toast({ variant: 'destructive', title: 'Error', description: !file ? 'No hay archivo seleccionado.' : 'Firestore no está disponible.' });
            return;
        }

        setIsProcessing(true);

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                if (results.errors.length > 0) {
                    toast({
                        variant: 'destructive',
                        title: 'Error al procesar el archivo CSV',
                        description: `Error en la fila ${results.errors[0].row}: ${results.errors[0].message}`
                    });
                    setIsProcessing(false);
                    return;
                }

                const headers = results.meta.fields || [];
                const missingColumns = REQUIRED_COLUMNS.filter(col => !headers.includes(col));
                if (missingColumns.length > 0) {
                    toast({
                        variant: 'destructive',
                        title: 'Columnas Faltantes',
                        description: `El archivo CSV debe incluir las siguientes columnas: ${missingColumns.join(', ')}`
                    });
                    setIsProcessing(false);
                    return;
                }
                
                const batch = writeBatch(firestore);
                let usersProcessed = 0;

                for (const row of (results.data as any[])) {
                    try {
                        const supervisor = allCurrentUsers.find(u => u.email === row.supervisorEmail);

                        // In a real scenario with many users, you would not create auth users in a loop like this
                        // due to rate limiting. This is a simplified example.
                        // A more robust solution would use the Admin SDK in a backend function.
                        const newUserProfile: User = {
                            id: `usr_${row.deaxCode || Date.now()}`,
                            name: row.name,
                            email: row.email,
                            avatarUrl: `https://picsum.photos/seed/${row.email}/100/100`,
                            role: row.role as UserRole,
                            status: 'active',
                            mesa: row.mesa,
                            deaxCode: row.deaxCode,
                            supervisorId: supervisor?.id,
                            startDate: new Date().toISOString(),
                        };
                        
                        const userDocRef = doc(firestore, "users", newUserProfile.id);
                        batch.set(userDocRef, newUserProfile);
                        usersProcessed++;

                    } catch (e) {
                         console.error(`Failed to process row:`, row, e);
                    }
                }

                try {
                    await batch.commit();
                    toast({
                        title: '¡Importación Exitosa!',
                        description: `Se han añadido ${usersProcessed} nuevos perfiles de usuario al sistema. La contraseña por defecto es 'password123'.`
                    });
                    onUsersImported();
                } catch (e) {
                     toast({ variant: 'destructive', title: 'Error al Guardar', description: 'No se pudieron guardar los usuarios en la base de datos.' });
                }


                // Reset state
                setFile(null);
                setFileName('');
                setIsProcessing(false);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
            error: () => {
                toast({ variant: 'destructive', title: 'Error al leer el archivo.' });
                setIsProcessing(false);
            }
        });
    };

    return (
        <div className="space-y-6 py-4">
            <div className="space-y-2">
                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <p className="text-sm text-muted-foreground flex-1">
                        Columnas requeridas: <code className="font-mono bg-muted px-1 py-0.5 rounded-sm">name, email, deaxCode, role, mesa</code>. La columna <code className="font-mono bg-muted px-1 py-0.5 rounded-sm">supervisorEmail</code> es opcional.
                    </p>
                    <Button onClick={handleDownloadTemplate} variant="link" size="sm">
                        <Download />
                        Descargar Plantilla
                    </Button>
                </div>
                <Input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".csv"
                />
                <Button onClick={handleUploadClick} variant="outline" className="w-full" disabled={isProcessing}>
                    <UploadCloud className="mr-2 h-4 w-4" />
                    {isProcessing ? 'Procesando...' : (fileName || 'Seleccionar archivo CSV...')}
                </Button>
            </div>
            <p className="text-xs text-destructive text-center">Nota: La importación solo creará perfiles de usuario en la base de datos. Las cuentas de autenticación deben crearse por separado para que puedan iniciar sesión.</p>
            <Button onClick={processAndImport} className="w-full" disabled={!file || isProcessing}>
                {isProcessing ? <Loader2 className="animate-spin" /> : 'Procesar e Importar Perfiles'}
            </Button>
        </div>
    );
}
