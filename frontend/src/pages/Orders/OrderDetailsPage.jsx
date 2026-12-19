import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, CreditCard, Truck } from 'lucide-react';
import { useStore } from '@/hooks';
import { formatBdt, formatCny } from '@/utils/currency';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { OrderTimeline } from '@/components/common/OrderTimeline';

export function OrderDetailsPage() {
  const { orderId } = useParams();
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="rounded-2xl border border-borderGray bg-white p-8 text-center space-y-3">
        <h1 className="font-serif text-2xl font-bold text-forest">Order Not Found</h1>
        <Button asChild>
          <Link to="/account/orders">Back to My Orders</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/account/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emeraldBrand hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Orders</span>
        </Link>
        <Button asChild size="sm" variant="tangerine">
          <Link to={`/track/${order.trackingId}`}>
            <Truck className="h-4 w-4" />
            <span>Full Tracking View</span>
          </Link>
        </Button>
      </div>

      <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-borderGray pb-4">
          <div>
            <p className="font-mono text-xs text-charcoal/55">Tracking: {order.trackingId}</p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
              Order {order.id}
            </h1>
            <p className="text-xs text-charcoal/60 mt-0.5">
              Placed on {order.date} · Est. Arrival {order.estimatedArrival}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={order.paymentStatus === 'Paid' ? 'success' : 'warning'}>
              {order.paymentStatus}
            </Badge>
            <Badge variant="tangerineSoft">{order.shipmentStatus}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-xl bg-ivory/70 p-4 space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-emeraldBrand">
              <MapPin className="h-3.5 w-3.5" />
              Delivery Address
            </p>
            <p className="font-bold text-forest">{order.customerName}</p>
            <p className="text-charcoal/75">{order.address}</p>
            <p className="text-charcoal/65">
              {order.city}, {order.district} · {order.customerPhone}
            </p>
          </div>

          <div className="rounded-xl bg-ivory/70 p-4 space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-emeraldBrand">
              <CreditCard className="h-3.5 w-3.5" />
              Payment & Freight
            </p>
            <p className="font-bold text-forest">{order.paymentMethod}</p>
            <p className="text-charcoal/75">Method: {order.shippingMethod}</p>
            <p className="text-lg font-bold text-emeraldBrand pt-1 tabular-nums">
              Total: {formatBdt(order.totalBdt)}
            </p>
          </div>
        </div>

        <div className="divide-y divide-borderGray border-t border-borderGray pt-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-14 w-14 rounded-xl object-cover border border-borderGray"
                />
                <div>
                  <p className="text-sm font-bold text-forest">{item.name}</p>
                  <p className="text-xs text-charcoal/60">
                    {item.variant} · Qty {item.quantity} · {formatCny(item.chinaPriceCny)}
                  </p>
                </div>
              </div>
              <span className="text-sm font-bold text-forest tabular-nums">
                {formatBdt(item.totalBdt)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card">
        <h2 className="text-lg font-bold text-forest mb-4">10-Stage Shipment Progress</h2>
        <OrderTimeline
          currentStage={order.currentStage}
          timelineOverrides={order.timelineOverrides}
        />
      </div>
    </div>
  );
}
