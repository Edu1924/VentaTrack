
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
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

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
    
    const [appUser, setAppUser] = useState<User | null>(null);

    // Only attempt to fetch users if we have an authenticated user UID
    const usersCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);
    const { data: users, isLoading: areUsersLoading } = useCollection<User>(usersCollectionRef, !!firestore);


    useEffect(() => {
        if (!isAuthLoading && !authUser && pathname !== '/login' && pathname !== '/logged-out') {
            router.push('/login');
        } else if (authUser && users) {
            const foundUser = users.find(u => u.id === authUser.uid);
            setAppUser(foundUser || null);
        }
    }, [pathname, router, authUser, isAuthLoading, users]);

    const contextValue = useMemo(() => ({
        user: appUser,
        isUserLoading: isAuthLoading || areUsersLoading,
    }), [appUser, isAuthLoading, areUsersLoading]);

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
