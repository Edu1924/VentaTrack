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
} from 'lucide-react';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { user } from '@/lib/data';
import type { UserRole } from '@/lib/types';

const navConfig: { [key in UserRole]: string[] } = {
    Administrator: ['/dashboard', '/hr/attendance', '/hr/users', '/leads', '/sales/new', '/inventory', '/inventory/assign', '/offers', '/incentives', '/culqi-info', '/profile', '/logout'],
    Coordinator: ['/dashboard', '/attendance', '/hr/attendance', '/leads', '/sales/new', '/inventory', '/inventory/assign', '/offers', '/incentives', '/culqi-info', '/profile', '/logout'],
    Supervisor: ['/dashboard', '/attendance', '/hr/attendance', '/leads', '/sales/new', '/inventory', '/inventory/assign', '/offers', '/incentives', '/culqi-info', '/profile', '/logout'],
    Executive: ['/dashboard', '/attendance', '/leads', '/sales/new', '/inventory', '/offers', '/incentives', '/culqi-info', '/profile', '/logout'],
    HR: ['/hr/attendance', '/hr/users', '/profile', '/logout'],
};


const allNavItems = [
  { href: '/dashboard', icon: LayoutGrid, label: 'Dashboard' },
  { href: '/attendance', icon: CheckCircle2, label: 'Mi Asistencia' },
  { href: '/hr/attendance', icon: Users, label: 'Asistencia Equipo' },
  { href: '/hr/users', icon: UserCog, label: 'Personal' },
  { href: '/leads', icon: Contact, label: 'Prospectos' },
  { href: '/sales/new', icon: ShoppingCart, label: 'Nueva Venta' },
  { href: '/inventory', icon: Briefcase, label: 'Inventario' },
  { href: '/inventory/assign', icon: CheckCheck, label: 'Asignar POS' },
  { href: '/offers', icon: Tags, label: 'Ofertas' },
  { href: '/incentives', icon: Gift, label: 'Incentivos' },
  { href: '/culqi-info', icon: BookOpen, label: 'Info Culqi' },
  { href: '/profile', icon: User, label: 'Mi Perfil' },
  { href: '/logout', icon: LogOut, label: 'Cerrar Sesión' },
];

const mainRoutes = [
    '/dashboard', '/attendance', '/hr/attendance', '/hr/users', '/leads',
    '/sales/new', '/inventory', '/inventory/assign', '/offers', '/incentives', '/culqi-info'
];

export function Nav() {
  const pathname = usePathname();
  const userRole = user.role;
  const userNav = navConfig[userRole] || [];

  const isVisible = (href: string) => userNav.includes(href);

  // For HR role, dashboard is not a main item, so we need a different logic
  const mainNavItems = user.role === 'HR'
    ? allNavItems.filter(item => ['/hr/attendance', '/hr/users'].includes(item.href) && isVisible(item.href))
    : allNavItems.filter(item => mainRoutes.includes(item.href) && isVisible(item.href));
  
  const userRoutes = user.role === 'HR' ? ['/profile', '/logout'] : ['/profile', '/logout'];
  const userNavItems = allNavItems.filter(item => userRoutes.includes(item.href) && isVisible(item.href));


  return (
    <>
    <SidebarMenu className='flex-1'>
      {mainNavItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname.startsWith(item.href) && (item.href !== '/inventory' || pathname === '/inventory')}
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
