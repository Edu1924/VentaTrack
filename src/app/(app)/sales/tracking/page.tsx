
'use client';

import * as React from 'react';
import { useDashboard } from '@/app/(app)/layout';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { allPosDevices, allUsers, allMesas } from '@/lib/data';
import type { PosDevice, User } from '@/lib/types';
import { useActionState } from 'react';
import { generateReportAction } from '@/app/actions/dashboard-actions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ImportSalesForm } from './components/import-sales-form';
import {
  FileText,
  Loader2,
  Users,
  LineChart,
  DollarSign,
  Trophy,
  Filter,
  Rocket,
  Upload,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { DateRange } from 'react-day-picker';

const initialState = { summary: '' };

export default function SalesTrackingPage() {
  const { user } = useDashboard();
  
  // State for the page
  const [devices, setDevices] = React.useState<PosDevice[]>(allPosDevices);
  const [isImportDialogOpen, setIsImportDialogOpen] = React.useState(false);

  // State for filter options
  const [visibleExecutives, setVisibleExecutives] = React.useState<User[]>([]);
  const [visibleMesas, setVisibleMesas] = React.useState<string[]>([]);
  
  // State for selected filters
  const [mesaFilter, setMesaFilter] = React.useState<string>('all');
  const [executiveFilter, setExecutiveFilter] = React.useState<string>('all');
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(undefined);

  // AI Report State
  const [state, formAction] = useActionState(generateReportAction, initialState);
  const [isReportVisible, setIsReportVisible] = React.useState(false);
  const [isReportLoading, setIsReportLoading] = React.useState(false);

  React.useEffect(() => {
    if (!user) return;

    let executives: User[] = [];
    let mesas: string[] = [];

    switch (user.role) {
      case 'Administrator':
        executives = allUsers.filter(u => u.role === 'Executive');
        mesas = allMesas.map(m => m.name);
        break;
      case 'Coordinator':
        const managedSupervisorIds = user.team || [];
        executives = allUsers.filter(u => u.supervisorId && managedSupervisorIds.includes(u.supervisorId));
        mesas = [...new Set(executives.map(e => e.mesa).filter(Boolean))] as string[];
        break;
      case 'Supervisor':
        executives = allUsers.filter(u => u.supervisorId === user.id);
        mesas = [...new Set(executives.map(e => e.mesa).filter(Boolean))] as string[];
        break;
      case 'Executive':
        executives = [user];
        mesas = user.mesa ? [user.mesa] : [];
        break;
    }
    setVisibleExecutives(executives);
    setVisibleMesas(mesas);
  }, [user]);

  const filteredData = React.useMemo(() => {
    if (!user) return [];

    // 1. Get base visible devices based on user role
    let initialVisibleDevices: PosDevice[] = [];
    switch (user.role) {
      case 'Administrator':
        initialVisibleDevices = devices.filter(d => d.assignmentStatus === 'Accepted');
        break;
      case 'Coordinator':
        const managedSupervisorIds = user.team || [];
        const coordExecutives = allUsers.filter(u => u.supervisorId && managedSupervisorIds.includes(u.supervisorId));
        initialVisibleDevices = devices.filter(d => d.cod_vendedor && coordExecutives.some(e => e.deaxCode === d.cod_vendedor) && d.assignmentStatus === 'Accepted');
        break;
      case 'Supervisor':
        const supExecutives = allUsers.filter(u => u.supervisorId === user.id);
        initialVisibleDevices = devices.filter(d => d.cod_vendedor && supExecutives.some(e => e.deaxCode === d.cod_vendedor) && d.assignmentStatus === 'Accepted');
        break;
      case 'Executive':
        initialVisibleDevices = devices.filter(d => d.cod_vendedor === user.deaxCode && d.assignmentStatus === 'Accepted');
        break;
    }

    // 2. Apply filters to the base list
    let data = initialVisibleDevices;
    if (mesaFilter !== 'all') {
      data = data.filter(d => d.mesa === mesaFilter);
    }
    if (executiveFilter !== 'all') {
        const executive = allUsers.find(u => u.id === executiveFilter);
        if (executive) {
            data = data.filter(d => d.cod_vendedor === executive.deaxCode);
        }
    }
    if (dateRange?.from && dateRange?.to) {
        data = data.filter(d => {
            if (!d.saleDate) return false;
            const saleDate = new Date(d.saleDate);
            return saleDate >= dateRange.from! && saleDate <= dateRange.to!;
        });
    }

    return data.sort((a, b) => new Date(b.saleDate!).getTime() - new Date(a.saleDate!).getTime());
  }, [user, devices, mesaFilter, executiveFilter, dateRange]);
  
  const kpiData = React.useMemo(() => {
      if (!filteredData) return { totalGpv: 0, activeDevices: 0, averageTicket: 0, reached4kGoal: 0 };
      const totalGpv = filteredData.reduce((sum, d) => sum + d.gpv_m0, 0);
      const totalTrx = filteredData.reduce((sum, d) => sum + d.trx_m0, 0);
      const activeDevices = filteredData.length;
      const averageTicket = totalTrx > 0 ? totalGpv / totalTrx : 0;
      const reached4kGoal = filteredData.filter(d => d.gpv_m0 >= 4000).length;

      return { totalGpv, activeDevices, averageTicket, reached4kGoal };
  }, [filteredData]);
  
  const handleGenerateReport = () => {
    setIsReportVisible(true);
    setIsReportLoading(true);
    const formData = new FormData();
    formData.append('devicesCsv', JSON.stringify(filteredData));
    
    setTimeout(() => {
        formAction(formData);
        setIsReportLoading(false);
    }, 100);
  };
  
  const handleSalesDataImported = (updatedDevices: PosDevice[]) => {
      setDevices(updatedDevices);
      setIsImportDialogOpen(false);
  };
  
  const canImportData = user && ['Administrator', 'Coordinator'].includes(user.role);
  const canFilterByMesa = user && ['Administrator', 'Coordinator'].includes(user.role);
  const canFilterByExecutive = user && ['Administrator', 'Coordinator', 'Supervisor'].includes(user.role);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Seguimiento de Ventas" />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <Card>
           <CardHeader>
             <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                 <div>
                    <CardTitle className="font-headline">Panel de Seguimiento</CardTitle>
                    <CardDescription>Filtra y analiza el rendimiento de las ventas activas.</CardDescription>
                 </div>
                 {canImportData && (
                    <Button onClick={() => setIsImportDialogOpen(true)}>
                        <Upload />
                        Importar Reporte (CSV)
                    </Button>
                 )}
             </div>
           </CardHeader>
           <CardContent>
                <div className="flex flex-wrap items-end gap-4 rounded-lg border bg-card p-4">
                    <h3 className="text-sm font-medium flex items-center gap-2 mr-4"><Filter className="h-4 w-4" /> Filtros:</h3>
                    
                    {canFilterByMesa && (
                         <div className="flex-1 min-w-40 space-y-2">
                            <label className="text-sm font-medium">Mesa</label>
                            <Select value={mesaFilter} onValueChange={setMesaFilter}>
                                <SelectTrigger><SelectValue placeholder="Filtrar por mesa..." /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todas las Mesas</SelectItem>
                                    {visibleMesas.map(mesa => <SelectItem key={mesa} value={mesa}>{mesa}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                    
                     {canFilterByExecutive && (
                         <div className="flex-1 min-w-40 space-y-2">
                            <label className="text-sm font-medium">Ejecutivo</label>
                            <Select value={executiveFilter} onValueChange={setExecutiveFilter}>
                                <SelectTrigger><SelectValue placeholder="Filtrar por ejecutivo..." /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todos los Ejecutivos</SelectItem>
                                    {visibleExecutives.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="flex-1 min-w-48 space-y-2">
                         <label className="text-sm font-medium">Rango de Fechas</label>
                         <DateRangePicker onUpdate={({ range }) => setDateRange(range)} />
                    </div>
                </div>
            </CardContent>
        </Card>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Ventas (GPV M0)</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground text-green-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">S/ {kpiData.totalGpv.toLocaleString('es-PE')}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Dispositivos Activos</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground text-blue-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{kpiData.activeDevices}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Ticket Promedio</CardTitle>
                    <LineChart className="h-4 w-4 text-muted-foreground text-orange-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">S/ {kpiData.averageTicket.toLocaleString('es-PE', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Meta Membresía (4k)</CardTitle>
                    <Trophy className="h-4 w-4 text-muted-foreground text-amber-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{kpiData.reached4kGoal}</div>
                </CardContent>
            </Card>
        </div>


        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline">
              <FileText />
              Ventas Activas ({filteredData.length})
            </CardTitle>
            <CardDescription>
              Esta tabla muestra todos los dispositivos vendidos que coinciden con los filtros aplicados.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="max-h-[60vh] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card/95 backdrop-blur-sm">
                    <TableRow>
                      <TableHead>Fecha Venta</TableHead>
                      <TableHead>N° RUC</TableHead>
                      <TableHead>Nombre Comercial</TableHead>
                      <TableHead>Vendedor</TableHead>
                      <TableHead>Serie</TableHead>
                      <TableHead className="text-right">GPV M0</TableHead>
                      <TableHead className="text-right">Trx M0</TableHead>
                      <TableHead className="text-right">GPV M1</TableHead>
                      <TableHead className="text-right">GPV M2</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.map((device) => (
                      <TableRow key={device.num_serie}>
                         <TableCell>
                            {device.saleDate ? format(new Date(device.saleDate), 'dd/MM/yyyy', { locale: es }) : 'N/A'}
                         </TableCell>
                        <TableCell className="text-muted-foreground">{device.id_merchant}</TableCell>
                        <TableCell className='font-medium'>{device.nbr_comercial}</TableCell>
                        <TableCell>{device.assignedTo}</TableCell>
                        <TableCell className="text-muted-foreground">{device.num_serie}</TableCell>
                        <TableCell className="text-right font-mono font-semibold">S/ {device.gpv_m0.toLocaleString('es-PE')}</TableCell>
                        <TableCell className="text-right font-mono">{device.trx_m0}</TableCell>
                        <TableCell className="text-right font-mono">S/ {device.gpv_m1.toLocaleString('es-PE')}</TableCell>
                        <TableCell className="text-right font-mono">S/ {device.gpv_m2.toLocaleString('es-PE')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
               <div className="border-t pt-4">
                    <form action={handleGenerateReport}>
                        <Button type="submit" disabled={isReportLoading} className="w-full sm:w-auto">
                            {isReportLoading ? <Loader2 className="animate-spin" /> : <Rocket />}
                            Generar Análisis con IA de la Vista Actual
                        </Button>
                    </form>
                    {isReportVisible && (
                        <Alert className="mt-4">
                            <FileText className="h-4 w-4" />
                            <AlertTitle>Análisis de Ventas por IA</AlertTitle>
                            <AlertDescription className="whitespace-pre-wrap">
                                {isReportLoading ? 'Generando tu reporte...' : (state.summary || 'No se pudo generar el reporte.')}
                            </AlertDescription>
                        </Alert>
                    )}
               </div>
          </CardContent>
        </Card>
      </div>

       <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline">Importar Reporte de Ventas</DialogTitle>
            <DialogDescription>Sube un archivo CSV para actualizar los datos de transacciones de los dispositivos existentes.</DialogDescription>
          </DialogHeader>
          <ImportSalesForm onSalesDataImported={handleSalesDataImported} allCurrentDevices={devices} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
