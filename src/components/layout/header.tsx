
'use client';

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
import { PlusCircle, ShoppingCart, Contact, CheckCircle2, UserPlus, Briefcase, HandCoins } from 'lucide-react';
import { useDashboard } from '@/app/(app)/layout';
import type { UserRole } from '@/lib/types';

export interface HeaderProps {
  title: string;
}

const quickActionsConfig: { [key in UserRole | 'default']?: { href: string, label: string, icon: React.ElementType }[] } = {
    Administrator: [
        { href: '/sales/new', label: 'Nueva Venta', icon: ShoppingCart },
        { href: '/hr/users', label: 'Nuevo Usuario', icon: UserPlus },
        { href: '/inventory/new', label: 'Registrar POS', icon: Briefcase },
        { href: '/inventory/assign-supervisor', label: 'Asignar a Supervisor', icon: HandCoins},
    ],
    Coordinator: [
        { href: '/sales/new', label: 'Nueva Venta', icon: ShoppingCart },
        { href: '/leads', label: 'Añadir Prospecto', icon: Contact },
        { href: '/inventory/assign', label: 'Asignar a Ejecutivo', icon: HandCoins },
        { href: '/inventory/assign-supervisor', label: 'Asignar a Supervisor', icon: HandCoins},
    ],
    Supervisor: [
        { href: '/sales/new', label: 'Nueva Venta', icon: ShoppingCart },
        { href: '/leads', label: 'Añadir Prospecto', icon: Contact },
        { href: '/attendance', label: 'Marcar Asistencia', icon: CheckCircle2 },
        { href: '/inventory/assign', label: 'Asignar a Ejecutivo', icon: HandCoins },
    ],
    Executive: [
        { href: '/sales/new', label: 'Nueva Venta', icon: ShoppingCart },
        { href: '/leads', label: 'Añadir Prospecto', icon: Contact },
        { href: '/attendance', label: 'Marcar Asistencia', icon: CheckCircle2 },
    ],
    HR: [
        { href: '/hr/users', label: 'Añadir Usuario', icon: UserPlus },
        { href: '/inventory/assign-supervisor', label: 'Asignar a Supervisor', icon: HandCoins},
    ],
    default: []
};

export function Header({ title }: HeaderProps) {
  const { user } = useDashboard();
  const userActions = user ? (quickActionsConfig[user.role] || quickActionsConfig.default) : [];

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="md:hidden" />
        <h1 className="font-headline text-xl font-semibold md:text-2xl">
          {title}
        </h1>
      </div>
      <div className="flex items-center gap-2">
        {userActions && userActions.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button>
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
