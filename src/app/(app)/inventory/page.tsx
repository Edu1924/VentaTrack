'use client';
import * as React from 'react';
import { Header } from '@/components/layout/header';
import { useDashboard } from '@/app/(app)/layout';
import { PosInventoryTable } from './components/pos-inventory-table';
import { List, Warehouse, Briefcase, Users, ShoppingCart } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { User, PosDevice } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useFirestore } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const chunkArray = <T,>(arr: T[], size: number) =>
    Array.from({ length: Math.ceil(arr.length / size) }, (v, i) =>
        arr.slice(i * size, i * size + size)
);


export default function InventoryPage() {
  const { user } = useDashboard();
  const firestore = useFirestore();
  const [activeFilter, setActiveFilter] = useState<'all' | 'warehouse' | 'supervisors' | 'executives' | 'sold'>('all');

  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [visibleDevices, setVisibleDevices] = useState<PosDevice[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch relevant users
  useEffect(() => {
     if (!user || !firestore) return;
     
     const usersCollectionRef = collection(firestore, 'users');
     let userQueries: any[] = [query(usersCollectionRef, where('__name__', '==', user.id))];

    if (user.role === 'Supervisor') {
        userQueries.push(query(usersCollectionRef, where('supervisorId', '==', user.id)));
    } else if (user.role === 'Coordinator') {
        const managedSupervisorIds = user.team || [];
        if (managedSupervisorIds.length > 0) {
            userQueries.push(query(usersCollectionRef, where('supervisorId', 'in', managedSupervisorIds)));
            const supervisorIdChunks = chunkArray(managedSupervisorIds, 30);
            supervisorIdChunks.forEach(chunk => {
                userQueries.push(query(usersCollectionRef, where('__name__', 'in', chunk)));
            });
        }
    } else if (user.role === 'Administrator' || user.role === 'HR') {
        // Admins/HR will fetch all users for the user map
        userQueries.push(query(usersCollectionRef));
    }

    const fetchUsers = async () => {
        try {
            const querySnapshots = await Promise.all(userQueries);
            const usersMap = new Map<string, User>();
            querySnapshots.forEach(snapshot => {
                snapshot.forEach(doc => {
                    if (!usersMap.has(doc.id)) {
                        usersMap.set(doc.id, { id: doc.id, ...doc.data() } as User);
                    }
                });
            });
             setAllUsers(Array.from(usersMap.values()));
        } catch (e) {
            console.error("Failed to fetch users", e);
        }
    }
    fetchUsers();
  }, [user, firestore]);

  const usersById = useMemo(() => {
    if (!allUsers) return {};
    return allUsers.reduce((acc, u) => {
      if (u.id) acc[u.id] = u;
      return acc;
    }, {} as Record<string, User>);
  }, [allUsers]);

  // Fetch relevant devices
  useEffect(() => {
    if (!user || allUsers.length === 0 || !firestore) return;

    setLoading(true);
    const devicesCollectionRef = collection(firestore, 'posDevices');
    const queries: any[] = [];
    
    // Admins and HR can see everything.
    if (user.role === 'Administrator' || user.role === 'HR') {
      queries.push(query(devicesCollectionRef));
    } else {
      let teamIDs: string[] = allUsers.map(u => u.id);
      
      if (teamIDs.length > 0) {
        const idChunks = chunkArray(teamIDs, 30);
        idChunks.forEach(chunk => {
            queries.push(query(devicesCollectionRef, where('possessedBy', 'in', chunk)));
        });
      }
      
      const teamDeaxCodes = allUsers.map(u => u.deaxCode).filter(Boolean) as string[];
      if (teamDeaxCodes.length > 0) {
         const deaxChunks = chunkArray(teamDeaxCodes, 30);
         deaxChunks.forEach(chunk => {
            queries.push(query(devicesCollectionRef, where('cod_vendedor', 'in', chunk)));
         });
      }
    }
    
    const fetchDevices = async () => {
       if (queries.length === 0) {
           setVisibleDevices([]);
           setLoading(false);
           return;
       }
        try {
            const querySnapshots = await Promise.all(queries);
            const devicesMap = new Map<string, PosDevice>();
            querySnapshots.forEach(snapshot => {
                snapshot.forEach(doc => {
                    if (!devicesMap.has(doc.id)) {
                        devicesMap.set(doc.id, { num_serie: doc.id, ...doc.data() } as PosDevice);
                    }
                });
            });
            setVisibleDevices(Array.from(devicesMap.values()));
        } catch (error) {
            console.error("Error fetching inventory devices:", error);
            setVisibleDevices([]);
        } finally {
            setLoading(false);
        }
    };

    fetchDevices();

  }, [user, allUsers, firestore]);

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
        {loading ? (
          <Card>
            <CardContent className='p-6'>Cargando inventario...</CardContent>
          </Card>
        ) : (
          <PosInventoryTable devices={visibleDevices} summaryFilter={activeFilter} />
        )}
      </div>
    </div>
  );
}
