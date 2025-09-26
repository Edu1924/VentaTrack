
import * as admin from 'firebase-admin';
import { initializeApp, getApp, getApps, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

interface FirebaseServerServices {
    app: App;
    auth: Auth;
    firestore: Firestore;
}

// --- CREDENCIALES DE CUENTA DE SERVICIO ---
// REEMPLAZA EL CONTENIDO DE ESTE OBJETO con el contenido completo de tu archivo JSON
// de credenciales de cuenta de servicio descargado desde la Consola de Firebase.
// Ve a Project Settings > Service accounts > Generate new private key.
const serviceAccount = {
  "type": "service_account",
  "project_id": "TU_PROJECT_ID",
  "private_key_id": "TU_PRIVATE_KEY_ID",
  "private_key": "TU_PRIVATE_KEY",
  "client_email": "TU_CLIENT_EMAIL",
  "client_id": "TU_CLIENT_ID",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "TU_CLIENT_X509_CERT_URL"
};
// -----------------------------------------

function isServiceAccountValid(account: any): boolean {
    const placeholderValues = ["TU_PROJECT_ID", "TU_PRIVATE_KEY", "TU_CLIENT_EMAIL"];
    return account &&
           account.type === 'service_account' &&
           account.project_id && !placeholderValues.includes(account.project_id) &&
           account.private_key && !placeholderValues.includes(account.private_key) &&
           account.client_email && !placeholderValues.includes(account.client_email);
}


export function initializeFirebase(): FirebaseServerServices {
    if (getApps().length === 0) {
        if (isServiceAccountValid(serviceAccount)) {
             initializeApp({
                credential: admin.credential.cert(serviceAccount),
                projectId: serviceAccount.project_id,
            });
        } else {
            const errorMessage = 'CRITICAL: Las credenciales de la cuenta de servicio en src/firebase/server.ts no son válidas o son marcadores de posición. ' +
                'Por favor, reemplaza el objeto `serviceAccount` con el contenido de tu archivo JSON de credenciales de Firebase descargado. ' + 
                'Las operaciones del lado del servidor (como la creación de usuarios) fallarán hasta que esto se corrija.';
            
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
