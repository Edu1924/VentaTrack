
'use client';

import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Rocket, Link as LinkIcon, GitBranch, CheckCircle } from 'lucide-react';

export default function DeploymentGuidePage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Guía de Despliegue" />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <Card>
            <CardHeader>
                <div className="flex items-center gap-4">
                    <Rocket className="h-10 w-10 text-primary" />
                    <div>
                        <CardTitle className="font-headline text-3xl">¡Lanza tu Aplicación al Mundo!</CardTitle>
                        <CardDescription className="text-lg">Tu app está construida con Firebase App Hosting. Sigue estos pasos para conectarla a tu propio dominio.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-8">
                
                <div className="space-y-4 rounded-lg border bg-background/50 p-6">
                    <h3 className="font-headline text-xl flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">1</span>Conecta tu Repositorio de GitHub</h3>
                    <p className="text-muted-foreground">Firebase App Hosting se conecta directamente a tu repositorio de código. Si aún no lo has hecho, el primer paso es subir tu código a un repositorio en GitHub.</p>
                    <ul className="list-disc pl-8 space-y-2">
                        <li>Ve a la sección de <span className="font-semibold">App Hosting</span> en tu Consola de Firebase.</li>
                        <li>Sigue las instrucciones para conectar tu cuenta de GitHub y selecciona el repositorio de este proyecto.</li>
                        <li><span className='font-semibold'>Configura la Rama de Despliegue:</span> Se te pedirá que elijas qué "rama" de tu repositorio activará un despliegue. La elección estándar y recomendada es tu rama principal, que casi siempre se llama <code className="font-mono bg-muted px-1 py-0.5 rounded-sm">main</code> o <code className="font-mono bg-muted px-1 py-0.5 rounded-sm">master</code>.</li>
                    </ul>
                </div>

                <div className="space-y-4 rounded-lg border bg-background/50 p-6">
                     <h3 className="font-headline text-xl flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">2</span>Añade tu Dominio Personalizado</h3>
                    <p className="text-muted-foreground">Una vez conectado tu repositorio, puedes añadir tu dominio (ej. `www.mi-app.com`).</p>
                    <ul className="list-disc pl-8 space-y-2">
                        <li>En la misma sección de App Hosting, haz clic en <span className="font-semibold">"Añadir dominio personalizado"</span>.</li>
                        <li>Introduce el dominio que deseas conectar. Firebase te pedirá verificar que eres el propietario.</li>
                        <li>Firebase te proporcionará unos registros (generalmente de tipo `A` o `TXT`) que deberás añadir en la configuración DNS de tu proveedor de dominio (como GoDaddy, Namecheap, etc.).</li>
                    </ul>
                </div>

                <div className="space-y-4 rounded-lg border bg-background/50 p-6">
                    <h3 className="font-headline text-xl flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">3</span>Despliegue Automático y SSL</h3>
                    <p className="text-muted-foreground">¡La magia de la automatización!</p>
                     <ul className="list-disc pl-8 space-y-2">
                        <li className="flex items-start gap-2">
                            <GitBranch className="mt-1 h-4 w-4 text-accent-foreground" />
                            <span><span className="font-semibold">Despliegue continuo:</span> Cada vez que subas cambios a tu rama principal (`main` o `master`), Firebase App Hosting automáticamente construirá y desplegará la nueva versión por ti.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="mt-1 h-4 w-4 text-accent-foreground" />
                            <span><span className="font-semibold">Certificado SSL:</span> Firebase provisionará y renovará automáticamente un certificado SSL para tu dominio, asegurando que tu sitio se sirva de forma segura a través de `https`.</span>
                        </li>
                    </ul>
                </div>

                 <Card className="bg-primary/10 border-primary/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <LinkIcon />
                            Tu URL de Firebase por Defecto
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Mientras configuras tu dominio, puedes acceder a tu aplicación a través de la URL gratuita que Firebase te proporciona, con el formato: <br /> <code className="mt-2 block rounded-md bg-muted px-2 py-1 font-mono text-sm">tu-proyecto.web.app</code></p>
                    </CardContent>
                </Card>

            </CardContent>
        </Card>
      </div>
    </div>
  );
}
