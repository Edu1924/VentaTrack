
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { allUsers } from '@/lib/data';
import { setActiveUserId } from '@/lib/session';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { LogIn } from 'lucide-react';
import Image from 'next/image';

export default function LoginPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [selectedUserId, setSelectedUserId] = React.useState<string>('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUserId) {
            toast({
                variant: 'destructive',
                title: 'Selección Requerida',
                description: 'Por favor, selecciona un usuario para continuar.',
            });
            return;
        }

        const selectedUser = allUsers.find(u => u.id === selectedUserId);
        if (!selectedUser) return;

        setActiveUserId(selectedUserId);
        
        toast({
            title: '¡Sesión Iniciada!',
            description: `Has iniciado sesión como ${selectedUser.name}.`,
        });

        // Use a short delay to allow the toast to be seen before redirecting
        setTimeout(() => {
            router.push('/dashboard');
            // We use window.location.reload() to ensure the user object is re-evaluated
            setTimeout(() => window.location.reload(), 200); 
        }, 500);
    };

    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center space-y-4">
                 <Image src="/logo.svg" alt="VentaTrack Logo" width={80} height={80} className="mx-auto" data-ai-hint="logo" />
                <CardTitle className="font-headline text-2xl">Bienvenido a VentaTrack</CardTitle>
                <CardDescription>Selecciona un perfil para iniciar sesión y probar la aplicación.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="user-select">Perfil de Usuario</Label>
                        <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                            <SelectTrigger id="user-select">
                                <SelectValue placeholder="Selecciona un usuario..." />
                            </SelectTrigger>
                            <SelectContent>
                                {allUsers.map(user => (
                                    <SelectItem key={user.id} value={user.id!}>
                                        {user.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button type="submit" className="w-full" disabled={!selectedUserId}>
                        <LogIn />
                        Iniciar Sesión
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
