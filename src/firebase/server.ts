
import { initializeApp, getApp, getApps, FirebaseApp, AppOptions } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig } from './config';

interface FirebaseServerServices {
    app: FirebaseApp;
    auth: Auth;
    firestore: Firestore;
}

export function initializeFirebase(): FirebaseServerServices {
    if (getApps().length === 0) {
        // Explicitly use the client-side config to ensure project consistency.
        const serviceAccount: AppOptions = {
            projectId: firebaseConfig.projectId,
        };
        initializeApp(serviceAccount);
    }
    
    const app = getApp();
    const auth = getAuth(app);
    const firestore = getFirestore(app);

    return { app, auth, firestore };
}
