
import * as admin from 'firebase-admin';
import { initializeApp, getApp, getApps, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

interface FirebaseServerServices {
    app: App;
    auth: Auth;
    firestore: Firestore;
}

function parseServiceAccount(): admin.ServiceAccount | undefined {
    const serviceAccountJson = process.env.SERVICE_ACCOUNT_JSON;
    if (!serviceAccountJson) {
        return undefined;
    }
    try {
        return JSON.parse(serviceAccountJson);
    } catch (e) {
        console.error('Error parsing SERVICE_ACCOUNT_JSON:', e);
        return undefined;
    }
}

export function initializeFirebase(): FirebaseServerServices {
    if (getApps().length === 0) {
        const serviceAccount = parseServiceAccount();
        
        if (serviceAccount && serviceAccount.project_id) {
             initializeApp({
                credential: admin.credential.cert(serviceAccount),
                projectId: serviceAccount.project_id,
            });
        } else {
            const errorMessage = 'CRITICAL: La variable de entorno SERVICE_ACCOUNT_JSON no está configurada o es inválida. ' +
                'Las operaciones del lado del servidor (como la creación de usuarios) fallarán. ' +
                'Asegúrate de haber configurado el secreto en tu entorno de hosting (Firebase App Hosting) y en tu archivo .env local.';
            
            console.error(errorMessage);
            // Throw an error to stop the server-side process if credentials are not set
            throw new Error(errorMessage);
        }
    }
    
    const app = getApp();
    const auth = getAuth(app);
    const firestore = getFirestore(app);

    return { app, auth, firestore };
}
