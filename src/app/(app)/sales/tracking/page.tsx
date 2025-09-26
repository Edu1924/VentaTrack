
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
import type { PosDevice, User, Mesa } from '@/lib/types';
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
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, writeBatch, doc, query, getDocs, where } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';


const initialState = { summary: '' };

export default function SalesTrackingPage() {
  const { user } = useDashboard();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isImportDialogOpen, setIsImportDialogOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  
  const [allUsers, setAllUsers] = React.useState<User[]>([]);
  const [allMesas, setAllMesas] = React.useState<Mesa[]>([]);

  const [devices, setDevices] = React.useState<PosDevice[]>([]);
  const [refreshKey, setRefreshKey] = React.useState(0);

  const [visibleExecutives, setVisibleExecutives] = React.useState<User[]>([]);
  const [visibleMesas, setVisibleMesas] = React.useState<string[]>([]);
  
  const [mesaFilter, setMesaFilter] = React.useState<string>('all');
  const [executiveFilter, setExecutiveFilter] = React.useState<string>('all');
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(undefined);

  const [state, formAction, isReportLoading] = useActionState(generateReportAction, initialState);
  const [isReportVisible, setIsReportVisible] = React.useState(false);

  // Effect to fetch all users and mesas (only for roles that can see them)
  React.useEffect(() => {
    if (!user || !firestore) return;
    
    const fetchData = async () => {
        const usersCollectionRef = collection(firestore, 'users');
        let userQueries: any[] = [];
        
        if (user.role === 'Administrator' || user.role === 'HR') {
            userQueries.push(query(usersCollectionRef));
        } else if (user.role === 'Coordinator') {
            const managedSupervisorIds = user.team || [];
            if(managedSupervisorIds.length > 0) {
                userQueries.push(query(usersCollectionRef, where('supervisorId', 'in', managedSupervisorIds)));
                userQueries.push(query(usersCollectionRef, where('id', 'in', managedSupervisorIds)));
            }
        } else if (user.role === 'Supervisor') {
            userQueries.push(query(usersCollectionRef, where('supervisorId', '==', user.id)));
            userQueries.push(query(usersCollectionRef, where('id', '==', user.id)));
        } else { // Executive
             userQueries.push(query(usersCollectionRef, where('id', '==', user.id)));
        }

        try {
            const userSnapshots = await Promise.all(userQueries.map(q => getDocs(q)));
            const usersData = userSnapshots.flatMap(snap => snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as User)));
            setAllUsers(usersData);

            const mesasCollectionRef = collection(firestore, 'mesas');
            const mesasSnapshot = await getDocs(mesasCollectionRef);
            const mesasData = mesasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data()} as Mesa));
            setAllMesas(mesasData);

        } catch (error) {
            console.error("Error fetching initial data for filters:", error);
        }
    }
    fetchData();
  }, [user, firestore]);


  // Effect to determine visible executives and mesas based on current user role and fetched users
  React.useEffect(() => {
    if (!user || allUsers.length === 0 || allMesas.length === 0) return;

    let executives: User[] = [];
    let mesas: string[] = [];

    switch (user.role) {
      case 'Administrator':
        executives = allUsers.filter(u => u.role === 'Executive');
        mesas = allMesas.map(m => m.name);
        break;
      case 'Coordinator':
        const managedSupervisorIds = user.team || [];
        executives = allUsers.filter(u => u.role === 'Executive' && u.supervisorId && managedSupervisorIds.includes(u.supervisorId));
        mesas = [...new Set(executives.map(e => e.mesa).filter(Boolean))] as string[];
        break;
      case 'Supervisor':
        executives = allUsers.filter(u => u.role === 'Executive' && u.supervisorId === user.id);
        mesas = [...new Set(executives.map(e => e.mesa).filter(Boolean))] as string[];
        break;
      case 'Executive':
        executives = [user];
        mesas = user.mesa ? [user.mesa] : [];
        break;
    }
    setVisibleExecutives(executives);
    setVisibleMesas(mesas);
    setMesaFilter('all');
    setExecutiveFilter('all');
    setDateRange(undefined);
  }, [user, allUsers, allMesas]);
  
  // Effect to fetch POS devices based on user role
  React.useEffect(() => {
    if (!user || allUsers.length === 0 || !firestore) return;

    const fetchDevices = async () => {
        setIsLoading(true);
        const devicesCollectionRef = collection(firestore, 'posDevices');
        let teamDeaxCodes: string[] = [];
        
        const relevantUsers = allUsers.filter(u => {
            if (user.role === 'Administrator' || user.role === 'HR') return true;
            if (user.role === 'Coordinator') {
                const managedSupervisorIds = user.team || [];
                return (u.supervisorId && managedSupervisorIds.includes(u.supervisorId)) || managedSupervisorIds.includes(u.id);
            }
            if (user.role === 'Supervisor') return u.supervisorId === user.id || u.id === user.id;
            if (user.role === 'Executive') return u.id === user.id;
            return false;
        });

        teamDeaxCodes = relevantUsers.map(u => u.deaxCode).filter(Boolean) as string[];

        if (teamDeaxCodes.length === 0) {
            setDevices([]);
            setIsLoading(false);
            return;
        }

        const chunkArray = <T>(arr: T[], size: number) =>
            Array.from({ length: Math.ceil(arr.length / size) }, (v, i) =>
                arr.slice(i * size, i * size + size)
        );

        const deaxCodeChunks = chunkArray(teamDeaxCodes, 30);
        
        try {
            const queryPromises = deaxCodeChunks.map(chunk => 
                getDocs(query(devicesCollectionRef, where('cod_vendedor', 'in', chunk)))
            );

            const querySnapshots = await Promise.all(queryPromises);
            const fetchedDevices = querySnapshots.flatMap(snap => snap.docs.map(doc => ({ num_serie: doc.id, ...doc.data() } as PosDevice)));
            setDevices(fetchedDevices);
        } catch (error) {
            console.error("Error fetching devices for sales tracking:", error);
            setDevices([]);
        } finally {
            setIsLoading(false);
        }
    }
    
    fetchDevices();
  }, [user, allUsers, firestore, refreshKey]);


  const filteredData = React.useMemo(() => {
    if (!devices) return [];

    let data = devices.filter(d => d.assignmentStatus === 'Accepted' && d.saleDate);

    if (mesaFilter !== 'all') {
      data = data.filter(d => d.mesa === mesaFilter);
    }
    if (executiveFilter !== 'all') {
        const executive = allUsers?.find(u => u.id === executiveFilter);
        if (executive) {
            data = data.filter(d => d.cod_vendedor === executive.deaxCode);
        }
    }
    if (dateRange?.from) {
        data = data.filter(d => new Date(d.saleDate!) >= dateRange.from!);
    }
    if (dateRange?.to) {
        data = data.filter(d => new Date(d.saleDate!) <= dateRange.to!);
    }

    return data.sort((a, b) => new Date(b.saleDate!).getTime() - new Date(a.saleDate!).getTime());
  }, [devices, mesaFilter, executiveFilter, dateRange, allUsers]);
  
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
    const formData = new FormData();
    formData.append('devicesCsv', JSON.stringify(filteredData));
    formAction(formData);
  };
  
 const handleSalesDataImported = (updatedData: any[]) => {
      if (!firestore) return;

      const batch = writeBatch(firestore);
      
      updatedData.forEach(row => {
          if (row.num_serie) {
              const deviceRef = doc(firestore, 'posDevices', row.num_serie);
              const updatePayload: Partial<PosDevice> = {};
              
              const fieldsToUpdate = ['gpv_m0', 'trx_m0', 'gpv_m1', 'trx_m1', 'gpv_m2', 'trx_m2'];
              fieldsToUpdate.forEach(field => {
                  if (row[field] !== undefined && row[field] !== null) {
                      const value = field.startsWith('gpv') ? parseFloat(row[field]) : parseInt(row[field], 10);
                      if (!isNaN(value)) {
                         (updatePayload as any)[field] = value;
                      }
                  }
              });
              
              if (Object.keys(updatePayload).length > 0) {
                 batch.update(deviceRef, updatePayload);
              }
          }
      });
      
      batch.commit()
        .then(() => {
            setIsImportDialogOpen(false);
            setRefreshKey(k => k + 1);
            toast({
                title: 'Actualización Exitosa',
                description: 'Los datos de ventas han sido actualizados en la base de datos.',
            });
        })
        .catch(error => {
            console.error("Error updating sales data: ", error);
            errorEmitter.emit(
                'permission-error',
                new FirestorePermissionError({
                    path: '/posDevices/[multiple]',
                    operation: 'update',
                    requestResourceData: { info: 'Batch update from CSV import.' }
                })
            );
        });
  };
  
  const canImportData = user && ['Administrator', 'Coordinator'].includes(user.role);
  const canFilterByMesa = user && ['Administrator', 'Coordinator', 'Supervisor'].includes(user.role);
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
        
        { isLoading ? <Card><CardContent className="p-6">Cargando datos...</CardContent></Card> : 
        <>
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
                        <Button onClick={handleGenerateReport} disabled={isReportLoading || filteredData.length === 0} className="w-full sm:w-auto">
                            {isReportLoading ? <Loader2 className="animate-spin" /> : <Rocket />}
                            Generar Análisis con IA de la Vista Actual
                        </Button>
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
        </>
        }
      </div>

       <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline">Importar Reporte de Ventas</DialogTitle>
            <DialogDescription>Sube un archivo CSV para actualizar los datos de transacciones de los dispositivos existentes.</DialogDescription>
          </DialogHeader>
          <ImportSalesForm onSalesDataImported={handleSalesDataImported} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

    
