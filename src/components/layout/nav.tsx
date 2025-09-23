
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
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
  Cog,
  ShoppingCart,
  Wallet,
  UploadCloud,
  UserSearch,
  HandCoins,
  CheckCheck,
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
    Administrator: ['/dashboard', '/sales/new', '/sales/reports', '/inventory', '/inventory/assign', '/inventory/assign-supervisor', '/hr/users', '/hr/attendance', '/commissions', '/offers', '/incentives', '/culqi-info', '/profile', '/settings', '/logout'],
    Coordinator: ['/dashboard', '/sales/new', '/sales/reports', '/inventory', '/inventory/assign', '/inventory/assign-supervisor', '/hr/users', '/hr/attendance', '/commissions', '/offers', '/incentives', '/culqi-info', '/profile', '/settings', '/logout'],
    Supervisor: ['/dashboard', '/attendance', '/leads', '/sales/new', '/inventory', '/inventory/assign', '/hr/attendance', '/offers', '/incentives', '/culqi-info', '/profile', '/settings', '/logout'],
    Executive: ['/dashboard', '/attendance', '/leads', '/sales/new', '/inventory', '/offers', '/incentives', '/culqi-info', '/profile', '/settings', '/logout'],
    HR: ['/hr/attendance', '/hr/users', '/profile', '/settings', '/logout', '/inventory/assign-supervisor'],
};

// Defines all possible navigation items in the app
const allNavItems = [
  // Main Routes
  { href: '/dashboard', icon: LayoutGrid, label: 'Dashboard', group: 'main' },
  { href: '/attendance', icon: CheckCircle2, label: 'Mi Asistencia', group: 'main' },
  { href: '/leads', icon: Contact, label: 'Prospectos', group: 'main' },
  
  // Sales Group
  { href: '/sales/new', icon: ShoppingCart, label: 'Nueva Venta', group: 'sales' },
  { href: '/sales/reports', icon: UploadCloud, label: 'Importar Reporte', group: 'sales' },
  
  // Inventory Group
  { href: '/inventory', icon: Briefcase, label: 'Inventario', group: 'inventory' },
  { href: '/inventory/assign', icon: HandCoins, label: 'Asignar a Ejecutivo', group: 'inventory' },
  { href: '/inventory/assign-supervisor', icon: CheckCheck, label: 'Asignar a Supervisor', group: 'inventory' },
  
  // HR / Team Group
  { href: '/hr/attendance', icon: Users, label: 'Asistencia Equipo', group: 'hr' },
  { href: '/hr/users', icon: UserSearch, label: 'Gestión de Personal', group: 'hr' },
  { href: '/commissions', icon: Wallet, label: 'Cálculo de Comisiones', group: 'hr' },
  
  // Resources Group
  { href: '/offers', icon: Tags, label: 'Ofertas Comerciales', group: 'resources' },
  { href: '/incentives', icon: Gift, label: 'Incentivos y Premios', group: 'resources' },
  { href: '/culqi-info', icon: BookOpen, label: 'Info Culqi', group: 'resources' },
  
  // User/Auth routes
  { href: '/profile', icon: User, label: 'Mi Perfil', group: 'user' },
  { href: '/settings', icon: Cog, label: 'Configuración', group: 'user' },
  { href: '/logout', icon: LogOut, label: 'Cerrar Sesión', group: 'user', onClick: clearActiveUser },
];

const navGroups = [
    { id: 'sales', label: 'Ventas' },
    { id: 'inventory', label: 'Inventario' },
    { id: 'hr', label: 'Equipo' },
    { id: 'resources', label: 'Recursos' },
]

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
  const userNavItems = allNavItems.filter(item => item.group === 'user' && isVisible(item.href));

  return (
    <>
    <div className="p-4">
        <Link href="/dashboard">
            <Image src="/logo.svg" alt="Evang Logo" width={160} height={48} className="w-32" />
        </Link>
    </div>
    <SidebarMenu className='flex-1'>
      {mainNavItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href} passHref legacyBehavior>
            <SidebarMenuButton
              isActive={pathname.startsWith(item.href) && (item.href !== '/dashboard' || pathname === '/dashboard')}
              tooltip={item.label}
              as="a"
            >
              <item.icon />
              <span>{item.label}</span>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      ))}

      {navGroups.map(group => {
          const groupItems = allNavItems.filter(item => item.group === group.id && isVisible(item.href));
          if (groupItems.length === 0) return null;

          return (
            <SidebarGroup key={group.id}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                {groupItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                     <Link href={item.href} passHref legacyBehavior>
                      <SidebarMenuButton
                        isActive={pathname.startsWith(item.href)}
                        tooltip={item.label}
                        as="a"
                      >
                        <item.icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                ))}
              </SidebarGroupContent>
            </SidebarGroup>
          );
      })}

    </SidebarMenu>
    <SidebarMenu>
        {userNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
               <Link href={item.href} passHref legacyBehavior onClick={item.onClick}>
                <SidebarMenuButton
                  isActive={pathname.startsWith(item.href)}
                  tooltip={item.label}
                  as="a"
                >
                    <item.icon />
                    <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
        ))}
    </SidebarMenu>
    </>
  );
}
