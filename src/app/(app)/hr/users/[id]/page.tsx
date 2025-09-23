
import * as React from 'react';
import { notFound } from 'next/navigation';
import { allUsers } from '@/lib/data';
import type { User } from '@/lib/types';
import UserProfileClientPage from './components/user-profile-client';

export async function generateStaticParams() {
  return allUsers.map((user) => ({
    id: user.id,
  }));
}

interface UserProfilePageProps {
  params: { id: string };
}

export default async function UserProfilePage({ params }: UserProfilePageProps) {
  const userId = params.id;
  const user = allUsers.find(u => u.id === userId);

  if (!user) {
    notFound();
  }

  const supervisor = user.supervisorId ? allUsers.find(u => u.id === user.supervisorId) : null;

  return <UserProfileClientPage user={user} supervisor={supervisor} />;
}
