
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { SidebarTrigger } from '@/components/ui/sidebar';
import React from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PlusCircle, ShoppingCart, Contact, CheckCircle2 } from 'lucide-react';
import { useDashboard } from '@/app/(app)/layout';
import type { UserRole } from '@/lib/types';

export interface HeaderProps {
  title: string;
  actions?: React.ReactNode;
}

// Defines which quick actions are available for each role
const quickActionsConfig: { [key in UserRole | 'default']?: { href: string, label: string, icon: React.ElementType }[] } = {
    Administrator: [
        { href: '/sales/new', label: 'Nueva Venta', icon: ShoppingCart },
        { href: '/hr/users', label: 'Nuevo Usuario', icon: PlusCircle },
        { href: '/inventory/new', label: 'Nuevo Inventario', icon: PlusCircle },
    ],
    Coordinator: [
        { href: '/sales/new', label: 'Nueva Venta', icon: ShoppingCart },
        { href: '/leads', label: 'Añadir Prospecto', icon: Contact },
        { href: '/inventory/assign', label: 'Asignar POS', icon: PlusCircle },
    ],
    Supervisor: [
        { href: '/sales/new', label: 'Nueva Venta', icon: ShoppingCart },
        { href: '/leads', label: 'Añadir Prospecto', icon: Contact },
        { href: '/attendance', label: 'Marcar Asistencia', icon: CheckCircle2 },
    ],
    Executive: [
        { href: '/sales/new', label: 'Nueva Venta', icon: ShoppingCart },
        { href: '/leads', label: 'Añadir Prospecto', icon: Contact },
        { href: '/attendance', label: 'Marcar Asistencia', icon: CheckCircle2 },
    ],
    HR: [
        { href: '/hr/users', label: 'Añadir Usuario', icon: PlusCircle },
    ],
    default: []
};


export function Header({ title, actions }: HeaderProps) {
  const pathname = usePathname();
  const { user } = useDashboard();
  
  const userActions = user ? quickActionsConfig[user.role] : quickActionsConfig.default;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-sidebar px-4 text-sidebar-foreground md:px-6">
      <div className="flex items-center gap-4">
        <div className="md:hidden">
          <SidebarTrigger />
        </div>
        <h1 className="font-headline text-xl font-semibold md:text-2xl">
          {title}
        </h1>
      </div>
      <div className="flex items-center gap-2">
            {/* Render custom actions for specific pages, like the dashboard bell */}
            {pathname === '/dashboard' && actions}
            
            {/* Quick Actions Menu */}
            {userActions && userActions.length > 0 && (
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className='border-primary/50 text-primary-foreground hover:bg-primary/20'>
                            <PlusCircle />
                            <span className="hidden sm:inline-block">Acciones Rápidas</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Crear Nuevo</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {userActions.map((action) => (
                             <DropdownMenuItem key={action.href} asChild>
                                <Link href={action.href}>
                                    <action.icon />
                                    {action.label}
                                </Link>
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
      </div>
    </header>
  );
}
