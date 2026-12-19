import { useState } from 'react';
import { Tag, X, ShieldCheck } from 'lucide-react';
import { useCart, useStore, useToast } from '@/hooks';
import { formatBdt, formatCny } from '@/utils/currency';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function CartSummary({ ctaLabel = 'Proceed to Checkout', onCtaClick, showCoupon = true }) {
  const { totals, applyCoupon, removeCoupon } = useCart();
  const { currency } = useStore();
  const { showToast } = useToast();
  const [couponInput, setCouponInput] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    if (res.valid) {
      showToast({
        title: `Coupon ${res.coupon.code} Applied`,
        description: `Saved ${formatBdt(res.discountBdt)} on your order.`,
        type: 'success',
      });
      setCouponInput('');
    } else {
      showToast({
        title: 'Coupon Not Applied',
        description: res.message,
        type: 'warning',
      });
    }
  };

  return (
    <div className="rounded-2xl border border-borderGray bg-ivory/70 p-5 sm:p-6 space-y-5 shadow-card">
      <div className="flex items-center justify-between border-b border-borderGray pb-3">
        <h3 className="text-lg font-bold text-forest">Order Summary</h3>
        <span className="text-xs font-semibold text-emeraldBrand tabular-nums">
          1 CNY = ৳{currency.cnyToBdtRate}
        </span>
      </div>

      <div className="space-y-2.5 text-sm tabular-nums">
        <div className="flex justify-between text-charcoal/75">
          <span>China Item Value ({formatCny(totals.totalChinaCny)})</span>
          <span className="font-semibold text-charcoal">{formatBdt(totals.convertedSubtotalBdt)}</span>
        </div>
        <div className="flex justify-between text-charcoal/75">
          <span>China → BD Cargo Shipping</span>
          <span className="font-semibold text-charcoal">{formatBdt(totals.shippingTotalBdt)}</span>
        </div>
        <div className="flex justify-between text-charcoal/75">
          <span>QC Inspection & Service Charge</span>
          <span className="font-semibold text-charcoal">{formatBdt(totals.serviceTotalBdt)}</span>
        </div>
        {totals.discountBdt > 0 && (
          <div className="flex justify-between text-emeraldBrand font-semibold">
            <span className="inline-flex items-center gap-1">
              Discount ({totals.activeCoupon?.code})
              <button
                type="button"
                onClick={removeCoupon}
                aria-label="Remove coupon"
                className="rounded-full p-0.5 hover:bg-emeraldBrand/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
            <span>-{formatBdt(totals.discountBdt)}</span>
          </div>
        )}
      </div>

      {showCoupon && (
        <form onSubmit={handleApplyCoupon} className="space-y-1.5 border-t border-borderGray pt-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/45" />
              <Input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Promo code (e.g. LUXE10)"
                className="h-10 pl-9 text-xs uppercase bg-white"
              />
            </div>
            <Button type="submit" variant="outline" size="sm" className="h-10 bg-white">
              Apply
            </Button>
          </div>
          <p className="text-[11px] text-charcoal/55">Try demo codes: LUXE10 or DHAKA200</p>
        </form>
      )}

      <div className="border-t border-borderGray pt-4 flex items-baseline justify-between">
        <span className="text-base font-bold text-forest">Total Payable</span>
        <span className="text-2xl font-bold text-emeraldBrand tabular-nums">
          {formatBdt(totals.grandTotalBdt)}
        </span>
      </div>

      {onCtaClick && (
        <Button type="button" size="lg" onClick={onCtaClick} className="w-full">
          {ctaLabel}
        </Button>
      )}

      <div className="flex items-center gap-2 text-xs text-charcoal/65 pt-1">
        <ShieldCheck className="h-4 w-4 text-emeraldBrand shrink-0" />
        <span>Includes Guangzhou QC check & Bangladesh customs handling.</span>
      </div>
    </div>
  );
}
