
'use client';

import React, { useMemo, type ReactNode, useEffect, useState } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import type { User } from '@/lib/types';


// This function will seed the database with initial data if it's empty.
async function seedInitialData(
    firestore: ReturnType<typeof initializeFirebase>['firestore'],
    auth: ReturnType<typeof initializeFirebase>['auth']
) {
    const usersCollectionRef = collection(firestore, 'users');
    const usersSnapshot = await getDocs(usersCollectionRef);

    // Only seed if there are no users
    if (!usersSnapshot.empty) {
        console.log("Database already has users. Skipping seed.");
        return;
    }

    console.log("No users found. Seeding initial data...");

    const initialUsers: Omit<User, 'id'>[] = [
      {
        name: 'Admin VentaTrack',
        email: 'admin@ventatrack.com',
        avatarUrl: 'https://picsum.photos/seed/admin/100/100',
        role: 'Administrator',
        status: 'active',
        mesa: 'Lima',
        deaxCode: 'DEAX00000001',
        startDate: '2023-01-01T00:00:00.000Z',
      },
      {
        name: 'RRHH VentaTrack',
        email: 'rrhh@ventatrack.com',
        avatarUrl: 'https://picsum.photos/seed/hr/100/100',
        role: 'HR',
        status: 'active',
        mesa: 'Lima',
        deaxCode: 'DEAX00000002',
        startDate: '2023-01-15T00:00:00.000Z',
      },
      {
        name: 'Carlos Coordinador',
        email: 'coordinador.lima@ventatrack.com',
        avatarUrl: 'https://picsum.photos/seed/coord1/100/100',
        role: 'Coordinator',
        status: 'active',
        mesa: 'Lima',
        team: ['user-sup-1', 'user-sup-2'], // These will be replaced by actual UIDs
        deaxCode: 'DEAX00000003',
        startDate: '2023-02-01T00:00:00.000Z',
      },
      {
        name: 'Susana Supervisora',
        email: 'supervisor.lima@ventatrack.com',
        avatarUrl: 'https://picsum.photos/seed/sup1/100/100',
        role: 'Supervisor',
        status: 'active',
        mesa: 'Lima',
        deaxCode: 'DEAX00000004',
        startDate: '2023-03-01T00:00:00.000Z',
      },
      {
        name: 'Ernesto Ejecutivo',
        email: 'ejecutivo.lima@ventatrack.com',
        avatarUrl: 'https://picsum.photos/seed/exec1/100/100',
        role: 'Executive',
        status: 'active',
        mesa: 'Lima',
        supervisorId: 'user-sup-1', // This will be replaced by actual UID
        deaxCode: 'DEAX12345678',
        startDate: '2023-04-01T00:00:00.000Z',
      },
    ];

    const batch = writeBatch(firestore);
    const defaultPassword = 'password123';
    const createdUserMap = new Map<string, string>(); // Maps temp ID to real UID

    for (const userData of initialUsers) {
        try {
            // Create user in Auth
            const userCredential = await createUserWithEmailAndPassword(auth, userData.email, defaultPassword);
            const newAuthUser = userCredential.user;
            
            // Store mapping for relationships
            if (userData.email === 'supervisor.lima@ventatrack.com') {
                createdUserMap.set('user-sup-1', newAuthUser.uid);
            }
             if (userData.email === 'coordinador.lima@ventatrack.com') {
                createdUserMap.set('user-coord-1', newAuthUser.uid);
            }


            // Create user profile in Firestore
            const userDocRef = doc(firestore, 'users', newAuthUser.uid);
            batch.set(userDocRef, userData);
        } catch (error: any) {
            if (error.code !== 'auth/email-already-exists') {
                console.error(`Failed to seed user ${userData.email}:`, error);
            } else {
                 console.log(`User ${userData.email} already exists in Auth.`);
            }
        }
    }

    // Now, update relationships after all users are created
    // This is a simplified version. A more robust solution would re-fetch and update.
    const limaSupervisorUid = createdUserMap.get('user-sup-1');
    if(limaSupervisorUid){
        const executiveRef = (await getDocs(collection(firestore, 'users'))).docs.find(d => d.data().email === 'ejecutivo.lima@ventatrack.com');
        if(executiveRef) {
            batch.update(doc(firestore, 'users', executiveRef.id), { supervisorId: limaSupervisorUid });
        }
    }


    try {
        await batch.commit();
        console.log("Initial data seeded successfully.");
    } catch (error) {
        console.error("Error committing seed data batch:", error);
    }
}


interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [firebaseServices, setFirebaseServices] = useState<{
    firebaseApp: ReturnType<typeof initializeFirebase>['firebaseApp'];
    auth: ReturnType<typeof initializeFirebase>['auth'];
    firestore: ReturnType<typeof initializeFirebase>['firestore'];
  } | null>(null);

  useEffect(() => {
    if (!firebaseServices) {
      const services = initializeFirebase();
      setFirebaseServices(services);

      // Seed data on initial load if needed
      seedInitialData(services.firestore, services.auth).catch(console.error);
    }
  }, [firebaseServices]);

  if (!firebaseServices) {
    return null; // Or a loading spinner
  }

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      {children}
    </FirebaseProvider>
  );
}
