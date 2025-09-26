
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
import { collection, query, where } from 'firebase/firestore';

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
  
  const devicesCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'posDevices') : null, [firestore]);
  const { data: allPosDevices } = useCollection<PosDevice>(devicesCollectionRef, !!firestore);


  const openPopup = useCallback(() => {
    setIsPopupOpen(true);
    localStorage.setItem(POPUP_STORAGE_KEY, new Date().toDateString());
  }, []);

  // --- Data Filtering Logic ---
  const { teamMembers, visibleDevices, teamMemberIDs } = useMemo(() => {
    if (!user || !allUsers || !allPosDevices) return { teamMembers: [], visibleDevices: [], teamMemberIDs: [] };

    let members: User[] = [];
    let memberIDs: string[] = [];
    let devices: PosDevice[] = [];
    
    switch (user.role) {
      case 'Executive':
        members = [user];
        memberIDs = [user.id];
        devices = allPosDevices.filter(d => d.cod_vendedor === user.deaxCode || d.possessedBy === user.id);
        break;

      case 'Supervisor':
        const myExecutives = allUsers.filter(u => u.supervisorId === user.id);
        members = [user, ...myExecutives];
        memberIDs = members.map(m => m.id);
        const teamDeaxCodes = members.map(m => m.deaxCode).filter(Boolean) as string[];
        devices = allPosDevices.filter(d => 
            (d.cod_vendedor && teamDeaxCodes.includes(d.cod_vendedor)) ||
            (d.possessedBy && memberIDs.includes(d.possessedBy))
        );
        break;

      case 'Coordinator':
        const managedSupervisorIds = user.team || [];
        const mySupervisors = allUsers.filter(u => managedSupervisorIds.includes(u.id));
        const coordExecutives = allUsers.filter(u => u.supervisorId && managedSupervisorIds.includes(u.supervisorId));
        members = [user, ...mySupervisors, ...coordExecutives];
        memberIDs = members.map(m => m.id);
        const coordDeaxCodes = members.map(m => m.deaxCode).filter(Boolean) as string[];
        devices = allPosDevices.filter(d => 
            (d.cod_vendedor && coordDeaxCodes.includes(d.cod_vendedor)) ||
            (d.possessedBy && memberIDs.includes(d.possessedBy))
        );
        break;
      
      case 'Administrator':
        members = allUsers;
        memberIDs = allUsers.map(u => u.id);
        devices = allPosDevices;
        break;

      default: // HR and others
        break;
    }
    return { teamMembers: members, visibleDevices: devices, teamMemberIDs: memberIDs };
  }, [user, allUsers, allPosDevices]);

  // --- End Data Filtering ---

  useEffect(() => {
    const lastShown = localStorage.getItem(POPUP_STORAGE_KEY);
    const today = new Date().toDateString();
    if (user && user.role !== 'HR' && lastShown !== today) {
      openPopup();
    }
  }, [user, openPopup]);
  
  useEffect(() => {
    async function fetchMotivationalData() {
      if (!user || user.role === 'HR' || !visibleDevices || visibleDevices.length === 0) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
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
      } finally {
        setLoading(false);
      }
    }
    fetchMotivationalData();
  }, [visibleDevices, user]);

  const renderDashboardByRole = () => {
      if (!user || !visibleDevices) return null;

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
      {!loading && motivationalPhrase && user.role !== 'HR' && (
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
