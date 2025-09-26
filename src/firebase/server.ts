
import { initializeApp, getApp, getApps, credential } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig, serviceAccount } from './config';

interface FirebaseServerServices {
    app: ReturnType<typeof getApp>;
    auth: Auth;
    firestore: Firestore;
}

// Type guard to check if the service account has the necessary properties.
function isValidServiceAccount(account: any): account is { client_email: string, private_key: string } {
    return account && account.type === 'service_account' && account.client_email && account.private_key;
}


export function initializeFirebase(): FirebaseServerServices {
    if (getApps().length === 0) {
        try {
            if (isValidServiceAccount(serviceAccount)) {
                 initializeApp({
                    credential: credential.cert(serviceAccount),
                    projectId: firebaseConfig.projectId,
                });
            } else {
                // This will happen if the service account is not pasted in config.ts
                // The app will run, but admin features will fail with permission errors.
                console.warn(
                    'Service Account credentials are not valid or not found in src/firebase/config.ts. ' +
                    'Admin features will not work. Please check your configuration.'
                );
                 initializeApp({
                    projectId: firebaseConfig.projectId,
                });
            }

        } catch (e) {
            console.error(
                'Could not initialize Firebase Admin SDK. Please check your configuration.',
                e
            );
            // Fallback initialization to prevent crashing the app.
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
