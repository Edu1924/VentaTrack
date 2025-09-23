
'use client';

import { useState, useRef } from 'react';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, FileText, Loader2 } from 'lucide-react';
import Papa from 'papaparse';

type CsvRow = { [key: string]: string };

export default function SalesReportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [data, setData] = useState<CsvRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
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
    setData([]);
    setHeaders([]);

    Papa.parse(fileToParse, {
        header: true,
        skipEmptyLines: true,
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
            setHeaders(results.meta.fields || []);
            setData(results.data as CsvRow[]);
            setIsLoading(false);
            toast({
                title: '¡Archivo procesado!',
                description: `Se han cargado ${results.data.length} filas del reporte de ventas.`
            })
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

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Importar Reporte de Ventas" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Subir Reporte de Culqi</CardTitle>
            <CardDescription>
              Selecciona el archivo CSV que te envía Culqi para cargarlo y visualizar el reporte de ventas.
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

            {data.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><FileText />Vista Previa del Reporte</CardTitle>
                        <CardDescription>Mostrando las primeras 50 filas de tu reporte.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="max-h-[60vh] overflow-auto">
                        <Table>
                            <TableHeader className="sticky top-0 bg-card/95 backdrop-blur-sm">
                                <TableRow>
                                    {headers.map((header) => (
                                        <TableHead key={header}>{header}</TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data.slice(0, 50).map((row, rowIndex) => (
                                    <TableRow key={rowIndex}>
                                        {headers.map((header) => (
                                            <TableCell key={`${rowIndex}-${header}`} className="whitespace-nowrap text-xs">
                                                {row[header]}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        </div>
                    </CardContent>
                </Card>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

