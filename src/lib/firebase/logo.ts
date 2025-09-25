
'use client';

import { useState, useEffect } from 'react';
import { useFirestore, useMemoFirebase } from '@/firebase/provider';
import { doc, serverTimestamp, Firestore, setDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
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
 * Uploads a new logo to Firebase Storage and updates the URL in Firestore.
 * @param firestore The Firestore instance.
 * @param file The logo file to upload.
 */
export async function uploadLogo(firestore: Firestore, file: File): Promise<void> {
    const storage = getStorage();

    if (!firestore) {
        throw new Error("Firestore is not initialized.");
    }
    
    // Create a storage reference with a consistent path to overwrite the old logo
    const storageRef = ref(storage, `logos/app-logo/${file.name}`);

    try {
        // Upload the file and wait for it to complete
        const snapshot = await uploadBytes(storageRef, file);
        
        // Get the public URL and wait for it
        const downloadURL = await getDownloadURL(snapshot.ref);

        // Get a reference to the Firestore document
        const logoConfigRef = doc(firestore, 'config', 'logo');

        // Prepare the data to save
        const logoData: LogoConfig = {
            url: downloadURL,
            updatedAt: serverTimestamp(),
        };

        // Save the URL to Firestore and wait for the operation to complete
        await setDoc(logoConfigRef, logoData, { merge: true });

    } catch (error: any) {
        console.error("Error uploading file and updating Firestore:", error);
        // Re-throw a more user-friendly error
        if (error.code === 'storage/unauthorized') {
            throw new Error('No tienes permiso para subir archivos. Revisa las reglas de seguridad de Firebase Storage.');
        }
        throw new Error(error.message || "An unknown error occurred during upload.");
    }
}
