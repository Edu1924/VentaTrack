
'use client';

import React, { useState, createContext, useContext, useMemo, useEffect } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarProvider,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getCurrentUser } from '@/lib/data';
import type { User } from '@/lib/types';
import { Nav } from '@/components/layout/nav';
import { Header, type HeaderProps } from '@/components/layout/header';


interface DashboardContextType {
  headerProps: HeaderProps;
  setHeaderProps: (props: HeaderProps) => void;
  user: User | null;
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
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // This code now runs only on the client, after hydration
    setUser(getCurrentUser());
  }, []);

  const contextValue = useMemo(() => ({
    headerProps,
    setHeaderProps,
    user,
  }), [headerProps, user]);

  return (
    <DashboardContext.Provider value={contextValue}>
      <SidebarProvider>
         <div className="flex min-h-screen bg-background">
            <Sidebar>
              <SidebarContent>
                <Nav />
              </SidebarContent>
              <SidebarSeparator />
              <SidebarFooter>
                {user ? (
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
                  ) : (
                    <div className="flex items-center gap-3">
                        <Avatar>
                            <AvatarFallback />
                        </Avatar>
                        <div className="flex flex-col gap-1 w-full">
                            <div className="h-4 w-3/4 bg-muted-foreground/20 rounded-full animate-pulse" />
                            <div className="h-3 w-1/2 bg-muted-foreground/20 rounded-full animate-pulse" />
                        </div>
                    </div>
                  )}
              </SidebarFooter>
            </Sidebar>
            <div className="flex flex-1 flex-col">
                <Header {...headerProps} />
                <main className="flex-1 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
      </SidebarProvider>
    </DashboardContext.Provider>
  );
}
