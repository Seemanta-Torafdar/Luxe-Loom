import { Link } from 'react-router-dom';
import { Eye, Package, Truck } from 'lucide-react';
import { useStore } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function MyOrdersPage() {
  const { orders } = useStore();

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-borderGray bg-white p-5 shadow-card">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">My Orders</h1>
        <p className="text-sm text-charcoal/65 mt-0.5">
          View itemized receipts and track China-to-Bangladesh progress.
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl border border-borderGray bg-white p-5 shadow-card space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderGray pb-3">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-forest">
                  <Package className="h-4 w-4 text-emeraldBrand" />
                  {order.id}
                </span>
                <span className="text-xs text-charcoal/55">{order.date}</span>
                <Badge variant={order.currentStage === 10 ? 'success' : 'tangerineSoft'}>
                  {order.shipmentStatus} ({order.currentStage}/10)
                </Badge>
              </div>
              <span className="text-base font-bold text-emeraldBrand tabular-nums">
                {formatBdt(order.totalBdt)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 overflow-x-auto">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-xl object-cover border border-borderGray"
                    />
                    <div className="max-w-[200px]">
                      <p className="truncate text-xs font-bold text-charcoal">{item.name}</p>
                      <p className="text-[11px] text-charcoal/55">Qty {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button asChild size="sm" variant="outline">
                  <Link to={`/account/orders/${order.id}`}>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Order Details</span>
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link to={`/track/${order.trackingId}`}>
                    <Truck className="h-3.5 w-3.5" />
                    <span>Track</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
