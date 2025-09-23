
'use client';

import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar, Tag, ShieldCheck, Star, QrCode, Gift } from 'lucide-react';

export default function OffersPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Oferta Comercial Setiembre 2025" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Vigencia: Del 01 al 30 de Setiembre</span>
        </div>

        <Accordion type="multiple" defaultValue={['item-1', 'item-2']} className="w-full space-y-4">
          <AccordionItem value="item-1" className="border-b-0">
             <Card>
                <AccordionTrigger className="p-6 font-headline text-lg hover:no-underline">
                    <div className="flex items-center gap-3">
                        <Tag className="h-6 w-6 text-primary" />
                        Comercio Nuevo
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                    <div className="px-6 pb-6">
                        <p className="mb-4 text-muted-foreground">Precios para nuevos comercios según tipo de RUC y banco.</p>
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Con Cuenta BCP</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableBody>
                                            <TableRow>
                                                <TableCell className="font-medium">RUC 20</TableCell>
                                                <TableCell className="text-right font-headline text-lg">S/ 169.00</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell className="font-medium">RUC 10 CN</TableCell>
                                                <TableCell className="text-right font-headline text-lg">S/ 249.00</TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                             <Card>
                                <CardHeader>
                                    <CardTitle>Otros Bancos</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableBody>
                                            <TableRow>
                                                <TableCell className="font-medium">RUC 20</TableCell>
                                                <TableCell className="text-right font-headline text-lg">S/ 179.00</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell className="font-medium">RUC 10 CN</TableCell>
                                                <TableCell className="text-right font-headline text-lg">S/ 259.00</TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </AccordionContent>
             </Card>
          </AccordionItem>
          
          <AccordionItem value="item-2" className="border-b-0">
            <Card>
                <AccordionTrigger className="p-6 font-headline text-lg hover:no-underline">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="h-6 w-6 text-primary" />
                        Planes de Membresía
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                     <div className="space-y-6 px-6 pb-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>Plan Membresía 8K</span>
                                    <Badge variant="secondary">Vigencia: 01 al 14 de Setiembre</Badge>
                                </CardTitle>
                                <CardDescription>Con todos los bancos.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                     <TableBody>
                                        <TableRow>
                                            <TableCell className="font-medium">RUC 20</TableCell>
                                            <TableCell className="text-right font-headline text-lg">S/ 79.00</TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>Plan Membresía 4K</span>
                                    <Badge variant="secondary">Vigencia: 01 al 14 de Setiembre</Badge>
                                </CardTitle>
                                <CardDescription>Todos los bancos. Requiere GPV de 4K Mensual por cada POS vendido.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                     <TableBody>
                                        <TableRow>
                                            <TableCell className="font-medium">RUC 20</TableCell>
                                            <TableCell className="text-right font-headline text-lg">S/ 99.00</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell className="font-medium">RUC 10</TableCell>
                                            <TableCell className="text-right font-headline text-lg">S/ 139.00</TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>Membresía Regular</span>
                                    <Badge variant="secondary">Vigencia: 15 al 30 de Setiembre</Badge>
                                </CardTitle>
                                <CardDescription>Todos los bancos.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                     <TableBody>
                                        <TableRow>
                                            <TableCell className="font-medium">RUC 20</TableCell>
                                            <TableCell className="text-right font-headline text-lg">S/ 99.00</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell className="font-medium">RUC 10</TableCell>
                                            <TableCell className="text-right font-headline text-lg">S/ 149.00</TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>
                </AccordionContent>
            </Card>
          </AccordionItem>

           <AccordionItem value="item-3" className="border-b-0">
            <Card>
                <AccordionTrigger className="p-6 font-headline text-lg hover:no-underline">
                     <div className="flex items-center gap-3">
                        <Star className="h-6 w-6 text-primary" />
                        Campañas Especiales
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                    <div className="space-y-6 px-6 pb-6">
                        <div className="rounded-lg border p-4">
                            <h4 className="flex items-center gap-2 font-semibold"><QrCode className="h-5 w-5" />Campaña QR</h4>
                            <p className="mt-2 text-sm text-muted-foreground">Solo para cliente BCP HV. Devolución de la comisión cobrada por un GPV de 15K. El comercio debe hacer mínimo 17K por RUC para ser considerado. Vigencia del 01 al 30 de Setiembre (Periodo 6 Meses).</p>
                        </div>
                        <div className="rounded-lg border p-4">
                            <h4 className="flex items-center gap-2 font-semibold"><Gift className="h-5 w-5" />Campaña Costo cero BCP</h4>
                            <p className="mt-2 text-sm text-muted-foreground">Solo para comercios BCP (cuenta de abono). GPV de 17K por POS. Aprobaciones por correo con Adenda firmada y reporte de ventas. Vigencia del 01 al 30 de Setiembre.</p>
                        </div>
                         <div className="rounded-lg border p-4">
                            <h4 className="font-semibold">Abonos FDS y Feriados gratis</h4>
                             <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                                <li><span className="font-semibold text-foreground">GPV mínimo de 17K (P1):</span> Solo cliente BCP. Vigencia del 01 al 30 de Setiembre (Periodo 6 Meses).</li>
                                <li><span className="font-semibold text-foreground">GPV mínimo de 17K (P2):</span> Solo cliente BCP. Vigencia del 01 al 30 de Setiembre (Periodo 3 Meses).</li>
                            </ul>
                        </div>
                    </div>
                </AccordionContent>
            </Card>
           </AccordionItem>
        </Accordion>
      </main>
    </div>
  );
}
