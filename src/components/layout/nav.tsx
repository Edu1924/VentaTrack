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
} from 'lucide-react';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { user } from '@/lib/data';

const navItems = [
  { href: '/dashboard', icon: LayoutGrid, label: 'Dashboard' },
  { href: '/attendance', icon: CheckCircle2, label: 'Attendance', roles: ['Executive', 'Supervisor', 'Coordinator'] },
  { href: '/hr/attendance', icon: Users, label: 'Team Attendance', roles: ['HR'] },
  { href: '/leads', icon: Contact, label: 'Leads' },
  { href: '/inventory', icon: Briefcase, label: 'Inventory' },
  { href: '/offers', icon: Tags, label: 'Offers' },
  { href: '/incentives', icon: Gift, label: 'Incentives' },
  { href: '/culqi-info', icon: BookOpen, label: 'Info Culqi' },
];

export function Nav() {
  const pathname = usePathname();
  const userRole = user.role;

  const visibleItems = navItems.filter(item => {
    if (!item.roles) return true; // Visible for all if no roles specified
    return item.roles.includes(userRole);
  });

  return (
    <SidebarMenu>
      {visibleItems.map((item) => (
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
  );
}
