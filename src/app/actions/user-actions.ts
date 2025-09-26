'use server';

import { initializeFirebase } from '@/firebase/server';
import { z } from 'zod';
import type { User, UserRole } from '@/lib/types';
import { revalidatePath } from 'next/cache';

const roles: readonly [UserRole, ...UserRole[]] = ['Executive', 'Supervisor', 'Coordinator', 'HR', 'Administrator'];

const userCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio.'),
  email: z.string().email("Email inválido."),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
  role: z.enum(roles),
  mesa: z.string().min(1, "La mesa es obligatoria."),
  status: z.enum(['active', 'inactive']),
  supervisorId: z.string().optional(),
});

export async function createUserAction(prevState: any, formData: FormData) {
    let auth, firestore;
    try {
        const services = initializeFirebase();
        auth = services.auth;
        firestore = services.firestore;
    } catch (initError: any) {
        console.error("CRITICAL: Failed to initialize Firebase Admin SDK in Server Action.", initError);
        return { error: "Error de configuración del servidor. No se pudo conectar con Firebase." };
    }

    const values = Object.fromEntries(formData.entries());
    const validatedFields = userCreateSchema.safeParse(values);

    if (!validatedFields.success) {
        return {
            error: "Datos inválidos para crear el usuario. Revisa los campos.",
            fieldErrors: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    const { name, email, password, role, mesa, status, supervisorId } = validatedFields.data;

    try {
        // 1. Check if user already exists in Auth
        const existingUser = await auth.getUserByEmail(email).catch(() => null);
        if (existingUser) {
            // User exists in Auth, check if they are in Firestore.
            const userDoc = await firestore.collection("users").doc(existingUser.uid).get();
            if (userDoc.exists) {
                // User is fully set up, this is a duplicate request.
                return { error: "Este email ya está registrado y configurado." };
            }
            // User exists in Auth but not in DB, weird state. Let's create the DB record.
             await auth.setCustomUserClaims(existingUser.uid, { role });
        } else {
            // 2. User does not exist, create them in Auth
            const newAuthUser = await auth.createUser({
                email,
                password: password,
                displayName: name,
                emailVerified: true, 
            });
            await auth.setCustomUserClaims(newAuthUser.uid, { role });
        }

        const userRecord = await auth.getUserByEmail(email);

        // 3. Create user profile in Firestore
        const newUserProfile: Omit<User, 'id'> = {
            name,
            email,
            avatarUrl: `https://picsum.photos/seed/${email}/100/100`,
            role,
            mesa,
            status,
            supervisorId: role === 'Executive' && supervisorId ? supervisorId : undefined,
            startDate: new Date().toISOString(),
            deaxCode: `DEAX${Date.now().toString().slice(-8)}`, 
        };
        
        await firestore.collection("users").doc(userRecord.uid).set(newUserProfile);
        
        revalidatePath('/hr/users');

        return {
            message: `Usuario ${name} (${role}) creado con éxito.`,
        };

    } catch (error: any) {
        console.error("Error creating user from server action:", error);
        let errorMessage = "Ocurrió un error inesperado en el servidor.";
        if (error.code === 'auth/invalid-password') {
            errorMessage = 'La contraseña debe tener al menos 6 caracteres.';
        } else if (error.code) {
            errorMessage = `Error de autenticación: ${error.code}`;
        }
        
        return {
            error: errorMessage,
        };
    }
}
