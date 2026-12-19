import { CreditCard } from 'lucide-react';
import { useStore } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';

export function AdminPaymentsPage() {
  const { orders } = useStore();

  const columns = [
    {
      key: 'id',
      header: 'Transaction / Order',
      render: (o) => <span className="font-mono font-bold text-forest">{o.id}</span>,
    },
    { key: 'customerName', header: 'Customer' },
    { key: 'paymentMethod', header: 'Gateway / Wallet' },
    { key: 'date', header: 'Date' },
    {
      key: 'totalBdt',
      header: 'Amount (BDT)',
      render: (o) => <span className="font-bold text-forest tabular-nums">{formatBdt(o.totalBdt)}</span>,
    },
    {
      key: 'paymentStatus',
      header: 'Settlement',
      render: (o) => (
        <Badge variant={o.paymentStatus === 'Paid' ? 'success' : 'warning'}>
          {o.paymentStatus}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            bKash · Nagad · SSLCommerz
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
            Payments & Settlements
          </h1>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emeraldBrand/10 text-emeraldBrand">
          <CreditCard className="h-5 w-5" />
        </div>
      </div>

      <DataTable columns={columns} data={orders} />
    </div>
  );
}
