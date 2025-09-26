
'use client';

import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, PlusCircle, Building } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, doc, updateDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import type { Mesa } from '@/lib/types';

export function MesaSettingsCard() {
    const { toast } = useToast();
    const firestore = useFirestore();

    const mesasCollectionRef = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'mesas'), orderBy('name')) : null,
        [firestore]
    );
    const { data: mesas, isLoading, forceRefresh } = useCollection<Mesa>(mesasCollectionRef);

    const [newMesaName, setNewMesaName] = React.useState('');
    const [isSaving, setIsSaving] = React.useState(false);

    const handleAddMesa = async () => {
        if (!newMesaName.trim() || !firestore) {
            toast({ variant: 'destructive', title: 'El nombre no puede estar vacío.' });
            return;
        }

        setIsSaving(true);
        try {
            await addDoc(collection(firestore, 'mesas'), {
                name: newMesaName.trim(),
                status: 'active',
                createdAt: serverTimestamp(),
            });
            toast({ title: 'Mesa Creada', description: `La mesa "${newMesaName}" ha sido añadida.` });
            setNewMesaName('');
            forceRefresh(); // Force a re-fetch of the collection
        } catch (error) {
            console.error("Error adding mesa: ", error);
            toast({ variant: 'destructive', title: 'Error al crear la mesa.' });
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleStatusToggle = async (mesa: Mesa) => {
        if (!firestore) return;
        
        const mesaRef = doc(firestore, 'mesas', mesa.id);
        const newStatus = mesa.status === 'active' ? 'inactive' : 'active';
        
        try {
            await updateDoc(mesaRef, { status: newStatus });
            toast({ title: 'Estado Actualizado', description: `La mesa "${mesa.name}" ahora está ${newStatus === 'active' ? 'activa' : 'inactiva'}.` });
            forceRefresh();
        } catch (error) {
             console.error("Error updating mesa status: ", error);
             toast({ variant: 'destructive', title: 'Error al actualizar.' });
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Building />Gestión de Mesas de Trabajo</CardTitle>
                <CardDescription>Añade nuevas mesas (sedes o equipos) y gestiona su estado. Las mesas inactivas no se podrán asignar a nuevos usuarios.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex gap-2">
                    <Input 
                        placeholder="Nombre de la nueva mesa..."
                        value={newMesaName}
                        onChange={(e) => setNewMesaName(e.target.value)}
                        disabled={isSaving}
                    />
                    <Button onClick={handleAddMesa} disabled={isSaving || !newMesaName.trim()}>
                        {isSaving ? <Loader2 className="animate-spin" /> : <PlusCircle />}
                        Añadir
                    </Button>
                </div>

                <div className="max-h-60 overflow-auto border rounded-lg">
                    <Table>
                        <TableHeader className="sticky top-0 bg-muted/50 backdrop-blur-sm">
                            <TableRow>
                                <TableHead>Nombre</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Activar/Desactivar</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center">
                                        <Loader2 className="mx-auto animate-spin" />
                                    </TableCell>
                                </TableRow>
                            ) : mesas && mesas.length > 0 ? (
                                mesas.map(mesa => (
                                    <TableRow key={mesa.id}>
                                        <TableCell className="font-medium">{mesa.name}</TableCell>
                                        <TableCell>
                                            <Badge variant={mesa.status === 'active' ? 'default' : 'secondary'} className={mesa.status === 'active' ? 'bg-green-500' : ''}>
                                                {mesa.status === 'active' ? 'Activa' : 'Inactiva'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                             <Switch
                                                checked={mesa.status === 'active'}
                                                onCheckedChange={() => handleStatusToggle(mesa)}
                                                aria-label={`Switch for ${mesa.name}`}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                 <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                                        No se han creado mesas de trabajo.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
