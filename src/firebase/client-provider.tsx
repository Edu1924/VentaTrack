
'use client';

import React, { useMemo, type ReactNode, useEffect, useState } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';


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
