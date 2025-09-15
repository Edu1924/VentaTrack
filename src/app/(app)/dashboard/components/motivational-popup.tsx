'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

interface MotivationalPopupProps {
    phrase: string;
}

const POPUP_STORAGE_KEY = 'motivationalPopupLastShown';

export function MotivationalPopup({ phrase }: MotivationalPopupProps) {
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
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline text-center">
            <Sparkles className="text-primary" />
            ¡A empezar el día con todo!
          </DialogTitle>
          <DialogDescription className="pt-4 text-center text-lg !text-foreground">
            "{phrase}"
          </DialogDescription>
        </DialogHeader>
        <Button onClick={() => setIsOpen(false)} className="w-full">¡Vamos!</Button>
      </DialogContent>
    </Dialog>
  );
}
