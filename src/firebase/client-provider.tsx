
'use client';

import React, { useMemo, type ReactNode, useEffect, useState } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { collection, getDocs, writeBatch, doc, setDoc, getDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword, Auth } from 'firebase/auth';
import type { User } from '@/lib/types';
import type { Firestore } from 'firebase/firestore';


// This function will seed the database with initial data if it's empty.
async function seedInitialData(
    firestore: Firestore,
    auth: Auth
) {
    const usersCollectionRef = collection(firestore, 'users');
    const usersSnapshot = await getDocs(usersCollectionRef);

    // Only seed if there are no users
    if (!usersSnapshot.empty) {
        console.log("Database already has users. Skipping seed.");
        // Ensure admin user exists even if db is not empty
        const adminDocRef = doc(firestore, 'users', 'admin@ventatrack.com');
        const adminDoc = await getDoc(adminDocRef);
        if(!adminDoc.exists()){
          //This case should not happen if the DB is not empty
        }
        return;
    }

    console.log("No users found. Seeding initial data...");
    
    const defaultPassword = 'password123';
    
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
        team: [], 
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
        supervisorId: '',
        deaxCode: 'DEAX12345678',
        startDate: '2023-04-01T00:00:00.000Z',
      },
    ];

    const userMap: { [email: string]: string } = {};

    for (const userData of initialUsers) {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, userData.email, defaultPassword);
            const newAuthUser = userCredential.user;
            userMap[userData.email] = newAuthUser.uid;
        } catch (error: any) {
            if (error.code === 'auth/email-already-in-use') {
                console.log(`User ${userData.email} already exists in Auth.`);
                // If user exists in Auth, we need to get their UID to create the Firestore doc
                // This is a simplification. A real scenario might involve more complex logic.
            } else {
                console.error(`Failed to create auth user for ${userData.email}:`, error);
            }
        }
    }
    
    // Now create firestore docs with correct relationships
    const batch = writeBatch(firestore);
    const supervisorUid = userMap['supervisor.lima@ventatrack.com'];
    const coordinatorUid = userMap['coordinador.lima@ventatrack.com'];

    for (const userData of initialUsers) {
        const uid = userMap[userData.email];
        if (uid) {
            const userDocRef = doc(firestore, 'users', uid);
            let finalUserData: Omit<User, 'id'> = {...userData};

            // Assign relationships
            if (userData.email === 'ejecutivo.lima@ventatrack.com' && supervisorUid) {
                finalUserData.supervisorId = supervisorUid;
            }
            if (userData.email === 'coordinador.lima@ventatrack.com' && supervisorUid) {
                finalUserData.team = [supervisorUid];
            }
            
            batch.set(userDocRef, finalUserData);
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
