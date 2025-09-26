import 'dotenv/config';
import { initializeApp, getApp, getApps, credential, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig } from './config';

interface FirebaseServerServices {
    app: App;
    auth: Auth;
    firestore: Firestore;
}

// Function to safely parse the service account JSON from the environment variable
function getServiceAccount() {
    const serviceAccountJson = process.env.SERVICE_ACCOUNT;
    if (!serviceAccountJson) {
        console.warn(
            'CRITICAL: SERVICE_ACCOUNT environment variable is not set. ' +
            'Admin features will not work. Please check your .env file.'
        );
        return null;
    }
    try {
        const parsed = JSON.parse(serviceAccountJson);
        // Basic validation
        if (parsed.type !== 'service_account' || !parsed.project_id || !parsed.private_key || !parsed.client_email) {
            console.error('CRITICAL: SERVICE_ACCOUNT environment variable contains invalid JSON.');
            return null;
        }
        return parsed;
    } catch (e) {
        console.error('CRITICAL: Failed to parse SERVICE_ACCOUNT environment variable. Ensure it is a valid JSON string.', e);
        return null;
    }
}

export function initializeFirebase(): FirebaseServerServices {
    if (getApps().length === 0) {
        const serviceAccount = getServiceAccount();

        if (serviceAccount) {
             initializeApp({
                credential: credential.cert(serviceAccount),
                projectId: serviceAccount.project_id,
            });
        } else {
            // Fallback initialization without credentials if the env var is missing/invalid.
            // This will allow the app to run, but admin operations will fail with clear permission errors.
            initializeApp({
                projectId: firebaseConfig.projectId,
            });
             console.error(
                'Firebase Admin SDK initialized without credentials. ' +
                'Operations requiring admin privileges will fail.'
            );
        }
    }
    
    const app = getApp();
    const auth = getAuth(app);
    const firestore = getFirestore(app);

    return { app, auth, firestore };
}
