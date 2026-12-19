import { useState } from 'react';
import { Eye } from 'lucide-react';
import { SHIPMENT_STAGES } from '@/constants/trackingSteps';
import { useStore, useToast } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Modal } from '@/components/common/Modal';
import { OrderTimeline } from '@/components/common/OrderTimeline';

export function AdminOrdersPage() {
  const { orders, updateOrderStage, updateOrderPaymentStatus } = useStore();
  const { showToast } = useToast();
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const activeOrder = orders.find((o) => o.id === selectedOrderId) || null;

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Fulfillment Desk
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Order Management ({orders.length})
        </h1>
      </div>

      <div className="overflow-hidden rounded-2xl border border-borderGray bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="border-b border-borderGray bg-ivory/80 text-xs uppercase text-forest/80">
              <tr>
                <th className="px-4 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Payment Status</th>
                <th className="px-4 py-3.5">Shipment Status</th>
                <th className="px-4 py-3.5 text-right">View Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderGray/70">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-ivory/40">
                  <td className="px-4 py-3.5 font-mono font-bold text-forest whitespace-nowrap">
                    {order.id}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="font-semibold text-charcoal">{order.customerName}</p>
                    <p className="text-xs text-charcoal/55">{order.district}</p>
                  </td>
                  <td className="px-4 py-3.5 max-w-[200px]">
                    <p className="truncate font-medium text-charcoal">
                      {order.items[0]?.name}
                    </p>
                    {order.items.length > 1 && (
                      <p className="text-xs text-charcoal/55">+{order.items.length - 1} more</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs text-charcoal/70">
                    {order.date}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap font-bold text-forest tabular-nums">
                    {formatBdt(order.totalBdt)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <Badge variant={order.paymentStatus === 'Paid' ? 'success' : 'warning'}>
                      {order.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <Badge variant={order.currentStage === 10 ? 'success' : 'tangerineSoft'}>
                      {order.currentStage}/10 · {order.shipmentStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(activeOrder)}
        onOpenChange={(o) => !o && setSelectedOrderId(null)}
        title={activeOrder ? `Order ${activeOrder.id}` : ''}
        description={activeOrder ? `Tracking: ${activeOrder.trackingId}` : ''}
        className="max-w-2xl"
      >
        {activeOrder && (
          <div className="space-y-5 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-ivory p-4 text-xs">
              <div>
                <p className="font-bold text-forest">Recipient</p>
                <p>{activeOrder.customerName}</p>
                <p>{activeOrder.address}</p>
                <p>{activeOrder.customerPhone}</p>
              </div>
              <div className="space-y-2">
                <div>
                  <label className="font-bold text-forest block mb-1">Update Payment Status</label>
                  <Select
                    value={activeOrder.paymentStatus}
                    onChange={(e) => {
                      updateOrderPaymentStatus(activeOrder.id, e.target.value);
                      showToast({ title: 'Payment Status Updated', type: 'success' });
                    }}
                    className="h-9 text-xs"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending Verification">Pending Verification</option>
                    <option value="COD Pending">COD Pending</option>
                    <option value="Refunded">Refunded</option>
                  </Select>
                </div>
                <div>
                  <label className="font-bold text-forest block mb-1">Advance 10-Stage Status</label>
                  <Select
                    value={activeOrder.currentStage}
                    onChange={(e) => {
                      updateOrderStage(activeOrder.id, Number(e.target.value));
                      showToast({ title: 'Shipment Stage Updated', type: 'success' });
                    }}
                    className="h-9 text-xs"
                  >
                    {SHIPMENT_STAGES.map((st) => (
                      <option key={st.step} value={st.step}>
                        {st.step}. {st.title}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto pr-1">
              <OrderTimeline
                currentStage={activeOrder.currentStage}
                timelineOverrides={activeOrder.timelineOverrides}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
