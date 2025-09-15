import { posDevices } from '@/lib/data';
import { Header } from '@/components/layout/header';
import { KpiCards } from './components/kpi-cards';
import { CommissionDetails } from './components/commission-details';
import { PosTrackingTable } from './components/pos-tracking-table';
import { SalesReport } from './components/sales-report';
import { MotivationalPopup } from './components/motivational-popup';
import { generateMotivationalPhrase, type MotivationalPhraseOutput } from '@/ai/flows/motivational-phrase-flow';
import { generateInactivePosAlert, type InactivePosAlertOutput } from '@/ai/flows/inactive-pos-alert-flow';
import { SalesChart } from './components/sales-chart';


export default async function DashboardPage() {
  const totalGpv = posDevices.reduce((sum, device) => sum + device.gpv_m0 + device.gpv_m1 + device.gpv_m2 + device.gpv_m3, 0);
  const totalTrx = posDevices.reduce((sum, device) => sum + device.trx_m0 + device.trx_m1 + device.trx_m2 + device.trx_m3, 0);
  const activeDevices = posDevices.filter(d => d.trx_m0 > 0 || d.trx_m1 > 0 || d.trx_m2 > 0 || d.trx_m3 > 0).length;
  
  const inactiveDevicesCount = posDevices.filter(d => d.gpv_m0 === 0 && d.trx_m0 === 0).length;

  let motivationalData: MotivationalPhraseOutput;
  let inactivePosAlertData: InactivePosAlertOutput | null;

  try {
    [motivationalData, inactivePosAlertData] = await Promise.all([
      generateMotivationalPhrase(),
      inactiveDevicesCount > 0 
        ? generateInactivePosAlert({ inactiveDevices: inactiveDevicesCount })
        : Promise.resolve(null),
    ]);
  } catch (error) {
    console.error("Error fetching AI data:", error);
    // Provide fallback data in case of AI service failure
    motivationalData = { phrase: "¡El éxito es la suma de pequeños esfuerzos repetidos día tras día!" };
    inactivePosAlertData = inactiveDevicesCount > 0 ? { alert: `¡Atención! Tienes ${inactiveDevicesCount} POS inactivos. ¡Contacta a tus clientes para reactivarlos!` } : null;
  }
  
  const totalGpvCurrentMonth = posDevices.reduce((sum, d) => sum + d.gpv_m0, 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Dashboard" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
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
      </main>
      <MotivationalPopup 
        phrase={motivationalData.phrase} 
        inactivePosAlert={inactivePosAlertData?.alert}
      />
    </div>
  );
}
