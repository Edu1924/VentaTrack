'use client';

import { redirect } from 'next/navigation';
import { useEffect } from 'react';

export default function LogoutPage() {
  useEffect(() => {
    // In a real app, you would clear the user's session here.
    // For now, we just redirect to the logged-out confirmation page.
    redirect('/logged-out');
  }, []);

  return null; // This component doesn't render anything.
}
