
import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

interface FirebaseServerServices {
    app: FirebaseApp;
    auth: Auth;
    firestore: Firestore;
}

export function initializeFirebase(): FirebaseServerServices {
    if (getApps().length === 0) {
        initializeApp();
    }
    
    const app = getApp();
    const auth = getAuth(app);
    const firestore = getFirestore(app);

    return { app, auth, firestore };
}
