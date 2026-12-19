import { Link } from 'react-router-dom';
import { Bell, Heart, Package, Truck } from 'lucide-react';
import { useAuth, useStore, useWishlist } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { StatCard } from '@/components/common/StatCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function AccountOverviewPage() {
  const { user } = useAuth();
  const { orders, notifications } = useStore();
  const { wishlistIds } = useWishlist();

  const myOrders = orders.slice(0, 3);
  const activeShipments = orders.filter((o) => o.currentStage < 10).length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-borderGray bg-forest p-6 text-white shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-tangerine">
            {user?.tier || 'Member'} Dashboard
          </span>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-bold">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-white/75">
            Track your active China-to-Bangladesh parcels and manage delivery preferences.
          </p>
        </div>
        <Button asChild variant="tangerine" className="shrink-0">
          <Link to="/request-product">New Product Request</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Orders" value={orders.length} icon={Package} tone="emerald" />
        <StatCard title="In Transit" value={activeShipments} icon={Truck} tone="tangerine" />
        <StatCard title="Wishlist" value={wishlistIds.length} icon={Heart} tone="forest" />
        <StatCard title="Unread Alerts" value={unreadNotifs} icon={Bell} tone="ivory" />
      </div>

      <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-forest">Recent Orders & Shipments</h2>
          <Link to="/account/orders" className="text-xs font-semibold text-emeraldBrand hover:underline">
            View All →
          </Link>
        </div>

        <div className="divide-y divide-borderGray">
          {myOrders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
            >
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-sm font-bold text-forest">{order.id}</span>
                  <Badge variant={order.currentStage === 10 ? 'success' : 'tangerineSoft'}>
                    Stage {order.currentStage}/10 · {order.shipmentStatus}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-charcoal/60">
                  {order.date} · {order.items.length} item(s) · Tracking {order.trackingId}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-forest tabular-nums">
                  {formatBdt(order.totalBdt)}
                </span>
                <Button asChild size="sm" variant="outline">
                  <Link to={`/track/${order.trackingId}`}>Track</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
