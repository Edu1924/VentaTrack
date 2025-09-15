'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { PosDevice } from '@/lib/types';

interface PosTrackingTableProps {
  devices: PosDevice[];
}

export function PosTrackingTable({ devices }: PosTrackingTableProps) {
    const getStatus = (device: PosDevice) => {
        if (device.gpv_m0 >= 400 && device.trx_m0 >= 3) {
            return <Badge variant="default" className="bg-accent text-accent-foreground">Active</Badge>;
        }
        if (device.gpv_m0 > 0 || device.trx_m0 > 0) {
            return <Badge variant="secondary">Low Activity</Badge>;
        }
        return <Badge variant="destructive">Inactive</Badge>;
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">POS Device Tracking</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Commercial Name</TableHead>
              <TableHead>Serial Number</TableHead>
              <TableHead className="text-right">GPV (M0)</TableHead>
              <TableHead className="text-right">TRX (M0)</TableHead>
              <TableHead>Status Venta (M0)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {devices.map((device) => (
              <TableRow key={device.num_serie}>
                <TableCell className="font-medium">{device.nbr_comercial}</TableCell>
                <TableCell className="text-muted-foreground">{device.num_serie}</TableCell>
                <TableCell className="text-right">S/ {device.gpv_m0.toFixed(2)}</TableCell>
                <TableCell className="text-right">{device.trx_m0}</TableCell>
                <TableCell>{getStatus(device)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
