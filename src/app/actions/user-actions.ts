
'use server';

import { initializeFirebase } from '@/firebase/server';
import { z } from 'zod';
import type { User, UserRole } from '@/lib/types';
import { revalidatePath } from 'next/cache';

const roles: readonly [UserRole, ...UserRole[]] = ['Executive', 'Supervisor', 'Coordinator', 'HR', 'Administrator'];

const userCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio.'),
  email: z.string().email("Email inválido."),
  role: z.enum(roles),
  mesa: z.string().min(1, "La mesa es obligatoria."),
  status: z.enum(['active', 'inactive']),
  deaxCode: z.string().optional(),
  supervisorId: z.string().optional(),
});

export async function createUserAction(prevState: any, formData: FormData) {
    const { auth, firestore } = initializeFirebase();

    const values = Object.fromEntries(formData.entries());
    const validatedFields = userCreateSchema.safeParse(values);

    if (!validatedFields.success) {
        return {
            error: "Datos inválidos.",
            fieldErrors: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    const { name, email, role, mesa, status, supervisorId } = validatedFields.data;
    const defaultPassword = 'password123';

    try {
        const existingUser = await auth.getUserByEmail(email).catch(() => null);
        if (existingUser) {
            throw { code: 'auth/email-already-exists' };
        }

        const newAuthUser = await auth.createUser({
            email,
            password: defaultPassword,
            displayName: name,
            emailVerified: true,
        });

        await auth.setCustomUserClaims(newAuthUser.uid, { role });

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
        
        await firestore.collection("users").doc(newAuthUser.uid).set(newUserProfile);
        
        revalidatePath('/hr/users');

        return {
            message: `Usuario ${name} creado con éxito. La contraseña es '${defaultPassword}'.`,
        };

    } catch (error: any) {
        console.error("Error creating user from server action:", error);
        let errorMessage = "Ocurrió un error inesperado en el servidor.";
        if (error.code === 'auth/email-already-exists') {
            errorMessage = "Este email ya está registrado en Firebase Authentication.";
        } else if (error.code === 'auth/invalid-password') {
            errorMessage = 'La contraseña debe tener al menos 6 caracteres.';
        }
        
        return {
            error: errorMessage,
        };
    }
}

export async function ensureAdminUser() {
    const { auth, firestore } = initializeFirebase();
    const adminEmail = 'franco.cardenas@evangcorp.com';
    const defaultPassword = '919191';

    try {
        // Check if user exists in Auth
        await auth.getUserByEmail(adminEmail);
        console.log('Admin user already exists in Firebase Auth.');
    } catch (error: any) {
        // If user not found, create them
        if (error.code === 'auth/user-not-found') {
            try {
                console.log('Admin user not found. Creating...');
                const newAuthUser = await auth.createUser({
                    email: adminEmail,
                    password: defaultPassword,
                    displayName: 'Franco Cardenas',
                    emailVerified: true,
                });
                
                await auth.setCustomUserClaims(newAuthUser.uid, { role: 'Administrator' });

                const newUserProfile: Omit<User, 'id'> = {
                    name: 'Franco Cardenas',
                    email: adminEmail,
                    avatarUrl: `https://picsum.photos/seed/${adminEmail}/100/100`,
                    role: 'Administrator',
                    mesa: 'Global',
                    status: 'active',
                    startDate: new Date().toISOString(),
                    deaxCode: 'DEAX-ADMIN',
                };
                
                await firestore.collection("users").doc(newAuthUser.uid).set(newUserProfile);
                console.log('Admin user created successfully in Auth and Firestore.');
                return { message: 'Admin user created successfully.' };
            } catch (creationError) {
                console.error("Error creating admin user:", creationError);
                return { error: 'Failed to create admin user during startup.' };
            }
        } else {
            // Some other error occurred during the check
            console.error("Error checking for admin user:", error);
            return { error: 'An error occurred while checking for admin user.' };
        }
    }
}
