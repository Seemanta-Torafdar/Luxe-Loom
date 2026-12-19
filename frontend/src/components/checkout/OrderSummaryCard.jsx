import { useCart } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { CartSummary } from '@/components/cart/CartSummary';

export function OrderSummaryCard() {
  const { items } = useCart();

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-borderGray bg-white p-5 shadow-card">
        <h3 className="text-base font-bold text-forest mb-3">
          Items in Shipment ({items.reduce((s, i) => s + i.quantity, 0)})
        </h3>
        <div className="divide-y divide-borderGray/70 max-h-72 overflow-y-auto pr-1">
          {items.map((item) => (
            <div key={item.key} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <img
                src={item.image}
                alt={item.name}
                className="h-14 w-14 rounded-xl object-cover border border-borderGray shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-charcoal">{item.name}</p>
                <p className="text-xs text-charcoal/55">
                  {item.size} · {item.color} × {item.quantity}
                </p>
              </div>
              <span className="text-sm font-bold text-forest tabular-nums shrink-0">
                {formatBdt(item.lineTotalBdt)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <CartSummary showCoupon={true} />
    </div>
  );
}
