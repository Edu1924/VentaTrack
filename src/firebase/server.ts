
import { initializeApp, getApp, getApps, AppOptions, credential } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig } from './config';

interface FirebaseServerServices {
    app: ReturnType<typeof getApp>;
    auth: Auth;
    firestore: Firestore;
}

export function initializeFirebase(): FirebaseServerServices {
    if (getApps().length === 0) {
        // When running in a Google Cloud environment (like App Hosting),
        // GOOGLE_APPLICATION_CREDENTIALS are set automatically.
        // The SDK will pick them up.
        // For local development, you'd need to set this env var yourself.
        if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
             initializeApp({
                credential: credential.applicationDefault(),
                projectId: firebaseConfig.projectId,
             });
        } else {
            // Fallback for local or other environments where the SDK can't auto-initialize
            // This relies on the client-side config, which may have limited server permissions.
            initializeApp({
                projectId: firebaseConfig.projectId,
            });
        }
    }
    
    const app = getApp();
    const auth = getAuth(app);
    const firestore = getFirestore(app);

    return { app, auth, firestore };
}
