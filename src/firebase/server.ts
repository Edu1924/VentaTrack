
import { initializeApp, getApp, getApps, AppOptions, credential } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig } from './config';
import 'dotenv/config';

interface FirebaseServerServices {
    app: ReturnType<typeof getApp>;
    auth: Auth;
    firestore: Firestore;
}

export function initializeFirebase(): FirebaseServerServices {
    if (getApps().length === 0) {
        let serviceAccount;
        try {
            // Check if the environment variable is a path or a JSON string
            if (process.env.GOOGLE_APPLICATION_CREDENTIALS?.startsWith('{')) {
                serviceAccount = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS);
            } else {
                 // If it's not a JSON string, assume it's a file path for local dev
                 // This might not work in all serverless environments, but it's a good fallback.
                 serviceAccount = require(process.env.GOOGLE_APPLICATION_CREDENTIALS!);
            }
             initializeApp({
                credential: credential.cert(serviceAccount),
                projectId: firebaseConfig.projectId,
            });

        } catch (e) {
            console.warn(
                'Could not initialize Firebase Admin SDK with service account credentials. ' +
                'This is expected in a browser-like environment. ' +
                'Falling back to default initialization. ' +
                'Server-side actions requiring admin privileges may fail.',
                e
            );
            // Fallback for environments where service account is not available
            // but we still need the app to not crash. Admin features will fail.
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
