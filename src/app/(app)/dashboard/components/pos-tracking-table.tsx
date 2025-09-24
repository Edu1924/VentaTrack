'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { PosDevice } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface PosTrackingTableProps {
  devices: PosDevice[];
}

export function PosTrackingTable({ devices }: PosTrackingTableProps) {
    const sortedDevices = devices.sort((a, b) => {
        const dateA = a.saleDate ? new Date(a.saleDate).getTime() : 0;
        const dateB = b.saleDate ? new Date(b.saleDate).getTime() : 0;
        return dateB - dateA; // Sort by most recent sale date first
    });
    
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Seguimiento de Ventas y Dispositivos</CardTitle>
        <CardDescription>Tus ventas más recientes y el rendimiento de tus dispositivos asignados.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha Venta</TableHead>
              <TableHead>N° RUC</TableHead>
              <TableHead>Nombre Comercial</TableHead>
              <TableHead>Serie</TableHead>
              <TableHead className="text-right">Oferta</TableHead>
              <TableHead className="text-right">GPV M0</TableHead>
              <TableHead className="text-right">GPV M1</TableHead>
              <TableHead className="text-right">GPV M2</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedDevices.map((device) => (
              <TableRow key={device.num_serie}>
                <TableCell className="font-medium">
                    {device.saleDate ? format(parseISO(device.saleDate), 'dd MMM yyyy', { locale: es }) : <Badge variant="outline">Sin Venta</Badge>}
                </TableCell>
                <TableCell className="text-muted-foreground">{device.id_merchant}</TableCell>
                <TableCell>{device.nbr_comercial || <span className="text-muted-foreground/50">N/A</span>}</TableCell>
                <TableCell className="text-muted-foreground">{device.num_serie}</TableCell>
                <TableCell className="text-right font-mono">{device.oferta.toFixed(2)}</TableCell>
                <TableCell className="text-right font-mono">{device.gpv_m0.toFixed(2)}</TableCell>
                <TableCell className="text-right font-mono">{device.gpv_m1.toFixed(2)}</TableCell>
                <TableCell className="text-right font-mono">{device.gpv_m2.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
