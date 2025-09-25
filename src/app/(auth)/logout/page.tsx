
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';

export default function LogoutPage() {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    signOut(auth).then(() => {
      // Sign-out successful.
      router.push('/logged-out');
    }).catch((error) => {
      // An error happened.
      console.error("Logout Error:", error);
      // Still redirect, as the user wanted to log out.
      router.push('/login');
    });
  }, [auth, router]);

  return null; // This component doesn't render anything.
}
