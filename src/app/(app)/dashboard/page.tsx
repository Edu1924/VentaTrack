
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useDashboard } from '../layout';
import { Header } from '@/components/layout/header';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MotivationalPopup } from './components/motivational-popup';
import { generateMotivationalPhrase } from '@/ai/flows/motivational-phrase-flow';
import { generateInactivePosAlert } from '@/ai/flows/inactive-pos-alert-flow';
import type { User, PosDevice } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

import { ExecutiveDashboard } from './components/executive-dashboard';
import { SupervisorDashboard } from './components/supervisor-dashboard';
import { AdminCoordinatorDashboard } from './components/admin-coordinator-dashboard';

const POPUP_STORAGE_KEY = 'motivationalPopupLastShown';

export default function DashboardPage() {
  const { user } = useDashboard();
  const firestore = useFirestore();

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  
  const [motivationalPhrase, setMotivationalPhrase] = useState('');
  const [inactivePosAlert, setInactivePosAlert] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const usersCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);
  const { data: allUsers } = useCollection<User>(usersCollectionRef, !!firestore);
  
  // This state will hold the devices fetched via secure, role-based queries
  const [visibleDevices, setVisibleDevices] = useState<PosDevice[] | null>(null);
  const [teamMembers, setTeamMembers] = useState<User[]>([]);

  const openPopup = useCallback(() => {
    setIsPopupOpen(true);
    localStorage.setItem(POPUP_STORAGE_KEY, new Date().toDateString());
  }, []);

  // --- Data Fetching Logic ---
  useEffect(() => {
    if (!user || !allUsers || !firestore) return;

    setLoading(true);

    const devicesCollectionRef = collection(firestore, 'posDevices');
    let members: User[] = [];
    const queries: any[] = [];

    switch (user.role) {
        case 'Executive':
            members = [user];
            if (user.deaxCode) queries.push(query(devicesCollectionRef, where('cod_vendedor', '==', user.deaxCode)));
            queries.push(query(devicesCollectionRef, where('possessedBy', '==', user.id)));
            break;

        case 'Supervisor':
            const myExecutivesS = allUsers.filter(u => u.supervisorId === user.id);
            members = [user, ...myExecutivesS];
            const teamDeaxCodesS = members.map(m => m.deaxCode).filter(Boolean) as string[];
            const teamMemberIDsS = members.map(m => m.id);
            
            if (teamDeaxCodesS.length > 0) queries.push(query(devicesCollectionRef, where('cod_vendedor', 'in', teamDeaxCodesS)));
            if (teamMemberIDsS.length > 0) queries.push(query(devicesCollectionRef, where('possessedBy', 'in', teamMemberIDsS)));
            break;

        case 'Coordinator':
            const managedSupervisorIds = user.team || [];
            const mySupervisorsC = allUsers.filter(u => managedSupervisorIds.includes(u.id));
            const coordExecutives = allUsers.filter(u => u.supervisorId && managedSupervisorIds.includes(u.supervisorId));
            members = [user, ...mySupervisorsC, ...coordExecutives];
            const teamDeaxCodesC = members.map(m => m.deaxCode).filter(Boolean) as string[];
            const teamMemberIDsC = members.map(m => m.id);
            if (teamDeaxCodesC.length > 0) queries.push(query(devicesCollectionRef, where('cod_vendedor', 'in', teamDeaxCodesC)));
            if (teamMemberIDsC.length > 0) queries.push(query(devicesCollectionRef, where('possessedBy', 'in', teamMemberIDsC)));
            break;
        
        case 'Administrator':
        case 'HR':
             members = allUsers;
             queries.push(query(devicesCollectionRef)); // Admins/HR can see all
             break;
    }
    
    setTeamMembers(members);

    const fetchDevices = async () => {
        if(queries.length === 0) {
            setVisibleDevices([]);
            setLoading(false);
            return;
        }

        try {
            const querySnapshots = await Promise.all(queries.map(q => getDocs(q)));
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
            console.error("Error fetching visible devices:", error);
            setVisibleDevices([]); // Set to empty on error
        } finally {
            setLoading(false);
        }
    };
    
    fetchDevices();

  }, [user, allUsers, firestore]);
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
        setMotivationalPhrase("¡El éxito es la suma de pequeños esfuerzos repetidos día tras día!");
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

    