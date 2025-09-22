'use client';
import { redirect } from 'next/navigation';
import { useDashboard } from '../layout';
import { useEffect } from 'react';

export default function HRPage() {
  const { user } = useDashboard();

  useEffect(() => {
      if(user) {
        // Default HR to attendance, but Admins might land here and should go to users.
        if (user.role === 'Administrator') {
            redirect('/hr/users');
        } else {
            redirect('/hr/attendance');
        }
      }
  }, [user]);

  return null; // or a loading skeleton
}
