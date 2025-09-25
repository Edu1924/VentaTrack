
'use client';
import * as React from 'react';
import { Header } from '@/components/layout/header';
import { useDashboard } from '@/app/(app)/layout';
import { PosInventoryTable } from './components/pos-inventory-table';
import { List, Warehouse, Briefcase, Users, ShoppingCart } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { User, PosDevice } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function InventoryPage() {
  const { user } = useDashboard();
  const firestore = useFirestore();
  const [activeFilter, setActiveFilter] = useState<'all' | 'warehouse' | 'supervisors' | 'executives' | 'sold'>('all');

  const usersCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);
  const { data: allUsers } = useCollection<User>(usersCollectionRef, !!firestore);

  const devicesCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'posDevices') : null, [firestore]);
  const { data: allPosDevices } = useCollection<PosDevice>(devicesCollectionRef, !!firestore);


  const usersById = useMemo(() => {
    if (!allUsers) return {};
    return allUsers.reduce((acc, u) => {
      if (u.id) acc[u.id] = u;
      return acc;
    }, {} as Record<string, User>);
  }, [allUsers]);
  
  const getTeamMemberIDs = React.useCallback((currentUser: User): string[] => {
    if (!currentUser || !allUsers) return [];
    
    let teamIDs: string[] = [currentUser.id];

    if (currentUser.role === 'Supervisor') {
        const myExecutives = allUsers.filter(u => u.supervisorId === currentUser.id);
        teamIDs.push(...myExecutives.map(u => u.id));
    } else if (currentUser.role === 'Coordinator') {
        const mySupervisorIDs = currentUser.team || [];
        teamIDs.push(...mySupervisorIDs);
        const myExecutives = allUsers.filter(u => u.supervisorId && mySupervisorIDs.includes(u.supervisorId));
        teamIDs.push(...myExecutives.map(u => u.id));
    }
    
    return teamIDs;
  }, [allUsers]);

  const visibleDevices = useMemo(() => {
    if (!user || !allPosDevices || !allUsers) return [];
    if (user.role === 'Administrator' || user.role === 'HR') {
      return allPosDevices;
    }
    
    const teamIDs = getTeamMemberIDs(user);
    
    return allPosDevices.filter(d => {
        const isPossessedByTeam = d.possessedBy && teamIDs.includes(d.possessedBy);
        const sellingUser = allUsers.find(u => u.deaxCode === d.cod_vendedor);
        const isSoldByTeam = sellingUser && teamIDs.includes(sellingUser.id);
        
        return isPossessedByTeam || isSoldByTeam;
    });

  }, [user, allPosDevices, allUsers, getTeamMemberIDs]);

  const inventoryStats = useMemo(() => {
    return (visibleDevices || []).reduce((acc, device) => {
        acc.total++;
        if (device.assignmentStatus === 'Unassigned') {
            acc.warehouse++;
        } else if (device.assignmentStatus === 'In Possession') {
            const possessor = device.possessedBy ? usersById[device.possessedBy] : null;
            if (possessor?.role === 'Supervisor' || possessor?.role === 'Coordinator') {
                acc.supervisors++;
            } else if (possessor?.role === 'Executive') {
                acc.executives++;
            } else {
                acc.warehouse++;
            }
        } else if (device.assignmentStatus === 'Accepted') {
            acc.sold++;
        }
        return acc;
    }, { warehouse: 0, supervisors: 0, executives: 0, sold: 0, total: 0 });

  }, [visibleDevices, usersById]);

  const statCards = [
    { id: 'all', title: "Inventario Total", value: inventoryStats.total, icon: List, color: 'text-primary' },
    { id: 'warehouse', title: "Stock en Almacén", value: inventoryStats.warehouse, icon: Warehouse, color: 'text-gray-500' },
    { id: 'supervisors', title: "En Posesión (Supervisores)", value: inventoryStats.supervisors, icon: Briefcase, color: 'text-blue-500' },
    { id: 'executives', title: "En Campo (Ejecutivos)", value: inventoryStats.executives, icon: Users, color: 'text-orange-500' },
    { id: 'sold', title: "Dispositivos Vendidos", value: inventoryStats.sold, icon: ShoppingCart, color: 'text-green-500' }
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Inventario de POS" />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        
        <Card>
            <CardHeader>
                <CardTitle className='font-headline'>Resumen de Stock</CardTitle>
                <CardDescription>Haz clic en una tarjeta para filtrar la tabla de detalles.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                {statCards.map(stat => (
                    <Card 
                        key={stat.id}
                        onClick={() => setActiveFilter(stat.id as any)}
                        className={cn(
                            "cursor-pointer transition-all hover:shadow-md hover:-translate-y-1",
                            activeFilter === stat.id && "ring-2 ring-primary shadow-lg"
                        )}
                    >
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                           <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                           <stat.icon className={cn("h-4 w-4 text-muted-foreground", stat.color)} />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <p className="text-xs text-muted-foreground">dispositivos</p>
                        </CardContent>
                    </Card>
                ))}
            </CardContent>
        </Card>
        <PosInventoryTable devices={visibleDevices} summaryFilter={activeFilter} />
      </div>
    </div>
  );
}
