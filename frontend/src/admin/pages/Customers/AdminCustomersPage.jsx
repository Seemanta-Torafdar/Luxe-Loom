import { Mail, Phone, Users } from 'lucide-react';
import { useStore } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';

export function AdminCustomersPage() {
  const { customers } = useStore();

  const columns = [
    {
      key: 'name',
      header: 'Customer',
      render: (c) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emeraldBrand/10 font-bold text-emeraldBrand">
            {c.name.charAt(0)}
          </div>
          <div>
            <p className="font-bold text-forest">{c.name}</p>
            <p className="text-xs text-charcoal/55">Joined {c.joinedDate}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (c) => (
        <div className="text-xs space-y-0.5">
          <p className="flex items-center gap-1">
            <Mail className="h-3 w-3 text-charcoal/45" />
            {c.email}
          </p>
          <p className="flex items-center gap-1 text-charcoal/65">
            <Phone className="h-3 w-3 text-charcoal/45" />
            {c.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (c) => `${c.city}, ${c.district}`,
    },
    {
      key: 'ordersCount',
      header: 'Orders',
      render: (c) => <span className="font-semibold tabular-nums">{c.ordersCount}</span>,
    },
    {
      key: 'totalSpentBdt',
      header: 'Lifetime Spend',
      render: (c) => (
        <span className="font-bold text-emeraldBrand tabular-nums">
          {formatBdt(c.totalSpentBdt)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Tier',
      render: (c) => (
        <Badge variant={c.status === 'VIP Member' ? 'tangerineSoft' : 'success'}>
          {c.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Buyer Directory
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
            Customers ({customers.length})
          </h1>
        </div>
        <div className="hidden sm:flex items-center gap-2 rounded-xl bg-white border border-borderGray px-4 py-2 text-xs font-semibold text-forest">
          <Users className="h-4 w-4 text-tangerine" />
          <span>Active Bangladesh Shoppers</span>
        </div>
      </div>

      <DataTable columns={columns} data={customers} />
    </div>
  );
}
