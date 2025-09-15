import { Header } from '@/components/layout/header';
import { posDevices } from '@/lib/data';
import { PosInventoryTable } from './components/pos-inventory-table';

export default function InventoryPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Inventario de POS" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <PosInventoryTable devices={posDevices} />
      </main>
    </div>
  );
}
