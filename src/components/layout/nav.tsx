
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
  CheckCheck,
  Cog,
  PlusCircle,
  Replace,
} from 'lucide-react';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import { user } from '@/lib/data';
import type { UserRole } from '@/lib/types';
import { clearActiveUser } from '@/lib/session';

const navConfig: { [key in UserRole]: string[] } = {
    Administrator: ['/dashboard', '/hr/attendance', '/hr/users', '/hr/settings', '/leads', '/sales/new', '/inventory', '/inventory/assign', '/inventory/new', '/offers', '/incentives', '/culqi-info', '/profile', '/logout', '/login'],
    Coordinator: ['/dashboard', '/attendance', '/hr/attendance', '/leads', '/sales/new', '/inventory', '/inventory/assign', '/offers', '/incentives', '/culqi-info', '/profile', '/logout', '/login'],
    Supervisor: ['/dashboard', '/hr/attendance', '/inventory', '/inventory/assign', '/offers', '/incentives', '/culqi-info', '/profile', '/logout', '/login'],
    Executive: ['/dashboard', '/attendance', '/leads', '/sales/new', '/inventory', '/offers', '/incentives', '/culqi-info', '/profile', '/logout', '/login'],
    HR: ['/hr/attendance', '/hr/users', '/hr/settings', '/profile', '/logout', '/login'],
};


const allNavItems = [
  { href: '/dashboard', icon: LayoutGrid, label: 'Dashboard' },
  { href: '/attendance', icon: CheckCircle2, label: 'Mi Asistencia' },
  { href: '/hr/attendance', icon: Users, label: 'Asistencia Equipo' },
  { href: '/hr/users', icon: UserCog, label: 'Personal' },
  { href: '/hr/settings', icon: Cog, label: 'Configuración'},
  { href: '/leads', icon: Contact, label: 'Prospectos' },
  { href: '/sales/new', icon: ShoppingCart, label: 'Nueva Venta' },
  { href: '/inventory', icon: Briefcase, label: 'Inventario' },
  { href: '/inventory/assign', icon: CheckCheck, label: 'Asignar POS' },
  { href: '/inventory/new', icon: PlusCircle, label: 'Registrar POS' },
  { href: '/offers', icon: Tags, label: 'Ofertas' },
  { href: '/incentives', icon: Gift, label: 'Incentivos' },
  { href: '/culqi-info', icon: BookOpen, label: 'Info Culqi' },
  { href: '/profile', icon: User, label: 'Mi Perfil' },
  { href: '/login', icon: Replace, label: 'Cambiar Usuario', onClick: clearActiveUser },
  { href: '/logout', icon: LogOut, label: 'Cerrar Sesión' },
];

const mainRoutes = [
    '/dashboard', '/attendance', '/leads',
    '/sales/new', '/inventory', '/offers', '/incentives', '/culqi-info'
];
// Note: /inventory/assign and /inventory/new are not main routes

const hrRoutes = ['/hr/attendance', '/hr/users', '/hr/settings'];

export function Nav() {
  const pathname = usePathname();
  const userRole = user.role;
  const userNav = navConfig[userRole] || [];

  const isVisible = (href: string) => userNav.includes(href);
  
  const mainNavItems = allNavItems.filter(item => mainRoutes.includes(item.href) && isVisible(item.href));
  const hrNavItems = allNavItems.filter(item => hrRoutes.includes(item.href) && isVisible(item.href));
  const userNavItems = allNavItems.filter(item => ['/profile', '/logout', '/login'].includes(item.href) && isVisible(item.href));
  
  const isHrSectionActive = hrRoutes.some(route => pathname.startsWith(route));

  return (
    <>
    <SidebarMenu className='flex-1'>
      {mainNavItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname.startsWith(item.href)}
            tooltip={item.label}
          >
            <Link href={item.href} onClick={item.onClick}>
              <item.icon />
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}

      {hrNavItems.length > 0 && (
        <SidebarGroup>
          <SidebarGroupLabel>RR.HH.</SidebarGroupLabel>
          <SidebarGroupContent>
            {hrNavItems.map((item) => (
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
          </SidebarGroupContent>
        </SidebarGroup>
      )}

    </SidebarMenu>
    <SidebarMenu>
        {userNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={item.label}
                >
                <Link href={item.href} onClick={item.onClick}>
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
