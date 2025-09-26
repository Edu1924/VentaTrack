
'use client';

import * as React from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, FileText, Rocket } from 'lucide-react';
import { generateReportAction } from '@/app/actions/dashboard-actions';

const initialState = {
  summary: '',
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="animate-spin" /> : <Rocket/>}
      Generar Reporte
    </Button>
  );
}

export function SalesReport() {
  const [state, setState] = React.useState(initialState);
  const [isPending, startTransition] = React.useTransition();

  const handleFormAction = (formData: FormData) => {
    startTransition(async () => {
        const result = await generateReportAction(state, formData);
        setState(result);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Reporte de Ventas con IA</CardTitle>
        <CardDescription>Genera un resumen de rendimiento con inteligencia artificial.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form action={handleFormAction}>
          <SubmitButton />
        </form>

        {(isPending || state.summary) && (
          <Alert>
            <FileText className="h-4 w-4" />
            <AlertTitle>Resumen de Ventas</AlertTitle>
            <AlertDescription className="whitespace-pre-wrap">
              {isPending ? 'Generando tu reporte...' : state.summary}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
