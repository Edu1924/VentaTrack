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
import { user } from '@/lib/data';

interface PosInventoryTableProps {
  devices: PosDevice[];
}

export function PosInventoryTable({ devices }: PosInventoryTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');

  const getStatus = (device: PosDevice) => {
    if (device.gpv_m0 >= 400 && device.trx_m0 >= 3) {
      return { label: 'Activo', variant: 'default', className: 'bg-accent text-accent-foreground' };
    }
    if (device.gpv_m0 > 0 || device.trx_m0 > 0) {
      return { label: 'Baja Actividad', variant: 'secondary' };
    }
    return { label: 'Inactivo', variant: 'destructive' };
  };

  const visibleDevices = React.useMemo(() => {
    if (user.role === 'Supervisor' || user.role === 'Coordinator') {
      const teamAndSelf = [...(user.team || []), user.name];
      return devices.filter(device => device.assignedTo && teamAndSelf.includes(device.assignedTo));
    }
    if (user.role === 'Executive') {
      return devices.filter(device => device.assignedTo === user.name);
    }
    // HR and others see all devices
    return devices;
  }, [devices]);

  const filteredDevices = visibleDevices.filter((device) => {
    const statusInfo = getStatus(device);
    const statusLabel = statusInfo.label.toLowerCase().replace(' ', '-');
    
    const matchesSearch =
      device.nbr_comercial.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.num_serie.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (device.assignedTo && device.assignedTo.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all' || statusLabel === statusFilter;
      
    return matchesSearch && matchesStatus;
  });
  
  const deviceCounts = visibleDevices.reduce((acc, device) => {
    const status = getStatus(device).label;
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
          Lista de dispositivos POS a tu cargo. Total: {deviceCounts.total} | 
          Activos: <span className="text-accent-foreground">{deviceCounts.active}</span> | 
          Baja Actividad: <span className="text-muted-foreground">{deviceCounts.lowActivity}</span> | 
          Inactivos: <span className="text-destructive-foreground">{deviceCounts.inactive}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex items-center gap-4">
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
        </div>
        <div className="max-h-[60vh] overflow-auto">
          <Table>
            <TableHeader className='sticky top-0 bg-card'>
              <TableRow>
                <TableHead>Número de Serie</TableHead>
                <TableHead>Asignado a</TableHead>
                <TableHead>Nombre Comercial</TableHead>
                <TableHead>Producto</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">GPV (Mes Actual)</TableHead>
                <TableHead className="text-right">TRX (Mes Actual)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDevices.map((device) => {
                  const status = getStatus(device);
                  return (
                    <TableRow key={device.num_serie}>
                        <TableCell className="font-medium text-muted-foreground">{device.num_serie}</TableCell>
                        <TableCell>
                          {device.assignedTo ? (
                            <Badge variant="outline">{device.assignedTo}</Badge>
                          ) : (
                            <span className="text-muted-foreground/50">No asignado</span>
                          )}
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
