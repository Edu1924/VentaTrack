'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, FileText, Rocket } from 'lucide-react';

const generateMockReport = async () => {
    // Simulating a delay and returning a static report
    await new Promise(resolve => setTimeout(resolve, 500));
    return { summary: 'Análisis de IA temporalmente no disponible. Por favor, revise los datos manualmente.\n\n- Volumen total: S/ 1,577.50\n- Dispositivos inactivos: 1' };
}

export function SalesReport() {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const handleGenerateReport = async () => {
    setIsLoading(true);
    setShowReport(true);
    setSummary("Generando tu reporte...");
    try {
        const result = await generateMockReport();
        setSummary(result.summary);
    } catch (error) {
        console.error(error);
        setSummary('No se pudo generar el reporte.');
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Reporte de Ventas con IA</CardTitle>
        <CardDescription>Genera un resumen de rendimiento con inteligencia artificial.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleGenerateReport} disabled={isLoading} className="w-full">
          {isLoading ? <Loader2 className="animate-spin" /> : <Rocket/>}
          Generar Reporte
        </Button>

        {showReport && (
          <Alert>
            <FileText className="h-4 w-4" />
            <AlertTitle>Resumen de Ventas</AlertTitle>
            <AlertDescription className="whitespace-pre-wrap">
              {summary}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
