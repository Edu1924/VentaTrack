'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Gift, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface MotivationalPopupProps {
    phrase: string;
    inactivePosAlert?: string;
}

const POPUP_STORAGE_KEY = 'motivationalPopupLastShown';

export function MotivationalPopup({ phrase, inactivePosAlert }: MotivationalPopupProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const lastShown = localStorage.getItem(POPUP_STORAGE_KEY);
    const today = new Date().toDateString();

    if (lastShown !== today) {
        setIsOpen(true);
        localStorage.setItem(POPUP_STORAGE_KEY, today);
    }
  }, []);

  if (!isOpen) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-center gap-2 font-headline text-center">
            <Sparkles className="text-primary" />
            ¡A empezar el día con todo!
          </DialogTitle>
          <DialogDescription className="pt-4 text-center text-lg !text-foreground">
            "{phrase}"
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
            {inactivePosAlert && (
                <Card className="border-destructive bg-destructive/10">
                    <CardHeader className="p-4">
                        <h3 className="flex items-center gap-2 font-semibold text-destructive">
                            <AlertTriangle className="h-5 w-5" />
                            ¡Atención!
                        </h3>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <p className="text-sm text-destructive-foreground">{inactivePosAlert}</p>
                    </CardContent>
                </Card>
            )}
            
            <Card className="border-accent">
                <CardHeader className="p-4">
                    <h3 className="flex items-center gap-2 font-semibold text-accent">
                        <Gift className="h-5 w-5" />
                        ¡Incentivos de Setiembre!
                    </h3>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                    <p className="text-sm text-muted-foreground mb-3">¡No te pierdas la oportunidad de ganar un Smart TV, un celular y más! Supera tus metas y sé uno de los ganadores.</p>
                    <Button asChild variant="outline" size="sm" className="w-full">
                        <Link href="/incentives">Ver detalles de la campaña</Link>
                    </Button>
                </CardContent>
            </Card>
        </div>

        <Button onClick={() => setIsOpen(false)} className="w-full">¡Vamos!</Button>
      </DialogContent>
    </Dialog>
  );
}
