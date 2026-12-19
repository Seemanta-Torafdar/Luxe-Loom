import { Plane, Ship, Truck } from 'lucide-react';
import { cn } from '@/utils/cn';

export function DeliveryBadge({ label, className }) {
  const lower = (label || '').toLowerCase();
  const Icon = lower.includes('sea') ? Ship : lower.includes('dhaka') ? Truck : Plane;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-emeraldBrand-50 px-2.5 py-1 text-[11px] font-medium text-emeraldBrand border border-emeraldBrand/15',
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0 text-emeraldBrand" />
      <span className="truncate">{label || '10–14 Days'}</span>
    </span>
  );
}
