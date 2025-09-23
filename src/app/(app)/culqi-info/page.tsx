
'use client';

import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Smartphone, CreditCard, Globe, Link as LinkIcon, Shield, Zap, HelpCircle } from 'lucide-react';
import Image from 'next/image';

export default function CulqiInfoPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Información sobre Culqi" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Soluciones de Pago Culqi</CardTitle>
                <CardDescription>Acepta pagos de forma rápida, fácil y segura. Potencia tu negocio con nuestras herramientas de pago presencial y online.</CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="multiple" defaultValue={['culqi-pos']} className="w-full space-y-4">
                    <AccordionItem value="culqi-pos" className="border-b-0">
                        <Card>
                            <AccordionTrigger className="p-6 font-headline text-lg hover:no-underline">
                                <div className="flex items-center gap-3">
                                    <Smartphone className="h-6 w-6 text-primary" />
                                    Culqi POS
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="grid gap-6 px-6 pb-6 md:grid-cols-2">
                                    <div className="space-y-4">
                                        <h3 className="font-semibold text-xl">Vende desde donde estés</h3>
                                        <p className="text-muted-foreground">
                                            Con nuestros POS móviles, puedes aceptar pagos con tarjeta en tu tienda, en eventos, o donde sea que te lleve tu negocio. Son dispositivos fáciles de usar, seguros y que se adaptan a tus necesidades.
                                        </p>
                                        <ul className="space-y-3 text-sm">
                                            <li className="flex items-start gap-2">
                                                <CreditCard className="h-4 w-4 mt-1 flex-shrink-0 text-accent-foreground" />
                                                <span><span className="font-semibold">Acepta todas las tarjetas:</span> Visa, Mastercard, Amex, Diners Club y más. Débito y crédito, con y sin contacto.</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Zap className="h-4 w-4 mt-1 flex-shrink-0 text-accent-foreground" />
                                                <span><span className="font-semibold">Rápido y eficiente:</span> Procesamiento de pagos al instante para no hacer esperar a tus clientes.</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Shield className="h-4 w-4 mt-1 flex-shrink-0 text-accent-foreground" />
                                                <span><span className="font-semibold">Máxima seguridad:</span> Cumplimos con los más altos estándares de seguridad para proteger cada transacción.</span>
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="relative aspect-square w-full max-w-sm mx-auto overflow-hidden rounded-lg">
                                        <Image src="https://picsum.photos/seed/culqipos/600/600" alt="Culqi POS" width={600} height={600} objectFit="cover" data-ai-hint="payment terminal" />
                                    </div>
                                </div>
                            </AccordionContent>
                        </Card>
                    </AccordionItem>
                    <AccordionItem value="culqi-online" className="border-b-0">
                         <Card>
                            <AccordionTrigger className="p-6 font-headline text-lg hover:no-underline">
                                <div className="flex items-center gap-3">
                                    <Globe className="h-6 w-6 text-primary" />
                                    Culqi Online
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="grid gap-6 px-6 pb-6 md:grid-cols-2">
                                     <div className="space-y-4">
                                        <h3 className="font-semibold text-xl">Expande tu negocio al mundo digital</h3>
                                        <p className="text-muted-foreground">
                                            Integra Culqi en tu sitio web, app móvil o vende a través de redes sociales con nuestros links de pago. La solución perfecta para e-commerce y negocios que quieren digitalizar sus ventas.
                                        </p>
                                        <ul className="space-y-3 text-sm">
                                            <li className="flex items-start gap-2">
                                                <LinkIcon className="h-4 w-4 mt-1 flex-shrink-0 text-accent-foreground" />
                                                <span><span className="font-semibold">Links de Pago:</span> Crea y comparte links de pago por WhatsApp, email o redes sociales. Sin necesidad de una página web.</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Zap className="h-4 w-4 mt-1 flex-shrink-0 text-accent-foreground" />
                                                <span><span className="font-semibold">Integración Simple:</span> Ofrecemos plugins para las plataformas de e-commerce más populares y APIs robustas para desarrollos a medida.</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Shield className="h-4 w-4 mt-1 flex-shrink-0 text-accent-foreground" />
                                                <span><span className="font-semibold">Seguridad de Nivel Mundial:</span> Con nuestro módulo antifraude, minimizamos los riesgos para que vendas con total tranquilidad.</span>
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="relative aspect-square w-full max-w-sm mx-auto overflow-hidden rounded-lg">
                                        <Image src="https://picsum.photos/seed/culqionline/600/600" alt="Culqi Online" width={600} height={600} objectFit="cover" data-ai-hint="online shopping" />
                                    </div>
                                </div>
                            </AccordionContent>
                        </Card>
                    </AccordionItem>
                    <AccordionItem value="faq" className="border-b-0">
                        <Card>
                            <AccordionTrigger className="p-6 font-headline text-lg hover:no-underline">
                                <div className="flex items-center gap-3">
                                    <HelpCircle className="h-6 w-6 text-primary" />
                                    Preguntas Frecuentes
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="px-6 pb-6">
                                    <Accordion type="single" collapsible className="w-full space-y-2">
                                        <AccordionItem value="faq-1">
                                            <AccordionTrigger className="text-left text-base font-semibold">¿Qué es Culqi y cómo funciona?</AccordionTrigger>
                                            <AccordionContent className="pt-2 text-muted-foreground">
                                            Culqi es una plataforma de pagos que te permite aceptar tarjetas de crédito y débito en tu negocio, ya sea de forma presencial con nuestros POS o de forma online a través de tu web, app o links de pago. Funcionamos como un intermediario que procesa el pago de tu cliente de manera segura y luego deposita el dinero en tu cuenta bancaria.
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="faq-2">
                                            <AccordionTrigger className="text-left text-base font-semibold">¿Qué tarjetas acepta Culqi?</AccordionTrigger>
                                            <AccordionContent className="pt-2 text-muted-foreground">
                                            Aceptamos las principales tarjetas de débito y crédito, tanto nacionales como internacionales: Visa, Mastercard, American Express, Diners Club, entre otras.
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="faq-3">
                                            <AccordionTrigger className="text-left text-base font-semibold">¿En cuánto tiempo recibiré el dinero de mis ventas?</AccordionTrigger>
                                            <AccordionContent className="pt-2 text-muted-foreground">
                                            Recibirás el dinero de tus ventas todos los días hábiles con cualquier banco conocido. Si tienes una cuenta BCP, puedes solicitar recibir tus pagos también los sábados, domingos y feriados por un costo adicional de S/ 4 por abono, o 0.08% si el monto supera los S/ 5,000.
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="faq-4">
                                            <AccordionTrigger className="text-left text-base font-semibold">¿Culqi es seguro?</AccordionTrigger>
                                            <AccordionContent className="pt-2 text-muted-foreground">
                                            Sí. La seguridad es nuestra máxima prioridad. Contamos con certificación PCI-DSS, el estándar más alto de seguridad de datos en la industria de pagos. Además, nuestras soluciones online cuentan con un potente motor antifraude para minimizar los riesgos de transacciones fraudulentas.
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="faq-5">
                                            <AccordionTrigger className="text-left text-base font-semibold">¿Necesito un RUC para usar Culqi?</AccordionTrigger>
                                            <AccordionContent className="pt-2 text-muted-foreground">
                                            Sí, para afiliarte a Culqi y empezar a vender necesitas contar con un RUC activo, ya sea como Persona Natural con Negocio (RUC 10) o como Persona Jurídica (RUC 20).
                                            </AccordionContent>
                                        </AccordionItem>
                                    </Accordion>
                                </div>
                            </AccordionContent>
                        </Card>
                    </AccordionItem>
                </Accordion>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
