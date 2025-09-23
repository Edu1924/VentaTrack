
'use client';
import { Header } from '@/components/layout/header';
import { allPosDevices } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import { PosInventoryTable } from './components/pos-inventory-table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { HandCoins, PlusCircle, UserCheck, Warehouse, Users, ShoppingCart, Briefcase } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { PosDevice, User } from '@/lib/types';
import { allUsers } from '@/lib/data';


export default function InventoryPage() {
  const { user } = useDashboard();

  const canAssignToExecutive = useMemo(() => user && ['Supervisor', 'Coordinator', 'Administrator'].includes(user.role), [user]);
  const canAssignToSupervisor = useMemo(() => user && ['Coordinator', 'Administrator', 'HR'].includes(user.role), [user]);
  const canRegisterNew = useMemo(() => user && user.role === 'Administrator', [user]);

  const usersById = useMemo(() => {
    return allUsers.reduce((acc, u) => {
      if (u.id) acc[u.id] = u;
      return acc;
    }, {} as Record<string, User>);
  }, []);

  const inventoryStats = useMemo(() => {
    if (!user) return { warehouse: 0, supervisors: 0, executives: 0, sold: 0, total: 0 };
    
    // Admins and HR see everything
    const relevantDevices = (user.role === 'Administrator' || user.role === 'HR') 
      ? allPosDevices 
      : allPosDevices.filter(d => {
          const possessor = d.possessedBy ? usersById[d.possessedBy] : null;
          const seller = d.assignedTo ? allUsers.find(u => u.name === d.assignedTo) : null;

          if (user.role === 'Coordinator') {
            const teamSupervisorIds = user.team || [];
            return (possessor && (teamSupervisorIds.includes(possessor.supervisorId || '') || teamSupervisorIds.includes(possessor.id))) || 
                   (seller && teamSupervisorIds.includes(seller.supervisorId || ''));
          }
          if (user.role === 'Supervisor') {
            return (possessor && (possessor.supervisorId === user.id || possessor.id === user.id)) || 
                   (seller && seller.supervisorId === user.id);
          }
          if (user.role === 'Executive') {
            return (possessor && possessor.id === user.id) || (seller && seller.id === user.id);
          }
          return false;
      });

    return relevantDevices.reduce((acc, device) => {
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
                // Could be admin or HR, count as warehouse/central for simplicity
                acc.warehouse++;
            }
        } else if (device.assignmentStatus === 'Accepted') {
            acc.sold++;
        }
        return acc;
    }, { warehouse: 0, supervisors: 0, executives: 0, sold: 0, total: 0 });

  }, [user, usersById]);

  const statCards = [
    { title: "Stock en Almacén", value: inventoryStats.warehouse, icon: Warehouse, color: 'text-gray-500' },
    { title: "En Posesión (Supervisores)", value: inventoryStats.supervisors, icon: Briefcase, color: 'text-blue-500' },
    { title: "En Campo (Ejecutivos)", value: inventoryStats.executives, icon: Users, color: 'text-orange-500' },
    { title: "Dispositivos Vendidos", value: inventoryStats.sold, icon: ShoppingCart, color: 'text-green-500' }
  ];


  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Inventario de POS" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        
        <Card>
            <CardHeader>
                <CardTitle className='font-headline'>Resumen de Stock</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {statCards.map(stat => (
                    <Card key={stat.title}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                           <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                           <stat.icon className={`h-4 w-4 text-muted-foreground ${stat.color}`} />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <p className="text-xs text-muted-foreground">dispositivos</p>
                        </CardContent>
                    </Card>
                ))}
            </CardContent>
        </Card>

        {(canAssignToExecutive || canAssignToSupervisor || canRegisterNew) && (
            <div className='flex flex-col sm:flex-row justify-end gap-2'>
                {canRegisterNew && (
                    <Button asChild variant="outline">
                        <Link href="/inventory/new">
                            <PlusCircle />
                            Registrar Nuevo POS
                        </Link>
                    </Button>
                )}
                 {canAssignToSupervisor && (
                    <Button asChild>
                        <Link href="/inventory/assign-supervisor">
                            <UserCheck />
                            Asignar a Supervisor
                        </Link>
                    </Button>
                )}
                {canAssignToExecutive && (
                    <Button asChild>
                        <Link href="/inventory/assign">
                            <HandCoins />
                            Asignar a Ejecutivo
                        </Link>
                    </Button>
                )}
            </div>
        )}
        <PosInventoryTable devices={allPosDevices} />
      </main>
    </div>
  );
}
