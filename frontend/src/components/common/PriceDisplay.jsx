import { useStore } from '@/hooks';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';
import { cn } from '@/utils/cn';

export function PriceDisplay({
  chinaPriceCny,
  shippingBdt = 300,
  serviceChargeBdt = 200,
  originalCnyPrice,
  showAllIn = true,
  size = 'md',
  className,
}) {
  const { currency } = useStore();
  const breakdown = calculateImportBreakdown({
    chinaPriceCny,
    exchangeRate: currency.cnyToBdtRate,
    shippingBdt,
    serviceChargeBdt,
    quantity: 1,
  });

  const displayBdt = showAllIn ? breakdown.unitTotalBdt : breakdown.unitConvertedBdt;

  return (
    <div className={cn('flex flex-col gap-0.5', className)}>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span
          className={cn(
            'font-bold text-forest tabular-nums',
            size === 'lg' ? 'text-2xl sm:text-3xl' : size === 'sm' ? 'text-sm' : 'text-base sm:text-lg'
          )}
        >
          {formatBdt(displayBdt)}
        </span>
        <span className="text-xs font-medium text-charcoal/55 tabular-nums">
          ({formatCny(chinaPriceCny)})
        </span>
      </div>
      {originalCnyPrice && originalCnyPrice > chinaPriceCny && (
        <div className="flex items-center gap-1.5 text-[11px] text-charcoal/45 tabular-nums">
          <span className="line-through">
            {formatBdt(originalCnyPrice * currency.cnyToBdtRate + (showAllIn ? shippingBdt + serviceChargeBdt : 0))}
          </span>
          <span>· {formatCny(originalCnyPrice)}</span>
        </div>
      )}
    </div>
  );
}
