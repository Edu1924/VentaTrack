import { posDevices } from '@/lib/data';
import { Header } from '@/components/layout/header';
import { KpiCards } from './components/kpi-cards';
import { CommissionDetails } from './components/commission-details';
import { PosTrackingTable } from './components/pos-tracking-table';
import { SalesReport } from './components/sales-report';
import { MotivationalPopup } from './components/motivational-popup';
import { generateMotivationalPhrase } from '@/ai/flows/motivational-phrase-flow';
import { generateInactivePosAlert } from '@/ai/flows/inactive-pos-alert-flow';


export default async function DashboardPage() {
  const totalGpv = posDevices.reduce((sum, device) => sum + device.gpv_m0 + device.gpv_m1 + device.gpv_m2 + device.gpv_m3, 0);
  const totalTrx = posDevices.reduce((sum, device) => sum + device.trx_m0 + device.trx_m1 + device.trx_m2 + device.trx_m3, 0);
  const activeDevices = posDevices.filter(d => d.trx_m0 > 0 || d.trx_m1 > 0 || d.trx_m2 > 0 || d.trx_m3 > 0).length;
  
  const inactiveDevicesCount = posDevices.filter(d => d.gpv_m0 === 0 && d.trx_m0 === 0).length;

  const [motivationalData, inactivePosAlertData] = await Promise.all([
    generateMotivationalPhrase(),
    inactiveDevicesCount > 0 
      ? generateInactivePosAlert({ inactiveDevices: inactiveDevicesCount })
      : Promise.resolve(null),
  ]);
  

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Dashboard" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <KpiCards totalGpv={totalGpv} totalTrx={totalTrx} activeDevices={activeDevices} />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="md:col-span-2 lg:col-span-2">
            <CommissionDetails totalGpv={totalGpv} />
          </div>
          <SalesReport />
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
