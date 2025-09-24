
'use client';

import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UploadCloud, Loader2, Download } from 'lucide-react';
import Papa, { unparse } from 'papaparse';
import type { PosDevice } from '@/lib/types';

interface ImportSalesFormProps {
    onSalesDataImported: (devices: PosDevice[]) => void;
    allCurrentDevices: PosDevice[];
}

const REQUIRED_COLUMNS = ['num_serie', 'gpv_m0', 'trx_m0', 'gpv_m1', 'trx_m1', 'gpv_m2', 'trx_m2'];

export function ImportSalesForm({ onSalesDataImported, allCurrentDevices }: ImportSalesFormProps) {
    const { toast } = useToast();
    const [file, setFile] = React.useState<File | null>(null);
    const [fileName, setFileName] = React.useState<string>('');
    const [isProcessing, setIsProcessing] = React.useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            if (selectedFile.type !== 'text/csv') {
                toast({
                    variant: 'destructive',
                    title: 'Formato de archivo inválido',
                    description: 'Por favor, sube un archivo en formato CSV.'
                });
                return;
            }
            setFile(selectedFile);
            setFileName(selectedFile.name);
        }
    };
    
    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleDownloadTemplate = () => {
        const sampleData = [
            {
                num_serie: 'P3C3240701014832',
                gpv_m0: 7461, trx_m0: 158,
                gpv_m1: 0, trx_m1: 0,
                gpv_m2: 898.5, trx_m2: 16,
            },
            {
                num_serie: 'P3C3240701014828',
                gpv_m0: 30260.8, trx_m0: 337,
                gpv_m1: 142, trx_m1: 2,
                gpv_m2: 0, trx_m2: 0,
            }
        ];

        const csv = unparse(sampleData, { header: true });
        const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'plantilla_actualizacion_ventas.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const processAndImport = () => {
        if (!file) {
            toast({ variant: 'destructive', title: 'No hay archivo seleccionado.' });
            return;
        }

        setIsProcessing(true);

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                if (results.errors.length > 0) {
                    toast({
                        variant: 'destructive',
                        title: 'Error al procesar el archivo CSV',
                        description: `Error en la fila ${results.errors[0].row}: ${results.errors[0].message}`
                    });
                    setIsProcessing(false);
                    return;
                }

                const headers = results.meta.fields || [];
                const missingColumns = REQUIRED_COLUMNS.filter(col => !headers.includes(col));
                if (missingColumns.length > 0) {
                    toast({
                        variant: 'destructive',
                        title: 'Columnas Faltantes',
                        description: `El CSV debe incluir: ${missingColumns.join(', ')}`
                    });
                    setIsProcessing(false);
                    return;
                }

                let updatedCount = 0;
                const updatedDevices = [...allCurrentDevices];

                (results.data as any[]).forEach((row: any) => {
                    const deviceIndex = updatedDevices.findIndex(d => d.num_serie === row.num_serie);
                    if (deviceIndex !== -1) {
                        const device = updatedDevices[deviceIndex];
                        // Update transaction data, converting to numbers and providing defaults
                        device.gpv_m0 = parseFloat(row.gpv_m0) || device.gpv_m0;
                        device.trx_m0 = parseInt(row.trx_m0, 10) || device.trx_m0;
                        device.gpv_m1 = parseFloat(row.gpv_m1) || device.gpv_m1;
                        device.trx_m1 = parseInt(row.trx_m1, 10) || device.trx_m1;
                        device.gpv_m2 = parseFloat(row.gpv_m2) || device.gpv_m2;
                        device.trx_m2 = parseInt(row.trx_m2, 10) || device.trx_m2;
                        
                        updatedDevices[deviceIndex] = device;
                        updatedCount++;
                    }
                });

                onSalesDataImported(updatedDevices);

                toast({
                    title: '¡Actualización Exitosa!',
                    description: `Se han actualizado ${updatedCount} registros de dispositivos.`
                });

                setFile(null);
                setFileName('');
                setIsProcessing(false);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
            error: () => {
                toast({ variant: 'destructive', title: 'Error al leer el archivo.' });
                setIsProcessing(false);
            }
        });
    };

    return (
        <div className="space-y-6 py-4">
            <div className="space-y-2">
                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <p className="text-sm text-muted-foreground flex-1">
                        El CSV debe tener al menos la columna `num_serie` para identificar el POS y las columnas de transacciones a actualizar (ej. `gpv_m0`, `trx_m0`).
                    </p>
                    <Button onClick={handleDownloadTemplate} variant="link" size="sm">
                        <Download />
                        Descargar Plantilla
                    </Button>
                </div>
                <Input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".csv"
                />
                <Button onClick={handleUploadClick} variant="outline" className="w-full" disabled={isProcessing}>
                    <UploadCloud className="mr-2 h-4 w-4" />
                    {isProcessing ? 'Procesando...' : (fileName || 'Seleccionar archivo CSV...')}
                </Button>
            </div>
            <Button onClick={processAndImport} className="w-full" disabled={!file || isProcessing}>
                {isProcessing ? <Loader2 className="animate-spin" /> : 'Procesar y Actualizar Datos'}
            </Button>
        </div>
    );
}

    