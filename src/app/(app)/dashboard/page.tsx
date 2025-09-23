

'use client';

import { allPosDevices, allUsers, user } from '@/lib/data';
import { KpiCards } from './components/kpi-cards';
import { CommissionDetails } from './components/commission-details';
import { PosTrackingTable } from './components/pos-tracking-table';
import { SalesReport } from './components/sales-report';
import { MotivationalPopup } from './components/motivational-popup';
import { SalesChart } from './components/sales-chart';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useDashboard } from '../layout';
import { Bell } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { generateMotivationalPhrase } from '@/ai/flows/motivational-phrase-flow';
import { generateInactivePosAlert } from '@/ai/flows/inactive-pos-alert-flow';
import { differenceInCalendarMonths, parseISO } from 'date-fns';

const POPUP_STORAGE_KEY = 'motivationalPopupLastShown';

export default function DashboardPage() {
  const { setHeaderProps, user } = useDashboard();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  
  const [motivationalPhrase, setMotivationalPhrase] = useState('');
  const [inactivePosAlert, setInactivePosAlert] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const openPopup = useCallback(() => {
    setIsPopupOpen(true);
    localStorage.setItem(POPUP_STORAGE_KEY, new Date().toDateString());
  }, []);

  const getTeamMemberDeaxCodes = useCallback((): string[] => {
    if (!user) return [];
    const teamDeaxCodes: string[] = [];
    if(user.deaxCode) teamDeaxCodes.push(user.deaxCode);

    if (user.role === 'Supervisor') {
        const myExecutives = allUsers.filter(u => u.supervisorId === user.id);
        myExecutives.forEach(u => u.deaxCode && teamDeaxCodes.push(u.deaxCode));
    } else if (user.role === 'Coordinator') {
        const mySupervisors = allUsers.filter(u => user.team?.includes(u.id!));
        mySupervisors.forEach(u => u.deaxCode && teamDeaxCodes.push(u.deaxCode));
        for (const supervisor of mySupervisors) {
            const supervisorExecutives = allUsers.filter(u => u.supervisorId === supervisor.id);
            supervisorExecutives.forEach(u => u.deaxCode && teamDeaxCodes.push(u.deaxCode));
        }
    }
    
    return teamDeaxCodes;
  }, [user]);

  const posDevices = useMemo(() => {
    if (!user) return [];
    switch (user.role) {
      case 'Administrator':
        return allPosDevices;
      case 'Coordinator':
      case 'Supervisor':
        const teamMemberDeaxCodes = getTeamMemberDeaxCodes();
        return allPosDevices.filter(d => d.cod_vendedor && teamMemberDeaxCodes.includes(d.cod_vendedor));
      case 'Executive':
        return allPosDevices.filter(d => d.cod_vendedor === user.deaxCode);
      case 'HR':
        return [];
      default:
        return [];
    }
  }, [user, getTeamMemberDeaxCodes]);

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
    return () => setHeaderProps({ title: 'Dashboard', actions: null });
  }, [setHeaderProps, openPopup]);


  useEffect(() => {
    async function fetchMotivationalData() {
      if (!user) return;
      // HR roles don't get these messages.
      if (user.role === 'HR' || !posDevices || posDevices.length === 0) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        // Supervisors don't need a personal motivational phrase, they get the alert.
        if (user.role !== 'Supervisor') {
            const phraseResponse = await generateMotivationalPhrase();
            setMotivationalPhrase(phraseResponse.phrase);
        } else {
            setMotivationalPhrase("¡Revisa el rendimiento de tu equipo y llévalos al siguiente nivel!");
        }
        
        const relevantDevices = posDevices; // Supervisors already have devices filtered by mesa

        const inactiveDevicesCount = relevantDevices.filter(
            d => (d.gpv_m0 < 400 || d.trx_m0 < 3)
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
        const inactiveDevicesCount = posDevices.filter(d => d.gpv_m0 === 0 && d.trx_m0 === 0).length;
        if (inactiveDevicesCount > 0) {
          setInactivePosAlert(`¡Atención! Tienes ${inactiveDevicesCount} POS inactivos. ¡Contacta a tus clientes para reactivarlos!`);
        }
      } finally {
        setLoading(false);
      }
    }

    if (user) {
        fetchMotivationalData();
    }
  }, [posDevices, user]);

  const { totalGpv, totalTrx, activeDevices, totalGpvForBonus } = useMemo(() => {
    if (!posDevices || posDevices.length === 0) {
      return { totalGpv: 0, totalTrx: 0, activeDevices: 0, totalGpvForBonus: 0 };
    }
    
    const now = new Date();
    let totalGpv = 0;
    let totalTrx = 0;
    let activeDevices = 0;
    let totalGpvForBonus = 0;

    posDevices.forEach(d => {
      const gpvFields = [d.gpv_m0, d.gpv_m1, d.gpv_m2, d.gpv_m3];
      const trxFields = [d.trx_m0, d.trx_m1, d.trx_m2, d.trx_m3];
      
      gpvFields.forEach(gpv => totalGpv += gpv);
      trxFields.forEach(trx => totalTrx += trx);
      totalGpvForBonus += gpvFields.reduce((a, b) => a + b, 0);

      if (d.saleDate) {
        const saleDate = parseISO(d.saleDate);
        const monthDiff = differenceInCalendarMonths(now, saleDate);
        if (monthDiff === 0 && d.trx_m0 > 0) {
            activeDevices++;
        }
      } else if(d.trx_m0 > 0) { // Fallback for devices without saleDate
        activeDevices++;
      }
    });

    return { totalGpv, totalTrx, activeDevices, totalGpvForBonus };
  }, [posDevices]);

  if (!user) {
    return (
        <main className="flex-1 space-y-6 p-4 md:p-6">
             <Card>
                <CardHeader>
                    <CardTitle>Cargando...</CardTitle>
                    <CardDescription>Cargando los datos del usuario.</CardDescription>
                </CardHeader>
            </Card>
        </main>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <main className="flex-1 space-y-6 p-4 md:p-6">
        {user.role !== 'HR' ? (
          (() => {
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
            
            return (
              <>
                <KpiCards totalGpv={totalGpv} totalTrx={totalTrx} activeDevices={activeDevices} />
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <SalesChart devices={posDevices} />
                    </div>
                    <div className="flex flex-col gap-6">
                        <CommissionDetails totalGpvForBonus={totalGpvForBonus} />
                        { user.role !== 'Supervisor' && <SalesReport /> }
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

    
