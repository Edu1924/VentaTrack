
'use client';

import { allPosDevices, allUsers, user } from '@/lib/data';
import { KpiCards } from './components/kpi-cards';
import { CommissionDetails } from './components/commission-details';
import { PosTrackingTable } from './components/pos-tracking-table';
import { SalesReport } from './components/sales-report';
import { MotivationalPopup } from './components/motivational-popup';
import { type MotivationalPhraseOutput } from '@/ai/flows/motivational-phrase-flow';
import { type InactivePosAlertOutput } from '@/ai/flows/inactive-pos-alert-flow';
import { SalesChart } from './components/sales-chart';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { generateMotivationalPhrase } from '@/ai/flows/motivational-phrase-flow';
import { generateInactivePosAlert } from '@/ai/flows/inactive-pos-alert-flow';
import { useDashboard } from '../layout';
import { Bell } from 'lucide-react';
import type { PosDevice } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';


const POPUP_STORAGE_KEY = 'motivationalPopupLastShown';

export default function DashboardPage() {
  const { setHeaderProps } = useDashboard();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  
  const [motivationalData, setMotivationalData] = useState<MotivationalPhraseOutput | null>(null);
  const [inactivePosAlertData, setInactivePosAlertData] = useState<InactivePosAlertOutput | null>(null);
  const [loading, setLoading] = useState(true);

  const openPopup = useCallback(() => {
    setIsPopupOpen(true);
  }, []);

  const getTeamMemberNames = useCallback((): string[] => {
    const team: string[] = [user.name];

    if (user.role === 'Supervisor') {
        const myExecutives = allUsers.filter(u => u.supervisorId === user.id);
        team.push(...myExecutives.map(u => u.name));
    } else if (user.role === 'Coordinator') {
        const mySupervisors = allUsers.filter(u => user.team?.includes(u.id!));
        team.push(...mySupervisors.map(u => u.name));
        for (const supervisor of mySupervisors) {
            const supervisorExecutives = allUsers.filter(u => u.supervisorId === supervisor.id);
            team.push(...supervisorExecutives.map(u => u.name));
        }
    }
    
    return team;
  }, []);

  const posDevices = useMemo(() => {
    switch (user.role) {
      case 'Administrator':
        return allPosDevices;
      case 'Coordinator':
      case 'Supervisor':
        const teamMemberNames = getTeamMemberNames();
        return allPosDevices.filter(d => d.assignedTo && teamMemberNames.includes(d.assignedTo));
      case 'Executive':
        return allPosDevices.filter(d => d.assignedTo === user.name);
      case 'HR':
        return []; // Return empty array for HR
      default:
        return []; // Default to empty array
    }
  }, [getTeamMemberNames]);

  useEffect(() => {
    const lastShown = localStorage.getItem(POPUP_STORAGE_KEY);
    const today = new Date().toDateString();
    if (lastShown !== today) {
      openPopup();
    }
  }, [openPopup]);
  
  useEffect(() => {
     setHeaderProps({
      title: "Dashboard",
      actions: (
        <button
          onClick={openPopup}
          className="p-2 rounded-full hover:bg-muted"
          aria-label="Mostrar notificación diaria"
        >
          <Bell className="h-5 w-5 text-muted-foreground" />
        </button>
      ),
    });
    // Cleanup on unmount
    return () => setHeaderProps({ title: 'Dashboard', actions: null });
  }, [setHeaderProps, openPopup]);


  useEffect(() => {
    async function fetchData() {
      if (user.role === 'HR' || !posDevices || posDevices.length === 0) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const inactiveDevicesCount = posDevices.filter(d => d.gpv_m0 === 0 && d.trx_m0 === 0).length;
        const [motivational, inactiveAlert] = await Promise.all([
          generateMotivationalPhrase(),
          inactiveDevicesCount > 0
            ? generateInactivePosAlert({ inactiveDevices: inactiveDevicesCount })
            : Promise.resolve(null),
        ]);
        setMotivationalData(motivational);
        setInactivePosAlertData(inactiveAlert);
      } catch (error) {
        console.error("Error fetching AI data:", error);
        // Set fallback data in case of AI error
        setMotivationalData({ phrase: "¡El éxito es la suma de pequeños esfuerzos repetidos día tras día!" });
        const inactiveDevicesCount = posDevices.filter(d => d.gpv_m0 === 0 && d.trx_m0 === 0).length;
        setInactivePosAlertData(inactiveDevicesCount > 0 ? { alert: `¡Atención! Tienes ${inactiveDevicesCount} POS inactivos. ¡Contacta a tus clientes para reactivarlos!` } : null);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [posDevices, user.role]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <main className="flex-1 space-y-6 p-4 md:p-6">
        {user.role !== 'HR' ? (
          (() => {
            // This IIFE ensures calculations only happen for non-HR roles
            if (!posDevices || posDevices.length === 0) {
                return (
                    <Card>
                        <CardHeader>
                            <CardTitle>Sin Datos para Mostrar</CardTitle>
                            <CardDescription>No hay dispositivos POS para mostrar para tu rol actual.</CardDescription>
                        </CardHeader>
                    </Card>
                );
            }
            const totalGpv = posDevices.reduce((sum, device) => sum + device.gpv_m0 + device.gpv_m1 + device.gpv_m2 + device.gpv_m3, 0);
            const totalTrx = posDevices.reduce((sum, device) => sum + device.trx_m0 + device.trx_m1 + device.trx_m2 + device.trx_m3, 0);
            const activeDevices = posDevices.filter(d => d.trx_m0 > 0 || d.trx_m1 > 0 || d.trx_m2 > 0 || d.trx_m3 > 0).length;
            const totalGpvCurrentMonth = posDevices.reduce((sum, d) => sum + d.gpv_m0, 0);

            return (
              <>
                <KpiCards totalGpv={totalGpv} totalTrx={totalTrx} activeDevices={activeDevices} />
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <SalesChart devices={posDevices} />
                    </div>
                    <div className="flex flex-col gap-6">
                        <CommissionDetails totalGpvCurrentMonth={totalGpvCurrentMonth} />
                        <SalesReport />
                    </div>
                </div>
                <PosTrackingTable devices={posDevices} />
              </>
            );
          })()
        ) : (
            <Card>
                <CardHeader>
                    <CardTitle>Bienvenido a RR.HH.</CardTitle>
                    <CardDescription>Utiliza el menú de la izquierda para acceder a las funciones de gestión de personal.</CardDescription>
                </CardHeader>
            </Card>
        )}
      </main>
      {!loading && motivationalData && user.role !== 'HR' && (
        <MotivationalPopup 
            phrase={motivationalData.phrase} 
            inactivePosAlert={inactivePosAlertData?.alert}
            isOpen={isPopupOpen}
            onOpenChange={setIsPopupOpen}
        />
      )}
    </div>
  );
}
