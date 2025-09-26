
import { initializeApp, getApp, getApps, credential, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig, serviceAccount } from './config';

interface FirebaseServerServices {
    app: App;
    auth: Auth;
    firestore: Firestore;
}

// Type guard to check if the service account has the necessary properties.
function isValidServiceAccount(account: any): account is { client_email: string; private_key: string, project_id: string } {
    return account && account.type === 'service_account' && account.client_email && account.private_key && account.project_id;
}


export function initializeFirebase(): FirebaseServerServices {
    if (getApps().length === 0) {
        if (isValidServiceAccount(serviceAccount)) {
             initializeApp({
                credential: credential.cert(serviceAccount),
                projectId: serviceAccount.project_id, // Explicitly use project ID from service account
            });
        } else {
            // This will happen if the service account is not pasted in config.ts
            // The app will run, but admin features will fail with permission errors.
            console.warn(
                'Service Account credentials are not valid or not found in src/firebase/config.ts. ' +
                'Admin features will not work. Please check your configuration. ' +
                'The object should be the full JSON content from the downloaded file.'
            );
            // Initialize without credentials, which will likely fail on protected operations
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
