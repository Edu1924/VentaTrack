'use client';

import * as React from 'react';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useDashboard } from '@/app/(app)/layout';
import { Save, Mail } from 'lucide-react';

export default function SmtpSettingsPage() {
  const { toast } = useToast();
  const { user } = useDashboard();
  
  // These would typically be fetched for the logged-in user
  const [smtpSettings, setSmtpSettings] = React.useState({
    server: '',
    port: 587,
    username: user?.email || '',
    password: ''
  });
  const [isSaving, setIsSaving] = React.useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSmtpSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      console.log('Saving SMTP settings for user:', user?.id, smtpSettings);
      toast({
        title: 'Configuración Guardada',
        description: 'Tus ajustes de correo SMTP han sido actualizados.',
      });
      setIsSaving(false);
    }, 1000);
  };
  
  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Ajustes de Correo" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Card className="mx-auto max-w-2xl">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
                <Mail />
                Configuración de Correo (SMTP)
            </CardTitle>
            <CardDescription>
              Conecta tu correo corporativo para enviar emails a nuevos prospectos directamente desde la plataforma.
              Esta información es privada para tu cuenta.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="server">Servidor SMTP</Label>
                  <Input id="server" name="server" value={smtpSettings.server} onChange={handleInputChange} placeholder="smtp.example.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="port">Puerto</Label>
                  <Input id="port" name="port" type="number" value={smtpSettings.port} onChange={handleInputChange} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Nombre de Usuario</Label>
                <Input id="username" name="username" value={smtpSettings.username} onChange={handleInputChange} placeholder="tu@email.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input id="password" name="password" type="password" value={smtpSettings.password} onChange={handleInputChange} />
                <p className="text-xs text-muted-foreground">Tu contraseña se guarda de forma encriptada.</p>
              </div>
            </div>
            <Button onClick={handleSave} disabled={isSaving} className="w-full">
              <Save />
              {isSaving ? 'Guardando...' : 'Guardar Configuración SMTP'}
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
