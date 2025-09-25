
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/firebase/provider';
import { signOut } from 'firebase/auth';

export default function LogoutPage() {
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    if (auth) {
        signOut(auth).then(() => {
            router.push('/logged-out');
        }).catch((error) => {
            console.error("Logout failed:", error);
            // Even if sign-out fails, redirect
            router.push('/login');
        });
    } else {
        // If auth is not ready, just redirect.
        router.push('/logged-out');
    }
  }, [router, auth]);

  return null; // This component doesn't render anything.
}
