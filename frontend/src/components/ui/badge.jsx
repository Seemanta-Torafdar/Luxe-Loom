import { cva } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-tight transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-emeraldBrand/10 text-emeraldBrand border border-emeraldBrand/20',
        forest: 'bg-forest text-white',
        tangerine: 'bg-tangerine text-white',
        tangerineSoft: 'bg-tangerine-50 text-tangerine-700 border border-tangerine/25',
        ivory: 'bg-ivory text-forest border border-borderGray',
        muted: 'bg-softGray text-charcoal/80 border border-borderGray',
        success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        warning: 'bg-amber-50 text-amber-800 border border-amber-200',
        danger: 'bg-red-50 text-red-700 border border-red-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
