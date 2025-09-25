
'use client';

import { useState, useEffect } from 'react';
import { useFirestore, useMemoFirebase } from '@/firebase/provider';
import { doc, serverTimestamp, Firestore, setDoc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import type { LogoConfig } from '@/lib/types';


/**
 * Hook to get the current application logo URL from Firestore.
 * @returns An object containing the logo URL, loading state, and any errors.
 */
export function useLogo() {
    const firestore = useFirestore();

    const logoConfigRef = useMemoFirebase(
        () => (firestore ? doc(firestore, 'config', 'logo') : null),
        [firestore]
    );

    const { data: logoConfig, isLoading, error } = useDoc<LogoConfig>(logoConfigRef);

    return {
        logoUrl: logoConfig?.url,
        isLoading,
        error
    };
}


/**
 * Updates the logo URL in Firestore.
 * @param firestore The Firestore instance.
 * @param newUrl The new public URL of the logo.
 */
export async function updateLogoUrl(firestore: Firestore, newUrl: string): Promise<void> {

    if (!firestore) {
        throw new Error("Firestore is not initialized.");
    }
    
    // Get a reference to the Firestore document
    const logoConfigRef = doc(firestore, 'config', 'logo');

    // Prepare the data to save
    const logoData: LogoConfig = {
        url: newUrl,
        updatedAt: serverTimestamp(),
    };

    try {
        // Save the URL to Firestore and wait for the operation to complete
        await setDoc(logoConfigRef, logoData, { merge: true });

    } catch (error: any) {
        console.error("Error updating Firestore:", error);
        if (error.code === 'permission-denied') {
             throw new Error('No tienes permiso para guardar la configuración. Revisa las reglas de seguridad de Firestore.');
        }
        throw new Error(error.message || "An unknown error occurred while saving.");
    }
}
