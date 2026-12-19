import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Search, Truck, MapPin, Calendar } from 'lucide-react';
import { useStore } from '@/hooks';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { OrderTimeline } from '@/components/common/OrderTimeline';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export function ShipmentTrackingPage({ embedded = false }) {
  const { trackingId: paramId } = useParams();
  const { orders } = useStore();
  const [query, setQuery] = useState(paramId || orders[0]?.trackingId || '');
  const [activeOrder, setActiveOrder] = useState(null);

  useEffect(() => {
    const target = paramId || query || orders[0]?.trackingId;
    if (target) {
      const found = orders.find(
        (o) =>
          o.trackingId.toLowerCase() === target.toLowerCase() ||
          o.id.toLowerCase() === target.toLowerCase()
      );
      setActiveOrder(found || orders[0] || null);
      if (paramId) setQuery(paramId);
    }
  }, [paramId, orders]);

  const handleSearch = (e) => {
    e.preventDefault();
    const clean = query.trim().toLowerCase();
    const found = orders.find(
      (o) => o.trackingId.toLowerCase() === clean || o.id.toLowerCase() === clean
    );
    setActiveOrder(found || null);
  };

  return (
    <div className={embedded ? 'space-y-6' : 'container py-6 sm:py-10 space-y-8'}>
      {!embedded && <Breadcrumb items={[{ label: 'Shipment Tracking' }]} />}

      <div className="rounded-3xl border border-borderGray bg-ivory/80 p-6 sm:p-8 space-y-5">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Live China → Bangladesh Corridor
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest">
            10-Stage Shipment Tracking
          </h1>
          <p className="text-sm text-charcoal/70">
            Enter your Order ID or Tracking Number to view live Guangzhou warehouse, flight, customs,
            and Dhaka delivery milestones.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/45" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Tracking ID (e.g. LL-TRK-8410BD) or Order ID"
              className="pl-10 bg-white"
            />
          </div>
          <Button type="submit">
            <Truck className="h-4 w-4" />
            <span>Track Parcel</span>
          </Button>
        </form>

        {/* Demo Quick Switchers */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-charcoal/60">Sample Shipments:</span>
          {orders.slice(0, 4).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                setQuery(o.trackingId);
                setActiveOrder(o);
              }}
              className="rounded-full border border-borderGray bg-white px-3 py-1 font-mono font-semibold text-forest hover:border-emeraldBrand hover:text-emeraldBrand transition-colors"
            >
              {o.trackingId} (Stage {o.currentStage}/10)
            </button>
          ))}
        </div>
      </div>

      {activeOrder ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-4 lg:sticky lg:top-28">
            <div className="flex items-center justify-between border-b border-borderGray pb-3">
              <div>
                <p className="text-xs text-charcoal/55">Tracking Number</p>
                <p className="font-mono text-base font-bold text-forest">{activeOrder.trackingId}</p>
              </div>
              <Badge variant={activeOrder.currentStage === 10 ? 'success' : 'tangerine'}>
                {activeOrder.currentStage}/10
              </Badge>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-charcoal/55">Current Milestone</p>
                <p className="font-bold text-emeraldBrand text-base">{activeOrder.shipmentStatus}</p>
              </div>

              <div className="flex items-start gap-2 text-xs text-charcoal/75">
                <MapPin className="h-4 w-4 text-tangerine shrink-0 mt-0.5" />
                <span>
                  Destination: {activeOrder.city}, {activeOrder.district}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-charcoal/75">
                <Calendar className="h-4 w-4 text-emeraldBrand shrink-0" />
                <span>Est. Delivery: {activeOrder.estimatedArrival}</span>
              </div>
            </div>

            <div className="border-t border-borderGray pt-3 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-charcoal/55">
                Manifest Items
              </p>
              {activeOrder.items.map((it, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs">
                  <img
                    src={it.image}
                    alt={it.name}
                    className="h-10 w-10 rounded-lg object-cover border border-borderGray"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-charcoal">{it.name}</p>
                    <p className="text-charcoal/55">Qty {it.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-borderGray bg-white p-5 sm:p-8 shadow-card">
            <h2 className="font-serif text-2xl font-bold text-forest mb-6">
              Detailed Logistics Timeline
            </h2>
            <OrderTimeline
              currentStage={activeOrder.currentStage}
              timelineOverrides={activeOrder.timelineOverrides}
            />
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-borderGray bg-ivory/60 p-10 text-center">
          <p className="text-base font-bold text-forest">No shipment matched &ldquo;{query}&rdquo;</p>
          <p className="text-sm text-charcoal/65 mt-1">
            Try clicking one of the sample tracking pills above (e.g. LL-TRK-8410BD).
          </p>
        </div>
      )}
    </div>
  );
}
