
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useDashboard } from '../layout';
import { Header } from '@/components/layout/header';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MotivationalPopup } from './components/motivational-popup';
import { generateMotivationalPhrase } from '@/ai/flows/motivational-phrase-flow';
import { generateInactivePosAlert } from '@/ai/flows/inactive-pos-alert-flow';
import type { User, PosDevice } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { collection, query, where, getDocs, CollectionReference, DocumentData } from 'firebase/firestore';

import { ExecutiveDashboard } from './components/executive-dashboard';
import { SupervisorDashboard } from './components/supervisor-dashboard';
import { AdminCoordinatorDashboard } from './components/admin-coordinator-dashboard';

const POPUP_STORAGE_KEY = 'motivationalPopupLastShown';

const chunkArray = <T,>(arr: T[], size: number) =>
    Array.from({ length: Math.ceil(arr.length / size) }, (v, i) =>
        arr.slice(i * size, i * size + size)
);

const getDocsInChunks = async (ids: string[], collectionRef: CollectionReference<DocumentData>) => {
    if (ids.length === 0) return [];
    const idChunks = chunkArray(ids, 30);
    const queryPromises = idChunks.map(chunk => getDocs(query(collectionRef, where('__name__', 'in', chunk))));
    const querySnapshots = await Promise.all(queryPromises);
    return querySnapshots.flatMap(snap => snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as User)));
}


export default function DashboardPage() {
  const { user } = useDashboard();
  const firestore = useFirestore();

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  
  const [motivationalPhrase, setMotivationalPhrase] = useState('');
  const [inactivePosAlert, setInactivePosAlert] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [visibleDevices, setVisibleDevices] = useState<PosDevice[] | null>(null);
  const [teamMembers, setTeamMembers] = useState<User[]>([]);

  const openPopup = useCallback(() => {
    setIsPopupOpen(true);
    localStorage.setItem(POPUP_STORAGE_KEY, new Date().toDateString());
  }, []);

  // --- Data Fetching Logic ---
  useEffect(() => {
    if (!user || !firestore) return;

    setLoading(true);

    const fetchAllData = async () => {
        const usersCollectionRef = collection(firestore, 'users');
        const devicesCollectionRef = collection(firestore, 'posDevices');
        
        let visibleUsers: User[] = [user];

        // 1. Fetch relevant users based on hierarchy
        if (user.role === 'Supervisor') {
            const memberQuery = query(usersCollectionRef, where('supervisorId', '==', user.id));
            const memberSnapshot = await getDocs(memberQuery);
            visibleUsers.push(...memberSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User)));
        } else if (user.role === 'Coordinator') {
            const managedSupervisorIds = user.team || [];
            if (managedSupervisorIds.length > 0) {
                 const supervisors = await getDocsInChunks(managedSupervisorIds, usersCollectionRef);
                 visibleUsers.push(...supervisors);
                 const memberQuery = query(usersCollectionRef, where('supervisorId', 'in', managedSupervisorIds));
                 const memberSnapshot = await getDocs(memberQuery);
                 visibleUsers.push(...memberSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User)));
            }
        } else if (user.role === 'Administrator' || user.role === 'HR') {
            // For simplicity, Admins/HR will see their own data for now.
            // A full user list would require a different, more scalable approach.
        }

        setTeamMembers(visibleUsers);

        // 2. Fetch devices based on the collected users
        const teamDeaxCodes = visibleUsers.map(m => m.deaxCode).filter(Boolean) as string[];
        const teamMemberIDs = visibleUsers.map(m => m.id);

        const queries = [];
        if (teamDeaxCodes.length > 0) {
            const deaxChunks = chunkArray(teamDeaxCodes, 30);
            deaxChunks.forEach(chunk => {
                queries.push(getDocs(query(devicesCollectionRef, where('cod_vendedor', 'in', chunk))));
            });
        }
        if (teamMemberIDs.length > 0) {
            const idChunks = chunkArray(teamMemberIDs, 30);
            idChunks.forEach(chunk => {
                 queries.push(getDocs(query(devicesCollectionRef, where('possessedBy', 'in', chunk))));
            });
        }
        
        if(queries.length === 0) {
            setVisibleDevices([]);
            setLoading(false);
            return;
        }

        try {
            const querySnapshots = await Promise.all(queries);
            const devicesMap = new Map<string, PosDevice>();
            querySnapshots.forEach(snapshot => {
                snapshot.forEach(doc => {
                    if (!devicesMap.has(doc.id)) {
                        devicesMap.set(doc.id, { num_serie: doc.id, ...doc.data() } as PosDevice);
                    }
                });
            });
            setVisibleDevices(Array.from(devicesMap.values()));
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
            setVisibleDevices([]);
        } finally {
            setLoading(false);
        }
    };
    
    fetchAllData();

  }, [user, firestore]);
  // --- End Data Fetching ---

  useEffect(() => {
    const lastShown = localStorage.getItem(POPUP_STORAGE_KEY);
    const today = new Date().toDateString();
    if (user && user.role !== 'HR' && lastShown !== today) {
      openPopup();
    }
  }, [user, openPopup]);
  
  useEffect(() => {
    async function fetchMotivationalData() {
      if (!user || user.role === 'HR' || !visibleDevices) {
        return;
      }
      try {
        const phraseResponse = await generateMotivationalPhrase();
        setMotivationalPhrase(phraseResponse.phrase);
        
        const inactiveDevicesCount = visibleDevices.filter(
            d => d.saleDate && (d.gpv_m0 < 400 || d.trx_m0 < 3)
        ).length;

        if (inactiveDevicesCount > 0) {
          const alertResponse = await generateInactivePosAlert({ inactiveDevices: inactiveDevicesCount });
          setInactivePosAlert(alertResponse.alert);
        } else {
          setInactivePosAlert(null);
        }
      } catch (error) {
        console.error("Failed to fetch motivational data:", error);
        // Set a fallback phrase if the API call fails
        setMotivationalPhrase("¡El éxito es la suma de pequeños esfuerzos repetidos día tras día!");
        setInactivePosAlert("No se pudieron cargar las alertas de IA. Revisa la configuración de tu clave de API de Gemini.");
      }
    }
    if (visibleDevices) {
      fetchMotivationalData();
    }
  }, [visibleDevices, user]);

  const renderDashboardByRole = () => {
      if (loading || !user || visibleDevices === null) {
         return (
            <Card>
                <CardHeader>
                    <CardTitle>Cargando Dashboard...</CardTitle>
                    <CardDescription>Obteniendo los datos de rendimiento de tu equipo.</CardDescription>
                </CardHeader>
            </Card>
        );
      }

      switch(user.role) {
          case 'Executive':
              return <ExecutiveDashboard devices={visibleDevices} />;
          case 'Supervisor':
              return <SupervisorDashboard devices={visibleDevices} teamMembers={teamMembers} />;
          case 'Coordinator':
          case 'Administrator':
              // Admins and Coords need to fetch all users for the table, which is complex.
              // For now, we reuse the AdminCoordinatorDashboard with the data we have.
              return <AdminCoordinatorDashboard devices={visibleDevices} />;
          case 'HR':
              return (
                  <Card>
                      <CardHeader>
                          <CardTitle>Bienvenido a RR.HH.</CardTitle>
                          <CardDescription>Utiliza el menú de la izquierda para acceder a las funciones de gestión de personal.</CardDescription>
                      </CardHeader>
                  </Card>
              );
          default:
             return (
                  <Card>
                      <CardHeader>
                          <CardTitle>Sin Datos para Mostrar</CardTitle>
                          <CardDescription>No hay un dashboard configurado para tu rol.</CardDescription>
                      </CardHeader>
                  </Card>
              );
      }
  }

  if (!user) {
    return (
        <div className="flex flex-col flex-1 min-h-0">
            <Header title="Dashboard" />
            <main className="flex-1 p-4 space-y-6 md:p-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Cargando...</CardTitle>
                        <CardDescription>Cargando los datos del usuario.</CardDescription>
                    </CardHeader>
                </Card>
            </main>
        </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Header title={`Bienvenido, ${user.name.split(' ')[0]}`} />
      <div className="flex-1 p-4 space-y-6 md:p-6">
        {renderDashboardByRole()}
      </div>
      {!loading && motivationalPhrase && user.role !== 'HR' && visibleDevices && (
        <MotivationalPopup 
            phrase={motivationalPhrase} 
            inactivePosAlert={inactivePosAlert}
            isOpen={isPopupOpen}
            onOpenChange={setIsPopupOpen}
        />
      )}
    </div>
  );
}
