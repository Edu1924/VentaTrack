
'use client';

import React, { useMemo, type ReactNode, useEffect, useState } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { getAuth, onIdTokenChanged, User } from 'firebase/auth';
import { getFunctions, httpsCallable } from 'firebase/functions';

// This is a simplified function to seed data, you might want to expand it
async function seedInitialData(currentUser: User) {
  try {
    const functions = getFunctions(currentUser.app);
    const seedData = httpsCallable(functions, 'seedInitialData');
    await seedData();
    console.log("Initial data seeding process initiated.");
  } catch (error) {
    console.error("Could not initiate data seeding:", error);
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
    // This effect runs only once on mount to initialize Firebase
    if (!firebaseServices) {
      const services = initializeFirebase();
      setFirebaseServices(services);
    }
  }, [firebaseServices]);

  // This effect runs when services are available to set up the auth listener
  useEffect(() => {
    if (firebaseServices) {
      const auth = getAuth(firebaseServices.firebaseApp);
      const unsubscribe = onIdTokenChanged(auth, async (user) => {
        if (user) {
          // User is signed in. Check if it's the first user ever.
          const metadata = user.metadata;
          if (metadata.creationTime === metadata.lastSignInTime) {
            // This heuristic suggests a new user just signed up or was created.
            // A more robust check might be needed.
            // For this case, we assume if it's the very first user, we seed data.
            console.log("New user detected, potentially the first one. Seeding data...");
            // This is a simplified approach. In a real app, you'd have a more secure way
            // to trigger seeding, likely via a custom claim or a specific admin action.
            await seedInitialData(user);
          }
        }
      });
      
      // Cleanup subscription on unmount
      return () => unsubscribe();
    }
  }, [firebaseServices]);


  if (!firebaseServices) {
    // You can return a global loader here
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Cargando aplicación...</p>
      </div>
    );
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
