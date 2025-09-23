
'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { PosDevice, User } from '@/lib/types';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { allUsers } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Search } from 'lucide-react';

interface PosInventoryTableProps {
  devices: PosDevice[];
}

export function PosInventoryTable({ devices }: PosInventoryTableProps) {
  const { user } = useDashboard();
  
  // State for filter inputs
  const [searchTerm, setSearchTerm] = React.useState('');
  const [operationalStatusFilter, setOperationalStatusFilter] = React.useState('all');
  const [assignmentStatusFilter, setAssignmentStatusFilter] = React.useState('all');
  
  // State for applied filters
  const [appliedSearchTerm, setAppliedSearchTerm] = React.useState('');
  const [appliedOperationalStatus, setAppliedOperationalStatus] = React.useState('all');
  const [appliedAssignmentStatus, setAppliedAssignmentStatus] = React.useState('all');

  const usersById = React.useMemo(() => {
    return allUsers.reduce((acc, u) => {
        if (u.id) acc[u.id] = u;
        return acc;
    }, {} as Record<string, User>);
  }, []);

  const handleSearch = () => {
    setAppliedSearchTerm(searchTerm);
    setAppliedOperationalStatus(operationalStatusFilter);
    setAppliedAssignmentStatus(assignmentStatusFilter);
  };

  const getOperationalStatus = (device: PosDevice) => {
    if (device.gpv_m0 >= 400) {
      return { label: 'Activo', variant: 'default', className: 'bg-green-100 text-green-800 border-green-200' };
    }
    if (device.gpv_m0 > 0) {
      return { label: 'Baja Actividad', variant: 'secondary' };
    }
    return { label: 'Inactivo', variant: 'destructive' };
  };

  const getAssignmentStatusBadge = (status?: PosDevice['assignmentStatus']) => {
    switch (status) {
      case 'Accepted':
        return <Badge variant="default" className="bg-sky-600 hover:bg-sky-700">Vendido/Aceptado</Badge>;
       case 'In Possession':
        return <Badge variant="default" className="bg-blue-600 hover:bg-blue-700">En Posesión</Badge>;
      case 'Pending Acceptance':
        return <Badge variant="default" className="bg-yellow-500 hover:bg-yellow-600 text-black">Pendiente Aceptación</Badge>;
      case 'Unassigned':
      default:
        return <Badge variant="outline">En Almacén</Badge>;
    }
  };
  
  const getTeamMemberDeaxCodes = React.useCallback((currentUser: User): string[] => {
    if (!currentUser) return [];
    
    let teamDeaxCodes: string[] = [];
    if(currentUser.deaxCode) teamDeaxCodes.push(currentUser.deaxCode);

    if (currentUser.role === 'Supervisor') {
        const myExecutives = allUsers.filter(u => u.supervisorId === currentUser.id);
        myExecutives.forEach(u => u.deaxCode && teamDeaxCodes.push(u.deaxCode));
    } else if (currentUser.role === 'Coordinator') {
        const mySupervisors = allUsers.filter(u => currentUser.team?.includes(u.id!));
        mySupervisors.forEach(u => {
          if (u.deaxCode) teamDeaxCodes.push(u.deaxCode);
          const supervisorExecutives = allUsers.filter(exec => exec.supervisorId === u.id);
          supervisorExecutives.forEach(exec => exec.deaxCode && teamDeaxCodes.push(exec.deaxCode));
        });
    }
    
    return teamDeaxCodes;
  }, []);

  const visibleDevices = React.useMemo(() => {
    if (!user) return [];
    
    switch (user.role) {
      case 'Administrator':
      case 'HR':
        return devices;
      case 'Coordinator':
      case 'Supervisor':
        const teamDeaxCodes = getTeamMemberDeaxCodes(user);
        return devices.filter(d => 
            (d.cod_vendedor && teamDeaxCodes.includes(d.cod_vendedor)) || 
            (d.possessedBy && usersById[d.possessedBy] && teamDeaxCodes.includes(usersById[d.possessedBy].deaxCode || ''))
        );
      case 'Executive':
        return devices.filter(d => d.cod_vendedor === user.deaxCode || d.possessedBy === user.id);
      default:
        return [];
    }
  }, [devices, user, getTeamMemberDeaxCodes, usersById]);

  const filteredDevices = React.useMemo(() => {
    if (!visibleDevices) return [];
    return visibleDevices
      .filter((device) => {
        const operationalStatusInfo = getOperationalStatus(device);
        const operationalStatusLabel = operationalStatusInfo.label.toLowerCase().replace(/\s+/g, '-');
        const assignmentStatusLabel = (device.assignmentStatus || 'unassigned').toLowerCase().replace(/\s+/g, '-');

        const possessorName = device.possessedBy ? usersById[device.possessedBy]?.name : '';

        const matchesSearch =
          (device.nbr_comercial && device.nbr_comercial.toLowerCase().includes(appliedSearchTerm.toLowerCase())) ||
          device.num_serie.toLowerCase().includes(appliedSearchTerm.toLowerCase()) ||
          (device.assignedTo && device.assignedTo.toLowerCase().includes(appliedSearchTerm.toLowerCase())) ||
          (possessorName && possessorName.toLowerCase().includes(appliedSearchTerm.toLowerCase()));

        const matchesOperationalStatus = appliedOperationalStatus === 'all' || operationalStatusLabel === appliedOperationalStatus;
        const matchesAssignmentStatus = appliedAssignmentStatus === 'all' || assignmentStatusLabel === appliedAssignmentStatus;
          
        return matchesSearch && matchesOperationalStatus && matchesAssignmentStatus;
      })
      .sort((a, b) => {
          const dateA = a.saleDate ? new Date(a.saleDate).getTime() : (a.assignmentDate ? new Date(a.assignmentDate).getTime() : 0);
          const dateB = b.saleDate ? new Date(b.saleDate).getTime() : (b.assignmentDate ? new Date(b.assignmentDate).getTime() : 0);
          return dateB - dateA; // Sort by most recent date first
      });
  }, [visibleDevices, appliedSearchTerm, appliedOperationalStatus, appliedAssignmentStatus, usersById]);
  
  const deviceCounts = (visibleDevices || []).reduce((acc, device) => {
    const status = getOperationalStatus(device).label;
    if(status === 'Activo') acc.active++;
    else if(status === 'Baja Actividad') acc.lowActivity++;
    else acc.inactive++;
    return acc;
  }, { active: 0, lowActivity: 0, inactive: 0, total: (visibleDevices || []).length });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Detalle de Inventario</CardTitle>
        <CardDescription>
          Lista de dispositivos POS vendidos y en posesión de tu equipo. Total: {deviceCounts.total} | 
          Activos: <span className="text-green-600 font-medium">{deviceCounts.active}</span> | 
          Baja Actividad: <span className="text-muted-foreground">{deviceCounts.lowActivity}</span> | 
          Inactivos: <span className="text-destructive">{deviceCounts.inactive}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-col items-stretch gap-4 sm:flex-row sm:items-end">
          <Input
            placeholder="Buscar por serie, comercio, poseedor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
          <Select value={operationalStatusFilter} onValueChange={setOperationalStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Estado Operativo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos (Operativo)</SelectItem>
              <SelectItem value="activo">Activo</SelectItem>
              <SelectItem value="baja-actividad">Baja Actividad</SelectItem>
              <SelectItem value="inactivo">Inactivo</SelectItem>
            </SelectContent>
          </Select>
          <Select value={assignmentStatusFilter} onValueChange={setAssignmentStatusFilter}>
            <SelectTrigger className="w-full sm:w-[220px]">
              <SelectValue placeholder="Estado de Asignación" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos (Asignación)</SelectItem>
              <SelectItem value="unassigned">En Almacén</SelectItem>
              <SelectItem value="in-possession">En Posesión</SelectItem>
              <SelectItem value="pending-acceptance">Pendiente Aceptación</SelectItem>
              <SelectItem value="accepted">Vendido/Aceptado</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleSearch} className="w-full sm:w-auto">
              <Search />
              Buscar
          </Button>
        </div>
        <div className="max-h-[60vh] overflow-auto">
          <Table>
            <TableHeader className='sticky top-0 bg-card/95 backdrop-blur-sm'>
              <TableRow>
                <TableHead>Número de Serie</TableHead>
                <TableHead>En Posesión de</TableHead>
                <TableHead>Tiempo en Posesión</TableHead>
                <TableHead>Estado Asignación</TableHead>
                <TableHead>Nombre Comercial</TableHead>
                <TableHead>Estado Operativo</TableHead>
                <TableHead className="text-right">GPV (Mes Actual)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDevices && filteredDevices.length > 0 ? (
                filteredDevices.map((device) => {
                    const status = getOperationalStatus(device);
                    const possessor = device.possessedBy ? usersById[device.possessedBy] : null;
                    const timeInPossession = device.assignmentDate 
                      ? formatDistanceToNow(new Date(device.assignmentDate), { addSuffix: false, locale: es }) 
                      : '-';
                    
                    // Highlight old devices in possession
                    const isOld = device.assignmentStatus === 'In Possession' && device.assignmentDate && (new Date().getTime() - new Date(device.assignmentDate).getTime()) > 30 * 24 * 60 * 60 * 1000;

                    return (
                      <TableRow key={device.num_serie} className={isOld ? 'bg-amber-50' : ''}>
                          <TableCell className="font-medium text-muted-foreground">{device.num_serie}</TableCell>
                          <TableCell>
                            {possessor ? (
                              <Badge variant="outline">{possessor.name}</Badge>
                            ) : (
                              <span className="text-muted-foreground/50">Nadie</span>
                            )}
                          </TableCell>
                           <TableCell className={isOld ? 'font-bold text-amber-700' : ''}>
                             {device.assignmentStatus === 'In Possession' ? timeInPossession : '-'}
                          </TableCell>
                          <TableCell>
                              {getAssignmentStatusBadge(device.assignmentStatus)}
                          </TableCell>
                          <TableCell>{device.nbr_comercial || <span className="text-muted-foreground/50">N/A</span>}</TableCell>
                          <TableCell>
                              <Badge variant={status.variant as any} className={status.className}>
                                  {status.label}
                              </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono">S/ {device.gpv_m0.toFixed(2)}</TableCell>
                      </TableRow>
                    )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No se encontraron dispositivos con los filtros actuales.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
