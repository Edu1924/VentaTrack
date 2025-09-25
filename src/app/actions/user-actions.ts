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
        // Step 1: Create user in Firebase Auth
        const newAuthUser = await auth.createUser({
            email,
            password: defaultPassword,
            displayName: name,
            emailVerified: true,
        });

        // Step 2: Create user profile document in Firestore
        const newUserProfile: Omit<User, 'id'> = {
            name,
            email,
            avatarUrl: `https://picsum.photos/seed/${email}/100/100`,
            role,
            mesa,
            status,
            supervisorId: role === 'Executive' ? supervisorId : undefined,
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
        }
        
        // If the auth user was created but firestore failed, we should ideally delete the auth user
        if (error.code !== 'auth/email-already-exists' && 'uid' in (error.errorInfo || {})) {
            await auth.deleteUser(error.errorInfo.uid);
        }

        return {
            error: errorMessage,
        };
    }
}
