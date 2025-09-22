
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
import type { PosDevice } from '@/lib/types';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { allUsers } from '@/lib/data';
import { useDashboard } from '@/app/(app)/layout';

interface PosInventoryTableProps {
  devices: PosDevice[];
}

export function PosInventoryTable({ devices }: PosInventoryTableProps) {
  const { user } = useDashboard();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');
  const [assignmentStatusFilter, setAssignmentStatusFilter] = React.useState('all');

  const getOperationalStatus = (device: PosDevice) => {
    if (device.gpv_m0 >= 400 && device.trx_m0 >= 3) {
      return { label: 'Activo', variant: 'default', className: 'bg-green-100 text-green-800 border-green-200' };
    }
    if (device.gpv_m0 > 0 || device.trx_m0 > 0) {
      return { label: 'Baja Actividad', variant: 'secondary' };
    }
    return { label: 'Inactivo', variant: 'destructive' };
  };

  const getAssignmentStatusBadge = (status?: PosDevice['assignmentStatus']) => {
    switch (status) {
      case 'Accepted':
        return <Badge variant="default" className="bg-green-600 hover:bg-green-700">Aceptado</Badge>;
      case 'Pending Acceptance':
        return <Badge variant="default" className="bg-yellow-500 hover:bg-yellow-600 text-black">Pendiente</Badge>;
      case 'Unassigned':
      default:
        return <Badge variant="outline">No Asignado</Badge>;
    }
  };

  const visibleDevices = React.useMemo(() => {
    if (!user) return [];
    if (user.role === 'Supervisor') {
        const myExecutiveNames = allUsers.filter(u => u.supervisorId === user.id).map(u => u.name);
        // A supervisor sees their own devices, their executives' devices, and unassigned devices from their mesa
        return devices.filter(device => 
            (device.assignedTo === user.name) ||
            (device.assignedTo && myExecutiveNames.includes(device.assignedTo)) ||
            (device.assignmentStatus === 'Unassigned' && device.mesa === user.mesa)
        );
    }
     if (user.role === 'Coordinator') {
        const mySupervisorIds = user.team || [];
        const mySupervisors = allUsers.filter(u => mySupervisorIds.includes(u.id!));
        const mySupervisorNames = mySupervisors.map(u => u.name);
        const myExecutiveNames = allUsers.filter(u => u.supervisorId && mySupervisorIds.includes(u.supervisorId)).map(u => u.name);
        const teamNames = [user.name, ...mySupervisorNames, ...myExecutiveNames];
        // A coordinator sees devices of their whole hierarchy and unassigned devices from their mesa.
         return devices.filter(device => 
            (device.assignedTo && teamNames.includes(device.assignedTo)) ||
            (device.assignmentStatus === 'Unassigned' && device.mesa === user.mesa)
        );
    }
    if (user.role === 'Executive') {
      return devices.filter(device => device.assignedTo === user.name);
    }
    // Admin and HR see all devices
    return devices;
  }, [devices, user]);

  const filteredDevices = visibleDevices.filter((device) => {
    const operationalStatusInfo = getOperationalStatus(device);
    const operationalStatusLabel = operationalStatusInfo.label.toLowerCase().replace(' ', '-');
    const assignmentStatusLabel = (device.assignmentStatus || 'unassigned').toLowerCase().replace(' ', '-');

    const matchesSearch =
      (device.nbr_comercial && device.nbr_comercial.toLowerCase().includes(searchTerm.toLowerCase())) ||
      device.num_serie.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (device.assignedTo && device.assignedTo.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesOperationalStatus = statusFilter === 'all' || operationalStatusLabel === statusFilter;
    const matchesAssignmentStatus = assignmentStatusFilter === 'all' || assignmentStatusLabel === assignmentStatusFilter;
      
    return matchesSearch && matchesOperationalStatus && matchesAssignmentStatus;
  });
  
  const deviceCounts = visibleDevices.reduce((acc, device) => {
    const status = getOperationalStatus(device).label;
    if(status === 'Activo') acc.active++;
    else if(status === 'Baja Actividad') acc.lowActivity++;
    else acc.inactive++;
    return acc;
  }, { active: 0, lowActivity: 0, inactive: 0, total: visibleDevices.length });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Inventario de POS</CardTitle>
        <CardDescription>
          Lista de dispositivos POS. Total: {deviceCounts.total} | 
          Activos: <span className="text-green-600 font-medium">{deviceCounts.active}</span> | 
          Baja Actividad: <span className="text-muted-foreground">{deviceCounts.lowActivity}</span> | 
          Inactivos: <span className="text-destructive">{deviceCounts.inactive}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <Input
            placeholder="Buscar por nombre, serie o asignado..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los Estados</SelectItem>
              <SelectItem value="activo">Activo</SelectItem>
              <SelectItem value="baja-actividad">Baja Actividad</SelectItem>
              <SelectItem value="inactivo">Inactivo</SelectItem>
            </SelectContent>
          </Select>
          <Select value={assignmentStatusFilter} onValueChange={setAssignmentStatusFilter}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Filtrar por estado de asignación" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toda la Asignación</SelectItem>
              <SelectItem value="accepted">Aceptado</SelectItem>
              <SelectItem value="pending-acceptance">Pendiente de Aceptación</SelectItem>
              <SelectItem value="unassigned">No Asignado</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="max-h-[60vh] overflow-auto">
          <Table>
            <TableHeader className='sticky top-0 bg-card/95 backdrop-blur-sm'>
              <TableRow>
                <TableHead>Número de Serie</TableHead>
                <TableHead>Asignado a</TableHead>
                <TableHead>Estado Asignación</TableHead>
                <TableHead>Nombre Comercial</TableHead>
                <TableHead>Producto</TableHead>
                <TableHead>Estado Operativo</TableHead>
                <TableHead className="text-right">GPV (Mes Actual)</TableHead>
                <TableHead className="text-right">TRX (Mes Actual)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDevices.map((device) => {
                  const status = getOperationalStatus(device);
                  return (
                    <TableRow key={device.num_serie}>
                        <TableCell className="font-medium text-muted-foreground">{device.num_serie}</TableCell>
                        <TableCell>
                          {device.assignedTo ? (
                            <Badge variant="outline">{device.assignedTo}</Badge>
                          ) : (
                            <span className="text-muted-foreground/50">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                            {getAssignmentStatusBadge(device.assignmentStatus)}
                        </TableCell>
                        <TableCell>{device.nbr_comercial}</TableCell>
                        <TableCell>{device.producto}</TableCell>
                        <TableCell>
                            <Badge variant={status.variant as any} className={status.className}>
                                {status.label}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right">S/ {device.gpv_m0.toFixed(2)}</TableCell>
                        <TableCell className="text-right">{device.trx_m0}</TableCell>
                    </TableRow>
                  )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

    