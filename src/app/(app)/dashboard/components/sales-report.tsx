'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, FileText, Rocket } from 'lucide-react';
import { generateReportAction } from '../actions';

const initialState = {
  summary: '',
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="animate-spin" /> : <Rocket/>}
      Generate Report
    </Button>
  );
}

export function SalesReport() {
  const [state, formAction] = useActionState(generateReportAction, initialState);
  const [showReport, setShowReport] = useState(false);

  const handleFormAction = async (formData: FormData) => {
    await formAction(formData);
    setShowReport(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">AI Sales Report</CardTitle>
        <CardDescription>Generate an AI-powered summary of your team's performance.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form action={handleFormAction}>
          <SubmitButton />
        </form>

        {showReport && (
          <Alert>
            <FileText className="h-4 w-4" />
            <AlertTitle>Sales Summary</AlertTitle>
            <AlertDescription className="whitespace-pre-wrap">
              {state.summary || "Generating your report..."}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
