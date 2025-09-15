'use client';
import { Header } from '@/components/layout/header';
import { posDevices, user } from '@/lib/data';
import { PosInventoryTable } from './components/pos-inventory-table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCheck } from 'lucide-react';
import { useMemo } from 'react';

export default function InventoryPage() {

  const canAssign = useMemo(() => ['Supervisor', 'Coordinator'].includes(user.role), []);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Inventario de POS" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        {canAssign && (
            <div className='flex justify-end'>
                <Button asChild>
                    <Link href="/inventory/assign">
                        <CheckCheck />
                        Asignar Dispositivo
                    </Link>
                </Button>
            </div>
        )}
        <PosInventoryTable devices={posDevices} />
      </main>
    </div>
  );
}
