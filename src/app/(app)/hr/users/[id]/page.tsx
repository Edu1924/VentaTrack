
import * as React from 'react';
import { notFound } from 'next/navigation';
import UserProfileClientPage from './components/user-profile-client';
import { initializeFirebase } from '@/firebase/server';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import type { User } from '@/lib/types';


export default async function UserProfilePage({ params }: { params: { id: string } }) {
  const { firestore } = initializeFirebase();
  const userId = params.id;

  const userDocRef = doc(firestore, 'users', userId);
  const userDoc = await getDoc(userDocRef);

  if (!userDoc.exists()) {
    notFound();
  }

  const user = { id: userDoc.id, ...userDoc.data() } as User;

  let supervisor: User | null = null;
  if (user.supervisorId) {
    const supervisorDocRef = doc(firestore, 'users', user.supervisorId);
    const supervisorDoc = await getDoc(supervisorDocRef);
    if (supervisorDoc.exists()) {
      supervisor = { id: supervisorDoc.id, ...supervisorDoc.data() } as User;
    }
  }

  return <UserProfileClientPage user={user} supervisor={supervisor} />;
}
