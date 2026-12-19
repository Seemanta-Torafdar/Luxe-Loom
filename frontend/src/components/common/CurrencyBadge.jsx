import { ArrowRightLeft } from 'lucide-react';
import { useStore } from '@/hooks';
import { cn } from '@/utils/cn';

export function CurrencyBadge({ className, compact = false }) {
  const { currency } = useStore();

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-ivory border border-borderGray px-2.5 py-1 text-xs font-semibold text-forest tabular-nums',
        className
      )}
      title={`Exchange rate updated: ${currency.lastUpdated}`}
    >
      <ArrowRightLeft className="h-3 w-3 text-tangerine shrink-0" />
      <span>
        {compact ? `¥1 = ৳${currency.cnyToBdtRate}` : `1 CNY = ৳${currency.cnyToBdtRate}`}
      </span>
    </div>
  );
}
