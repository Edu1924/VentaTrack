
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
import { Skeleton } from '@/components/ui/skeleton';
import { usePathname, useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

interface DashboardContextType {
  user: User | null;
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
    const router = useRouter();
    const pathname = usePathname();
    const { user: authUser, isUserLoading: isAuthLoading } = useUser();
    const firestore = useFirestore();
    
    // Create a memoized reference to the user's document
    const userDocRef = useMemoFirebase(
        () => (firestore && authUser ? doc(firestore, 'users', authUser.uid) : null),
        [firestore, authUser]
    );

    // Use `useDoc` for a real-time subscription to the user's data
    const { data: appUser, isLoading: isAppUserLoading, error: appUserError } = useDoc<User>(userDocRef);

    useEffect(() => {
        const totalLoading = isAuthLoading || isAppUserLoading;
        
        // If done loading and there's no authenticated user, redirect to login
        if (!totalLoading && !authUser && pathname !== '/login' && pathname !== '/logged-out') {
            router.push('/login');
        }

        // If done loading, we have an authUser, but no appUser document exists, it's an incomplete profile.
        // This can happen during initial sign-up. Depending on the app logic, you might redirect
        // to a profile completion page or handle it as needed. For now, we allow it.
        // If there's an error fetching the document (e.g., permissions), appUserError will be set.
        if (!totalLoading && authUser && !appUser) {
             // console.warn("Authenticated user exists, but no Firestore document found.");
        }

    }, [pathname, router, authUser, appUser, isAuthLoading, isAppUserLoading, appUserError]);

    const contextValue = useMemo(() => ({
        user: appUser, // Use the real-time appUser data
        isUserLoading: isAuthLoading || isAppUserLoading,
    }), [appUser, isAuthLoading, isAppUserLoading]);

    return (
        <DashboardContext.Provider value={contextValue}>
            <div className="h-screen flex flex-row overflow-hidden bg-background">
                <Sidebar>
                    <SidebarContent>
                        <Nav />
                    </SidebarContent>
                    <SidebarSeparator />
                    <SidebarFooter>
                        {contextValue.isUserLoading ? (
                            <div className="flex items-center gap-3">
                                <Skeleton className="h-10 w-10 rounded-full" />
                                <div className="flex flex-col gap-1 w-full">
                                    <Skeleton className="h-4 w-3/4 rounded-full" />
                                    <Skeleton className="h-3 w-1/2 rounded-full" />
                                </div>
                            </div>
                        ) : contextValue.user ? (
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={contextValue.user.avatarUrl} alt={contextValue.user.name} data-ai-hint="person portrait" />
                                    <AvatarFallback>{contextValue.user.name?.charAt(0) || 'U'}</AvatarFallback>
                                </Avatar>
                                <div className="overflow-hidden">
                                    <p className="font-headline font-semibold truncate">{contextValue.user.name}</p>
                                    <p className="text-xs text-muted-foreground truncate">{contextValue.user.email}</p>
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
