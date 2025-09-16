'use client';

import * as React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Send, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { Stepper } from './components/stepper';
import { ClientInfoStep } from './components/client-info-step';
import { BusinessInfoStep } from './components/business-info-step';
import { BankingInfoStep } from './components/banking-info-step';
import { SaleDetailsStep } from './components/sale-details-step';

const fileSchema = z.instanceof(File).optional().nullable();

const saleSchema = z.object({
    // Step 1: Client Info
    repLegalName: z.string().min(3, "El nombre debe tener al menos 3 caracteres."),
    email: z.string().email("Email inválido."),
    dni: z.string().length(8, "El DNI debe tener 8 dígitos."),
    phone: z.string().min(9, "El número de celular es obligatorio."),

    // Step 2: Business Info
    ruc: z.string().length(11, "El RUC debe tener 11 dígitos."),
    razonSocial: z.string().min(1, "La razón social es obligatoria."),
    nombreComercial: z.string().min(1, "El nombre comercial es obligatorio."),
    address: z.string().min(1, "La dirección es obligatoria."),
    reference: z.string().optional(),
    department: z.string().min(1, "El departamento es obligatorio."),
    province: z.string().min(1, "La provincia es obligatoria."),
    district: z.string().min(1, "El distrito es obligatorio."),
    rubro: z.string().min(1, "El rubro es obligatorio."),

    // Step 3: Banking Info
    bank: z.string().min(1, "El banco es obligatorio."),
    accountType: z.enum(['ahorro', 'corriente']),
    accountNumber: z.string().min(1, "El número de cuenta es obligatorio."),
    cci: z.string().optional(),

    // Step 4: Sale Details
    equipment: z.enum(['culqi-full', 'culqi-mini']),
    equipmentCount: z.coerce.number().int().min(1, "Debe haber al menos 1 equipo."),
    offeredRate: z.coerce.number().min(0, "La tasa no puede ser negativa."),
    price: z.coerce.number().min(0, "El precio no puede ser negativo."),
    paymentType: z.enum(['yape', 'plin', 'transferencia', 'efectivo']),
    depositSchedule: z.enum(['regular', 'fines-de-semana']),
    posSerial: z.string().min(1, "La serie del POS es obligatoria."),
    additionalComments: z.string().optional(),
    photoNegocioUrl: z.any().refine(files => files?.length > 0, 'La foto del negocio es requerida.'),
    photoPosUrl: z.any().refine(files => files?.length > 0, 'La foto del POS es requerida.'),
    adendaTasaUrl: z.any().optional(),
    adendaCostoCeroUrl: z.any().optional(),
});

const steps = [
    { id: 'Cliente', name: 'Datos del Cliente', fields: ['repLegalName', 'email', 'dni', 'phone'] },
    { id: 'Negocio', name: 'Datos del Negocio', fields: ['ruc', 'razonSocial', 'nombreComercial', 'address', 'department', 'province', 'district', 'rubro'] },
    { id: 'Bancaria', name: 'Info. Bancaria', fields: ['bank', 'accountType', 'accountNumber'] },
    { id: 'Venta', name: 'Detalles de Venta', fields: ['equipment', 'equipmentCount', 'offeredRate', 'price', 'paymentType', 'depositSchedule', 'posSerial', 'photoNegocioUrl', 'photoPosUrl'] },
]

// Mock RUC lookup for static export
async function mockLookupRuc(ruc: string) {
  return new Promise<{razonSocial: string; nombreComercial: string; address: string}>((resolve, reject) => {
    setTimeout(() => {
      const mockDatabase: { [key: string]: { razonSocial: string; nombreComercial: string; address: string } } = {
        '20602636376': { razonSocial: 'CULQI S.A.C.', nombreComercial: 'Culqi', address: 'AV. JAVIER PRADO ESTE NRO. 460 INT. 2101 LIMA - LIMA - SAN ISIDRO' },
        '20100047218': { razonSocial: 'BANCO DE CREDITO DEL PERU', nombreComercial: 'BCP', address: 'CAL. LAS CAMELIAS NRO. 750 INT. PISO 9 LIMA - LIMA - SAN ISIDRO' },
      };
      if (mockDatabase[ruc]) {
        resolve(mockDatabase[ruc]);
      } else {
        reject(new Error('RUC no encontrado'));
      }
    }, 1000);
  });
}


export default function NewSalePage() {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = React.useState(0);
  const [isRucLoading, setIsRucLoading] = React.useState(false);

  const form = useForm<z.infer<typeof saleSchema>>({
    resolver: zodResolver(saleSchema),
    mode: 'onChange',
    defaultValues: {
      repLegalName: '', email: '', dni: '', phone: '',
      ruc: '', razonSocial: '', nombreComercial: '', address: '', reference: '', department: 'Lima', province: 'Lima', district: '', rubro: '',
      bank: '', accountType: 'ahorro', accountNumber: '', cci: '',
      equipment: 'culqi-full', equipmentCount: 1, offeredRate: 3.99, price: 0, paymentType: 'yape', depositSchedule: 'regular', posSerial: '', additionalComments: '',
      photoNegocioUrl: null,
      photoPosUrl: null,
      adendaTasaUrl: null,
      adendaCostoCeroUrl: null,
    },
  });

  type FieldName = keyof z.infer<typeof saleSchema>;

  const handleNext = async () => {
    const fields = steps[currentStep].fields as FieldName[];
    const output = await form.trigger(fields, { shouldFocus: true });

    if (!output) return;

    if (currentStep < steps.length - 1) {
        setCurrentStep(step => step + 1);
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
        setCurrentStep(step => step + 1);
    }
  }
  
  const handleRucLookup = async () => {
    const ruc = form.getValues('ruc');
    if (ruc.length !== 11) {
        form.setError('ruc', { type: 'manual', message: 'El RUC debe tener 11 dígitos.' });
        return;
    }
    setIsRucLoading(true);
    try {
        const result = await mockLookupRuc(ruc);
        form.setValue('razonSocial', result.razonSocial, { shouldValidate: true });
        form.setValue('nombreComercial', result.nombreComercial || '', { shouldValidate: true });
        form.setValue('address', result.address, { shouldValidate: true });
        toast({ title: '¡Éxito!', description: 'Datos del negocio encontrados y autocompletados.' });
    } catch (error) {
        console.error(error);
        toast({ variant: 'destructive', title: 'Error en Búsqueda', description: 'No se pudieron obtener los datos para el RUC ingresado.' });
    } finally {
        setIsRucLoading(false);
    }
  }

  async function onSubmit(values: z.infer<typeof saleSchema>) {
    console.log(values);
    // Simulate server submission
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({
        title: "Venta Registrada Exitosamente",
        description: `La venta para ${values.nombreComercial} ha sido enviada.`,
    });
    form.reset();
    setCurrentStep(0);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Registrar Nueva Venta" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Card className="mx-auto max-w-4xl">
            <CardHeader>
              <CardTitle className="font-headline">Formulario de Venta</CardTitle>
              <CardDescription>Completa todos los campos para registrar una nueva venta.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <Stepper steps={steps} currentStep={currentStep} />
              
              {currentStep === 0 && <ClientInfoStep />}
              {currentStep === 1 && <BusinessInfoStep onRucLookup={handleRucLookup} isRucLoading={isRucLoading}/>}
              {currentStep === 2 && <BankingInfoStep />}
              {currentStep === 3 && <SaleDetailsStep />}

              <div className="flex justify-between pt-4">
                <Button type="button" variant="outline" onClick={handlePrev} disabled={currentStep === 0}>
                    <ArrowLeft />
                    Anterior
                </Button>
                {currentStep < steps.length - 1 ? (
                    <Button type="button" onClick={handleNext}>
                        Siguiente
                        <ArrowRight />
                    </Button>
                ) : (
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting ? (
                            <>
                                <Loader2 className="animate-spin" />
                                Enviando...
                            </>
                        ) : (
                            <>
                                Registrar Venta
                                <Send />
                            </>
                        )}
                    </Button>
                )}
              </div>

            </CardContent>
          </Card>
          </form>
          </FormProvider>
      </main>
    </div>
  );
}
