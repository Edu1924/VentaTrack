
'use server';

import { z } from 'zod';
import { initializeFirebase } from '@/firebase/server';
import type { User } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { getAuth } from 'firebase-admin/auth';

const roles: readonly [User['role'], ...User['role'][]] = ['Executive', 'Supervisor', 'Coordinator', 'HR', 'Administrator'];

const userCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio.'),
  email: z.string().email("Email inválido."),
  role: z.enum(roles),
  mesa: z.string().min(1, "La mesa es obligatoria."),
  status: z.enum(['active', 'inactive']),
  deaxCode: z.string().min(1, "El código DEAX es obligatorio."),
  supervisorId: z.string().optional(),
});


export async function createUserAction(
    prevState: { message: string, error: string, fieldErrors: any } | null, 
    formData: FormData
) {
    
    const { auth, firestore } = initializeFirebase();

    // --- Server-side permission check ---
    try {
        const idToken = headers().get('Authorization')?.split('Bearer ')[1];
        if (!idToken) {
            return { error: 'No autorizado: Token no proporcionado.', message: '', fieldErrors: {} };
        }
        const decodedToken = await auth.verifyIdToken(idToken);
        const callerUid = decodedToken.uid;
        const callerDoc = await firestore.collection('users').doc(callerUid).get();
        
        if (!callerDoc.exists) {
            return { error: 'No autorizado: El usuario que realiza la llamada no existe.', message: '', fieldErrors: {} };
        }
        
        const callerRole = (callerDoc.data() as User).role;
        if (callerRole !== 'Administrator' && callerRole !== 'HR') {
            return { error: 'Permiso denegado: Se requiere rol de Administrador o RR.HH.', message: '', fieldErrors: {} };
        }

    } catch (error) {
        console.error("Error de validación de permisos:", error);
        return { error: 'No autorizado: Sesión inválida.', message: '', fieldErrors: {} };
    }
    // --- End permission check ---


    const validatedFields = userCreateSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return {
            error: "Datos de formulario inválidos.",
            fieldErrors: validatedFields.error.flatten().fieldErrors,
            message: '',
        };
    }
    
    const { name, email, role, mesa, status, deaxCode, supervisorId } = validatedFields.data;
    const password = 'password123'; // Default password

    try {
        // Check if user already exists in Auth
        try {
            await auth.getUserByEmail(email);
            return { error: 'Este email ya está registrado.', message: '' , fieldErrors: { email: ['Este email ya está registrado.'] }};
        } catch (error: any) {
            if (error.code !== 'auth/user-not-found') {
                throw error; // Re-throw unexpected errors
            }
            // If user-not-found, continue with creation
        }

        // Create user in Firebase Auth
        const userRecord = await auth.createUser({
            email,
            password,
            displayName: name,
        });

        // Create user profile in Firestore
        const newUserProfile: Omit<User, 'id'> = {
            name,
            email,
            avatarUrl: `https://picsum.photos/seed/${email}/100/100`,
            role,
            mesa,
            status,
            deaxCode,
            supervisorId: supervisorId && supervisorId !== 'none' ? supervisorId : '',
            startDate: new Date().toISOString(),
        };

        await firestore.collection('users').doc(userRecord.uid).set(newUserProfile);
        
        revalidatePath('/hr/users');

        return { message: `El usuario ${name} fue creado con éxito.`, error: '', fieldErrors: {} };

    } catch (error: any) {
        console.error("Error creating user:", error);
        let errorMessage = 'Ocurrió un error inesperado en el servidor.';
        if (error.code === 'auth/email-already-exists') {
            errorMessage = 'Este email ya está registrado. Por favor, usa otro.';
        } else if (error.code === 'auth/invalid-password') {
            errorMessage = 'La contraseña debe tener al menos 6 caracteres.';
        }
        return { error: errorMessage, message: '', fieldErrors: {} };
    }
}


const passwordResetSchema = z.object({
  userId: z.string().min(1, 'El ID de usuario es obligatorio.'),
  newPassword: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

export async function resetPasswordAction(
    prevState: { message: string, error: string } | null, 
    formData: FormData
) {
    const validatedFields = passwordResetSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return {
            error: "Datos inválidos: " + validatedFields.error.flatten().fieldErrors.newPassword?.join(', '),
            message: '',
        };
    }

    const { auth } = initializeFirebase();
    const { userId, newPassword } = validatedFields.data;

    try {
        await auth.updateUser(userId, {
            password: newPassword,
        });
        
        revalidatePath(`/hr/users/${userId}/edit`);

        return { message: 'La contraseña ha sido restablecida con éxito.', error: '' };

    } catch (error: any) {
        console.error("Error resetting password:", error);
        return { error: 'No se pudo restablecer la contraseña.', message: '' };
    }
}
