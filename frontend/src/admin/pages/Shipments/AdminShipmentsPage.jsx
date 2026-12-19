import { Truck } from 'lucide-react';
import { SHIPMENT_STAGES } from '@/constants/trackingSteps';
import { useStore, useToast } from '@/hooks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';

export function AdminShipmentsPage() {
  const { orders, updateOrderStage } = useStore();
  const { showToast } = useToast();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          China → Bangladesh Logistics
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          10-Stage Shipment Control
        </h1>
        <p className="text-sm text-charcoal/65 mt-0.5">
          Advance parcels across China purchase, Guangzhou QC, air freight, Dhaka customs, and
          doorstep courier delivery.
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl border border-borderGray bg-white p-5 shadow-card space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Truck className="h-4 w-4 text-emeraldBrand" />
                  <span className="font-mono font-bold text-forest">{order.trackingId}</span>
                  <span className="text-xs text-charcoal/55">({order.id})</span>
                  <Badge variant={order.currentStage === 10 ? 'success' : 'tangerineSoft'}>
                    Stage {order.currentStage}/10 · {order.shipmentStatus}
                  </Badge>
                </div>
                <p className="text-xs text-charcoal/65 mt-1">
                  {order.customerName} · {order.city}, {order.district} · {order.shippingMethod}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Select
                  value={order.currentStage}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    updateOrderStage(order.id, next);
                    showToast({
                      title: `${order.trackingId} Updated`,
                      description: `Moved to Stage ${next}: ${SHIPMENT_STAGES[next - 1].title}`,
                      type: 'success',
                    });
                  }}
                  className="h-9 text-xs w-52"
                >
                  {SHIPMENT_STAGES.map((st) => (
                    <option key={st.step} value={st.step}>
                      {st.step}. {st.title}
                    </option>
                  ))}
                </Select>

                {order.currentStage < 10 && (
                  <Button
                    size="sm"
                    onClick={() => {
                      const next = order.currentStage + 1;
                      updateOrderStage(order.id, next);
                      showToast({
                        title: `Advanced to Stage ${next}`,
                        description: SHIPMENT_STAGES[next - 1].title,
                        type: 'success',
                      });
                    }}
                  >
                    Next Stage →
                  </Button>
                )}
              </div>
            </div>

            {/* Compact 10-pip Progress Bar */}
            <div className="grid grid-cols-10 gap-1.5">
              {SHIPMENT_STAGES.map((st) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => updateOrderStage(order.id, st.step)}
                  title={`${st.step}. ${st.title}`}
                  className={`h-2.5 rounded-full transition-colors ${
                    st.step < order.currentStage
                      ? 'bg-emeraldBrand'
                      : st.step === order.currentStage
                      ? 'bg-tangerine'
                      : 'bg-borderGray'
                  }`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
