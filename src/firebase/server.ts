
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
  "project_id": "studio-1482228388-92827",
  "private_key_id": "fc5caa6540cc83d56fcb616c4606af92d10ec26f",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDemEZznl3sKGU/\nwVufTICGe6EZw4uneE9CclRWyyKQNFR/uDxyhDWeZng8aWnyi9NfQq64r/r1LeYY\nLhiJCgIVKQourRvtjE4ZGNgwBdYGWJwmgXz5UwugVBD0czZqV6NKZo1+WjmsC4EM\nO+RKhs4BQM61XE7FHOEWx574ZtnPx36li85kQxMMRoKdROrDQZZ+i4fiF33yyfTK\nWoMAcRnx6oXwFzqHsaLowGCqHiySiFzAKKo12YprubOV8QNCp/fgetFxl5VONj2K\noBOxDlVBllgWUNjVMXJ87eS5aF/718Y62ooL1H9EPWwSOVYPSqoVrdmQBYT2FA4I\nI2plv+gFAgMBAAECggEAJxQBrlObtpWC7PXzsVw7ZiC3MDA5yM1g0NAEiXZBG6Ls\nQL3l8s7OIQBpVGXHQVsV4S/yP585hiioMA+LpCdbJT7euEIQ2JvcrCBF9+xWXifZ\nRhNOjvDq5htMHLZLU9EN7EZjyc5qOI+OeMjc886FxQeNIp7Rf15qD9c8y+w2ifju\njQA64N34A5aCJ9w8LzN/4YiqP+cPu+b9a2AkZlQjwzwBJKKSxQC7Zx7TGNAVnV4K\nc5260jyKFpN5RkcDBaKql6q3nPVT7TmmvWXH4vAbR0JlBLBe/yywXYm1dzLJMZ2Z\ndV3dNtIK2ojAvScDTHZUYOztTKOlKm2WpyxOJ0NegwKBgQD79YwT9Awapb0MVPTi\n7wmj0bSNW4nMaDIhVmfjPD8f5rSnTUcOvjIqHoVyDXsEvnYVPz4edDbZWhD2Fj3k\n8Bv988YyhomEMlMayP3KlXA6gW+gmOkSkffPukO3UYexplJjLfFXgjO21EYw4Xm4\nm0WYaVqTyulYniFjY9/KsDeMtwKBgQDiKisvhytTMPrr8dE5vNcw5a1MMYz6fVOz\nIzBt2UESTKGbpgjd4yndvhZv1o/PhLC0eHfbx7OpT+zOl7CvvyVdQNwynH2e8/Ud\nXujBwT+aW89bLtTGMeCAH3UqhsQ5sH7mOjdiBtAxvvlT6Zvh3LFx8beJxrxNI4VO\nDXmsbHCtIwKBgHu2lmAZvXO8G3YZpOBkhHQ2fJPH9YIzSyIJXhs6MriEPAHFtPUt\nOE5sDBPzQIsUxcAq/GJRp7jTO27JfvyRVP09m/ylCJKrbxjAxbSZ6bAga+IMEqz2\nlRofGC7Dzn/Q7bUbEtxn5uKHmitYGr8lJmfumvXkdOz5P+WgXXsVSUFDAoGBALT1\n9LQEvX/FEyCyziwakzxGqdDrXNgYa15Ma7WZPd28fxqhUTrpRlhsfltiHJN4okLk\nmVK7iV+R2fK7oN4eXXEuMoI0gLcskBW+GRLe41tI1rMo14r14aHiicdLKbrXI9Jn\nBmVi+jazjZ+8rcOc6EY5mBefco9uOn1nftGdutJtAoGAH9O52uGB9M5oSH840+Kr\n+PI1m9dJ8g4/RzwhCmbXvKszAwTsVnKXudM1vLzzDxOEFrjFh2hLDQ63/BIpV0pb\nW0aKHKMdiVLuCWOTvBo785AmT12ObBSHnfD5o5RS2uzvZYhArz2uOdEzOcqC8NuU\nUhNNIW0wypRcDBZEctJpwxA=\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-fbsvc@studio-1482228388-92827.iam.gserviceaccount.com",
  "client_id": "110789128103917653948",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40studio-1482228388-92827.iam.gserviceaccount.com",
  "universe_domain": "googleapis.com"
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
