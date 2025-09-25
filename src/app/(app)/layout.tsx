
'use client';

import React, { useState, createContext, useContext, useMemo, useEffect } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarProvider,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { User } from '@/lib/types';
import { Nav } from '@/components/layout/nav';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

interface DashboardContextType {
  user: User | null; // This will be the user profile from Firestore
  isUserLoading: boolean;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function useDashboard() {
    const context = useContext(DashboardContext);
    if (!context) {
        throw new Error('useDashboard must be used within a AppLayout');
    }
    return context;
}

function AppLayoutContent({ children }: { children: React.ReactNode }) {
    const { user: authUser, isUserLoading: isAuthLoading } = useUser();
    const firestore = useFirestore();

    const userProfileRef = useMemoFirebase(
      () => (firestore && authUser ? doc(firestore, 'users', authUser.uid) : null),
      [firestore, authUser]
    );

    const { data: userProfile, isLoading: isProfileLoading } = useDoc<User>(userProfileRef);

    const isLoading = isAuthLoading || isProfileLoading;
    const user = userProfile || null;

    const contextValue = useMemo(() => ({
        user,
        isUserLoading: isLoading,
    }), [user, isLoading]);

    return (
        <DashboardContext.Provider value={contextValue}>
            <div className="h-screen flex flex-row overflow-hidden bg-background">
                <Sidebar>
                    <SidebarContent>
                        <Nav />
                    </SidebarContent>
                    <SidebarSeparator />
                    <SidebarFooter>
                        {isLoading ? (
                            <div className="flex items-center gap-3">
                                <Skeleton className="h-10 w-10 rounded-full" />
                                <div className="flex flex-col gap-1 w-full">
                                    <Skeleton className="h-4 w-3/4 rounded-full" />
                                    <Skeleton className="h-3 w-1/2 rounded-full" />
                                </div>
                            </div>
                        ) : user ? (
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait" />
                                    <AvatarFallback>{user.name?.charAt(0) || 'U'}</AvatarFallback>
                                </Avatar>
                                <div className="overflow-hidden">
                                    <p className="font-headline font-semibold truncate">{user.name}</p>
                                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                                </div>
                            </div>
                        ) : null}
                    </SidebarFooter>
                </Sidebar>
                <main className="flex-1 overflow-y-auto bg-background rounded-l-lg">
                    {children}
                </main>
            </div>
        </DashboardContext.Provider>
    );
}


export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
      <SidebarProvider>
        <AppLayoutContent>{children}</AppLayoutContent>
      </SidebarProvider>
  );
}
