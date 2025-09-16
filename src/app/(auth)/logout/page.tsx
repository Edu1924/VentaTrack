'use client';

import { redirect } from 'next/navigation';
import { useEffect } from 'react';
import { clearActiveUser } from '@/lib/session';

export default function LogoutPage() {
  useEffect(() => {
    clearActiveUser();
    redirect('/logged-out');
  }, []);

  return null; // This component doesn't render anything.
}
