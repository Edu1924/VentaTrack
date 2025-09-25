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
  Cog,
  ShoppingCart,
  Wallet,
  LineChart,
  UserSearch,
  HandCoins,
  CheckCheck,
  PlusCircle,
  Rocket,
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
    Administrator: ['/dashboard', '/sales/new', '/sales/tracking', '/inventory', '/inventory/new', '/inventory/assign-supervisor', '/hr/users', '/hr/attendance', '/commissions', '/offers', '/incentives', '/culqi-info', '/deployment', '/profile', '/settings', '/logout'],
    Coordinator: ['/dashboard', '/sales/new', '/sales/tracking', '/inventory', '/inventory/assign', '/inventory/assign-supervisor', '/hr/users', '/hr/attendance', '/commissions', '/offers', '/incentives', '/culqi-info', '/deployment', '/profile', '/settings', '/logout'],
    Supervisor: ['/dashboard', '/attendance', '/leads', '/sales/new', '/sales/tracking', '/inventory', '/inventory/assign', '/hr/attendance', '/offers', '/incentives', '/culqi-info', '/deployment', '/profile', '/settings', '/logout'],
    Executive: ['/dashboard', '/attendance', '/leads', '/sales/new', '/sales/tracking', '/inventory', '/offers', '/incentives', '/culqi-info', '/deployment', '/profile', '/settings', '/logout'],
    HR: ['/hr/attendance', '/hr/users', '/profile', '/settings', '/logout', '/inventory/assign-supervisor', '/deployment'],
};

// Defines all possible navigation items in the app
const allNavItems = [
  // Main Routes
  { href: '/dashboard', icon: LayoutGrid, label: 'Dashboard', group: 'main' },
  { href: '/attendance', icon: CheckCircle2, label: 'Mi Asistencia', group: 'main' },
  { href: '/leads', icon: Contact, label: 'Prospectos', group: 'main' },
  
  // Sales Group
  { href: '/sales/new', icon: ShoppingCart, label: 'Nueva Venta', group: 'sales' },
  { href: '/sales/tracking', icon: LineChart, label: 'Seguimiento de Ventas', group: 'sales' },
  
  // Inventory Group
  { href: '/inventory', icon: Briefcase, label: 'Inventario General', group: 'inventory' },
  { href: '/inventory/new', icon: PlusCircle, label: 'Registrar POS', group: 'inventory' },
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
  { href: '/deployment', icon: Rocket, label: 'Guía de Despliegue', group: 'resources' },
  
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

const LogoSvg = () => (
    <svg viewBox="0 0 256.34 71.46" xmlns="http://www.w3.org/2000/svg" className="h-auto w-36 text-white">
      <path d="M12.28,71.46,0,50.13,13.62,31.42,27.35,50.13,15.07,71.46Zm1.34-3.52,9.3-13.23L13.62,38.31,4.32,54.71Z" fill="currentColor"/>
      <path d="M49.65,71.46H38.16V31.42h11.5c4.71,0,8.27,1.15,10.7,3.46,2.44,2.31,3.66,5.39,3.66,9.23,0,3.31-.89,6.08-2.67,8.32s-4.2,3.36-7.25,3.36h-4.46V71.46Zm-1.49-14.89h2.98c2.2,0,3.87-.5,5-1.5s1.7-2.48,1.7-4.42c0-2.06-.57-3.64-1.7-4.75s-2.8-.A1.66-5-1.66h-3Z" fill="currentColor"/>
      <path d="M97.16,71.46l-10.4-23.5-10.32,23.5H65.09L80.6,40.1,72.23,21.8h11.4l5,11.57,5-11.57h11.4L96.53,40.1,112.05,71.46Z" fill="currentColor"/>
      <path d="M117.84,71.46V31.42h10.32c8.42,0,12.63,4.12,12.63,12.35,0,8.24-4.2,12.35-12.63,12.35h-5.87v15.33Zm0-27.68v12.35h5.87c3.95,0,5.92-2.12,5.92-6.36s-1.97-6.36-5.92-6.36Z" fill="currentColor"/>
      <path d="M174.34,71.46,160.72,52.75V71.46H149.23V31.42h11.49l13.62,18.73V31.42h11.49V71.46Z" fill="currentColor"/>
      <path d="M211,71.46l-10.4-23.5-10.32,23.5H178.93l15.51-31.36-8.35-18.7h11.4l5,11.57,5-11.57h11.4l-8.35,18.7,15.51,31.36Z" fill="currentColor"/>
      <path d="M244.06,71.46H232V31.42h11.4l.35,3.46h.26c1.61-2.56,4.09-3.84,7.44-3.84,2.89,0,5.05,.8,6.48,2.4s2.15,3.85,2.15,6.75v19.86h-11.49V44.29c0-2.94-1.07-4.4-3.21-4.4s-3.52,1.5-3.52,4.46V71.46Z" fill="currentColor"/>
      <path d="M256.34,16.53a16.54,16.54,0,0,0-16.54-16.53H16.54A16.54,16.54,0,0,0,0,16.53v.27H256.34Z" fill="#00933a"/>
      <path d="M239.8,16.53a16.54,16_54,0,0,1,16.54-16.53h71.46v16.8H239.8Z" transform="translate(-151.46)" fill="#00933a"/>
    </svg>
  );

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
             <LogoSvg />
        </Link>
    </div>
    <SidebarMenu className='flex-1'>
      {mainNavItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href}>
            <SidebarMenuButton
              isActive={pathname.startsWith(item.href) && (item.href !== '/dashboard' || pathname === '/dashboard')}
              tooltip={item.label}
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
                     <Link href={item.href}>
                      <SidebarMenuButton
                        isActive={pathname.startsWith(item.href)}
                        tooltip={item.label}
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
               <Link href={item.href} onClick={item.onClick}>
                <SidebarMenuButton
                  isActive={pathname.startsWith(item.href)}
                  tooltip={item.label}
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
