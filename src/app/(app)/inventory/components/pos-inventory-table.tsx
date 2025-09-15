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

interface PosInventoryTableProps {
  devices: PosDevice[];
}

export function PosInventoryTable({ devices }: PosInventoryTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');

  const getStatus = (device: PosDevice) => {
    if (device.gpv_m0 >= 400 && device.trx_m0 >= 3) {
      return { label: 'Active', variant: 'default', className: 'bg-accent text-accent-foreground' };
    }
    if (device.gpv_m0 > 0 || device.trx_m0 > 0) {
      return { label: 'Low Activity', variant: 'secondary' };
    }
    return { label: 'Inactive', variant: 'destructive' };
  };

  const filteredDevices = devices.filter((device) => {
    const status = getStatus(device).label.toLowerCase();
    const matchesSearch =
      device.nbr_comercial.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.num_serie.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (device.assignedTo && device.assignedTo.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus =
      statusFilter === 'all' || status.replace(' ', '-').includes(statusFilter);
    return matchesSearch && matchesStatus;
  });
  
  const deviceCounts = devices.reduce((acc, device) => {
    const status = getStatus(device).label;
    if(status === 'Active') acc.active++;
    else if(status === 'Low Activity') acc.lowActivity++;
    else acc.inactive++;
    return acc;
  }, { active: 0, lowActivity: 0, inactive: 0, total: devices.length });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">POS Inventory</CardTitle>
        <CardDescription>
          A list of all POS devices in the inventory. Total: {deviceCounts.total} | 
          Active: <span className="text-accent-foreground">{deviceCounts.active}</span> | 
          Low Activity: <span className="text-muted-foreground">{deviceCounts.lowActivity}</span> | 
          Inactive: <span className="text-destructive-foreground">{deviceCounts.inactive}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex items-center gap-4">
          <Input
            placeholder="Search by name, serial, or assignee..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="low-activity">Low Activity</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="max-h-[60vh] overflow-auto">
          <Table>
            <TableHeader className='sticky top-0 bg-card'>
              <TableRow>
                <TableHead>Serial Number</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Commercial Name</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">GPV (Current Month)</TableHead>
                <TableHead className="text-right">TRX (Current Month)</TableHead>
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
                            <span className="text-muted-foreground/50">Unassigned</span>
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
