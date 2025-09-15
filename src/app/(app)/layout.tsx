'use client';

import React, { useState, createContext, useContext, useMemo } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { user } from '@/lib/data';
import { Nav } from '@/components/layout/nav';
import { Header, type HeaderProps } from '@/components/layout/header';


interface DashboardContextType {
  headerProps: HeaderProps;
  setHeaderProps: (props: HeaderProps) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function useDashboard() {
    const context = useContext(DashboardContext);
    if (!context) {
        throw new Error('useDashboard must be used within a AppLayout');
    }
    return context;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [headerProps, setHeaderProps] = useState<HeaderProps>({ title: '' });

  const contextValue = useMemo(() => ({
    headerProps,
    setHeaderProps,
  }), [headerProps]);

  return (
    <DashboardContext.Provider value={contextValue}>
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader className="border-b">
              <div className="flex items-center gap-3">
                  <Avatar>
                      <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait" />
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="overflow-hidden">
                      <p className="font-headline font-semibold truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
              </div>
          </SidebarHeader>
          <SidebarContent>
            <Nav />
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
            <Header {...headerProps} />
            {children}
        </SidebarInset>
      </SidebarProvider>
    </DashboardContext.Provider>
  );
}
