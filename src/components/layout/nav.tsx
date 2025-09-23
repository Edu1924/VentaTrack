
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
  UserSearch,
  Mail,
  Wallet,
  UploadCloud,
} from 'lucide-react';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import { useDashboard } from '@/app/(app)/layout';
import type { UserRole } from '@/lib/types';
import { clearActiveUser } from '@/lib/session';

// Defines which routes are available for each role
const navConfig: { [key in UserRole]: string[] } = {
    Administrator: ['/dashboard', '/settings', '/hr/attendance', '/hr/users', '/leads', '/sales/new', '/sales/reports', '/inventory', '/inventory/assign', '/inventory/new', '/offers', '/incentives', '/culqi-info', '/commissions', '/profile', '/logout', '/login'],
    Coordinator: ['/dashboard', '/settings', '/attendance', '/hr/attendance', '/leads', '/sales/new', '/sales/reports', '/inventory', '/inventory/assign', '/offers', '/incentives', '/culqi-info', '/commissions', '/profile', '/logout', '/login'],
    Supervisor: ['/dashboard', '/settings', '/attendance', '/hr/attendance', '/leads', '/sales/new', '/sales/reports', '/inventory', '/inventory/assign', '/offers', '/incentives', '/culqi-info', '/profile', '/logout', '/login'],
    Executive: ['/dashboard', '/settings', '/attendance', '/leads', '/sales/new', '/sales/reports', '/inventory', '/offers', '/incentives', '/culqi-info', '/profile', '/logout', '/login'],
    HR: ['/hr/attendance', '/hr/users', '/settings', '/profile', '/logout', '/login'],
};

// Defines all possible navigation items in the app
const allNavItems = [
  // Main Routes
  { href: '/dashboard', icon: LayoutGrid, label: 'Dashboard', group: 'main' },
  { href: '/attendance', icon: CheckCircle2, label: 'Mi Asistencia', group: 'main' },
  { href: '/leads', icon: Contact, label: 'Prospectos', group: 'main' },
  { href: '/sales/new', icon: ShoppingCart, label: 'Nueva Venta', group: 'main' },
  { href: '/sales/reports', icon: UploadCloud, label: 'Reporte de Ventas', group: 'main' },
  { href: '/inventory', icon: Briefcase, label: 'Inventario', group: 'main' },
  { href: '/offers', icon: Tags, label: 'Ofertas', group: 'main' },
  { href: '/incentives', icon: Gift, label: 'Incentivos', group: 'main' },
  { href: '/culqi-info', icon: BookOpen, label: 'Info Culqi', group: 'main' },
  
  // HR Routes (sub-routes are not shown in main nav)
  { href: '/hr/attendance', icon: Users, label: 'Asistencia Equipo', group: 'hr' },
  { href: '/hr/users', icon: UserSearch, label: 'Personal', group: 'hr' },
  { href: '/commissions', icon: Wallet, label: 'Comisiones', group: 'hr' },
  
  // Hidden/Action routes (won't be rendered in loops, but used for permission checks)
  { href: '/inventory/assign', icon: CheckCheck, label: 'Asignar POS', group: 'none' },
  { href: '/inventory/new', icon: PlusCircle, label: 'Registrar POS', group: 'none' },

  // User/Auth routes
  { href: '/profile', icon: User, label: 'Mi Perfil', group: 'user' },
  { href: '/settings', icon: Cog, label: 'Configuración', group: 'user' },
  { href: '/login', icon: Replace, label: 'Cambiar Usuario', group: 'user', onClick: clearActiveUser },
  { href: '/logout', icon: LogOut, label: 'Cerrar Sesión', group: 'user' },
];


export function Nav() {
  const pathname = usePathname();
  const { user } = useDashboard();
  
  if (!user) {
    return null; // Or a loading skeleton
  }

  const userRole = user.role;
  const userNav = navConfig[userRole] || [];

  const isVisible = (href: string) => userNav.includes(href);
  
  const mainNavItems = allNavItems.filter(item => item.group === 'main' && isVisible(item.href));
  const hrNavItems = allNavItems.filter(item => item.group === 'hr' && isVisible(item.href));
  const userNavItems = allNavItems.filter(item => item.group === 'user' && isVisible(item.href));

  const hrGroupName = user.role === 'Administrator' ? 'Admin' : 'Coordinación';

  return (
    <>
    <SidebarMenu className='flex-1'>
      {mainNavItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname.startsWith(item.href) && (item.href !== '/dashboard' || pathname === '/dashboard')}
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
          <SidebarGroupLabel>{hrGroupName}</SidebarGroupLabel>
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
