
'use client';

import { useState, useRef } from 'react';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, FileText, Loader2, AlertTriangle, ArrowUp, Plus, AlertCircle } from 'lucide-react';
import Papa from 'papaparse';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

type CsvRow = { [key: string]: any; 'gpv_m0_diff'?: 'decreased' | 'increased' | 'same' };

type ProcessingStats = {
  added: number;
  updated: number;
  alerts: number;
};

export default function SalesReportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [previousData, setPreviousData] = useState<CsvRow[]>([]);
  const [mergedData, setMergedData] = useState<CsvRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<ProcessingStats | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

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
      handleParseFile(selectedFile);
    }
  };
  
  const handleParseFile = (fileToParse: File) => {
    setIsLoading(true);
    setStats(null);

    Papa.parse(fileToParse, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true, // Automatically convert numbers
        complete: (results) => {
            if (results.errors.length > 0) {
                console.error("Errors parsing CSV:", results.errors);
                toast({
                    variant: 'destructive',
                    title: 'Error al procesar el archivo',
                    description: 'El archivo CSV tiene un formato incorrecto o está corrupto.'
                });
                setIsLoading(false);
                return;
            }

            const newHeaders = results.meta.fields || [];
            if (!newHeaders.includes('num_serie') || !newHeaders.includes('gpv_m0')) {
                 toast({
                    variant: 'destructive',
                    title: 'Columnas requeridas faltantes',
                    description: 'El archivo debe contener las columnas "num_serie" y "gpv_m0".'
                });
                setIsLoading(false);
                return;
            }
            
            const newData = results.data as CsvRow[];
            const processingStats: ProcessingStats = { added: 0, updated: 0, alerts: 0 };
            
            const previousDataMap = new Map(previousData.map(row => [row.num_serie, row]));
            const finalData: CsvRow[] = [...previousData]; // Start with old data

            newData.forEach(newRow => {
                const existingRow = previousDataMap.get(newRow.num_serie);

                if (existingRow) {
                    // Update existing row
                    const gpvDiff = newRow.gpv_m0 - existingRow.gpv_m0;
                    if (gpvDiff < 0) {
                        newRow['gpv_m0_diff'] = 'decreased';
                        processingStats.alerts++;
                    } else if (gpvDiff > 0) {
                         newRow['gpv_m0_diff'] = 'increased';
                    } else {
                         newRow['gpv_m0_diff'] = 'same';
                    }
                    
                    const index = finalData.findIndex(r => r.num_serie === newRow.num_serie);
                    finalData[index] = newRow;
                    processingStats.updated++;

                } else {
                    // Add new row
                    finalData.push(newRow);
                    processingStats.added++;
                }
            });
            
            setHeaders(newHeaders);
            setMergedData(finalData);
            setPreviousData(finalData); // Set current data as previous for next upload
            setStats(processingStats);
            setIsLoading(false);

            toast({
                title: '¡Reporte procesado!',
                description: `${processingStats.added} registros nuevos, ${processingStats.updated} actualizados y ${processingStats.alerts} alertas encontradas.`
            });
        },
        error: (error: any) => {
            console.error("PapaParse error:", error);
            toast({
                variant: 'destructive',
                title: 'Error al leer el archivo',
                description: 'No se pudo leer el archivo seleccionado.'
            });
            setIsLoading(false);
        }
    });
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  const allDisplayHeaders = headers.filter(h => h !== 'gpv_m0_diff');

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Importar y Validar Reporte" />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Subir Reporte de Culqi</CardTitle>
            <CardDescription>
              Selecciona el reporte CSV diario. El sistema actualizará los datos existentes, añadirá los nuevos y te alertará si el GPV de algún POS ha disminuido.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="mx-auto max-w-lg">
                <Input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".csv"
                />
                <Button onClick={handleUploadClick} variant="outline" className="w-full" disabled={isLoading}>
                    <UploadCloud className="mr-2 h-4 w-4" />
                    {isLoading ? 'Procesando archivo...' : (fileName || 'Seleccionar archivo CSV...')}
                </Button>
                 {isLoading && <Loader2 className="animate-spin mx-auto mt-4" />}
            </div>

            {stats && (
                 <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Resumen de la Importación</AlertTitle>
                    <AlertDescription>
                        <div className="flex flex-wrap gap-x-6 gap-y-2">
                             <span className="flex items-center gap-1"><Plus /> {stats.added} registros añadidos</span>
                             <span className="flex items-center gap-1"><ArrowUp /> {stats.updated} registros actualizados</span>
                             <span className={`flex items-center gap-1 font-bold ${stats.alerts > 0 ? 'text-destructive' : 'text-green-600'}`}>
                                <AlertTriangle /> {stats.alerts} alertas de GPV disminuido
                             </span>
                        </div>
                    </AlertDescription>
                </Alert>
            )}

            {mergedData.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><FileText />Vista de Datos Consolidados</CardTitle>
                        <CardDescription>Mostrando los primeros 50 registros. Las filas resaltadas en rojo indican una posible inconsistencia en el GPV.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="max-h-[60vh] overflow-auto">
                        <Table>
                            <TableHeader className="sticky top-0 bg-card/95 backdrop-blur-sm">
                                <TableRow>
                                    {allDisplayHeaders.map((header) => (
                                        <TableHead key={header}>{header.replace(/_/g, ' ')}</TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {mergedData.slice(0, 50).map((row, rowIndex) => {
                                    const isAlertRow = row.gpv_m0_diff === 'decreased';
                                    return (
                                        <TableRow key={rowIndex} className={isAlertRow ? 'bg-destructive/10' : ''}>
                                            {allDisplayHeaders.map((header) => (
                                                <TableCell key={`${rowIndex}-${header}`} className={`whitespace-nowrap text-xs ${isAlertRow && header === 'gpv_m0' ? 'font-bold text-destructive' : ''}`}>
                                                    {isAlertRow && header === 'num_serie' && <AlertTriangle className="inline h-4 w-4 mr-2 text-destructive" />}
                                                    {String(row[header])}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                        </div>
                    </CardContent>
                </Card>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
