'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Briefcase,
  CheckCircle2,
  LayoutGrid,
  Tags,
  BookOpen,
  Gift,
  Contact,
  Users,
  User,
  LogOut,
  UserCog,
  ShoppingCart,
} from 'lucide-react';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { user } from '@/lib/data';
import type { UserRole } from '@/lib/types';

const mainNavItems = [
  { href: '/dashboard', icon: LayoutGrid, label: 'Dashboard' },
  { href: '/attendance', icon: CheckCircle2, label: 'Mi Asistencia', roles: ['Executive', 'Supervisor', 'Coordinator'] },
  { href: '/hr/attendance', icon: Users, label: 'Asistencia Equipo', roles: ['HR', 'Supervisor', 'Coordinator', 'Administrator'] },
  { href: '/hr/users', icon: UserCog, label: 'Personal', roles: ['HR', 'Administrator'] },
  { href: '/leads', icon: Contact, label: 'Prospectos' },
  { href: '/sales/new', icon: ShoppingCart, label: 'Nueva Venta', roles: ['Executive', 'Supervisor', 'Coordinator'] },
  { href: '/inventory', icon: Briefcase, label: 'Inventario' },
  { href: '/offers', icon: Tags, label: 'Ofertas' },
  { href: '/incentives', icon: Gift, label: 'Incentivos' },
  { href: '/culqi-info', icon: BookOpen, label: 'Info Culqi' },
];

const userNavItems = [
    { href: '/profile', icon: User, label: 'Mi Perfil' },
    { href: '/logout', icon: LogOut, label: 'Cerrar Sesión' },
]

export function Nav() {
  const pathname = usePathname();
  const userRole = user.role;

  const visibleMainItems = mainNavItems.filter(item => {
    if (!item.roles) return true; // Visible for all if no roles specified
    return (item.roles as UserRole[]).includes(userRole);
  });

  return (
    <>
    <SidebarMenu className='flex-1'>
      {visibleMainItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname.startsWith(item.href)}
            tooltip={item.label}
          >
            <Link href={item.href}>
              <item.icon />
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
    <SidebarMenu>
        {userNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={item.label}
                >
                <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        ))}
    </SidebarMenu>
    </>
  );
}
