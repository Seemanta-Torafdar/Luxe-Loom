import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Briefcase,
  Coffee,
  Headphones,
  Lamp,
  Shirt,
  ShoppingBag,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useStore } from '@/hooks';
import { calculateImportBreakdown, formatBdt } from '@/utils/currency';
import { cn } from '@/utils/cn';

export const CATEGORY_THEMES = {
  'silk-and-apparel': {
    icon: Shirt,
    surface: 'bg-[#EEF6F2] hover:bg-[#E4F1EA]',
    border: 'border-[#CFE5D9] hover:border-[#0F5C45]/45',
    activeRing: 'border-[#0F5C45]/55 ring-1 ring-[#0F5C45]/20',
    iconBadge: 'bg-white text-[#0F5C45] shadow-sm',
    originText: 'text-[#0F5C45]',
    dot: 'bg-[#0F5C45]',
    hub: 'Hangzhou, Zhejiang',
    hubShort: 'Hangzhou',
  },
  'smart-electronics': {
    icon: Headphones,
    surface: 'bg-[#EDF5FC] hover:bg-[#E2EFFA]',
    border: 'border-[#CBE1F5] hover:border-sky-600/45',
    activeRing: 'border-sky-600/55 ring-1 ring-sky-500/20',
    iconBadge: 'bg-white text-sky-600 shadow-sm',
    originText: 'text-sky-700',
    dot: 'bg-sky-500',
    hub: 'Shenzhen, Guangdong',
    hubShort: 'Shenzhen',
  },
  'handbags-and-leather': {
    icon: ShoppingBag,
    surface: 'bg-[#FDF3E8] hover:bg-[#FAE9D7]',
    border: 'border-[#F3D8BD] hover:border-[#F28C28]/60',
    activeRing: 'border-[#F28C28]/60 ring-1 ring-[#F28C28]/25',
    iconBadge: 'bg-white text-[#D97214] shadow-sm',
    originText: 'text-[#C8640B]',
    dot: 'bg-[#F28C28]',
    hub: 'Guangzhou, Guangdong',
    hubShort: 'Guangzhou',
  },
  'home-and-ceramics': {
    icon: Lamp,
    surface: 'bg-[#ECF7F5] hover:bg-[#E0F2EF]',
    border: 'border-[#C7E5DF] hover:border-teal-600/45',
    activeRing: 'border-teal-600/55 ring-1 ring-teal-500/20',
    iconBadge: 'bg-white text-teal-600 shadow-sm',
    originText: 'text-teal-700',
    dot: 'bg-teal-500',
    hub: 'Jingdezhen & Guzhen',
    hubShort: 'Jingdezhen',
  },
  'kitchen-and-living': {
    icon: Coffee,
    surface: 'bg-[#FCF6E6] hover:bg-[#F8EED3]',
    border: 'border-[#EFE0B4] hover:border-amber-600/45',
    activeRing: 'border-amber-600/55 ring-1 ring-amber-500/20',
    iconBadge: 'bg-white text-amber-600 shadow-sm',
    originText: 'text-amber-700',
    dot: 'bg-amber-500',
    hub: 'Guangdong Craft Hub',
    hubShort: 'Guangdong',
  },
  'beauty-and-devices': {
    icon: Sparkles,
    surface: 'bg-[#FDF0F4] hover:bg-[#FAE3EB]',
    border: 'border-[#F2CFD9] hover:border-rose-500/45',
    activeRing: 'border-rose-500/55 ring-1 ring-rose-500/20',
    iconBadge: 'bg-white text-rose-500 shadow-sm',
    originText: 'text-rose-600',
    dot: 'bg-rose-500',
    hub: 'Guzhen Beauty Lab',
    hubShort: 'Guzhen Lab',
  },
  'travel-and-luggage': {
    icon: Briefcase,
    surface: 'bg-[#F0F1FC] hover:bg-[#E5E7FA]',
    border: 'border-[#D2D6F5] hover:border-indigo-500/45',
    activeRing: 'border-indigo-500/55 ring-1 ring-indigo-500/20',
    iconBadge: 'bg-white text-indigo-600 shadow-sm',
    originText: 'text-indigo-700',
    dot: 'bg-indigo-500',
    hub: 'Guangzhou Export Hub',
    hubShort: 'Guangzhou',
  },
};

const FALLBACK_THEMES = Object.values(CATEGORY_THEMES);

export function getCategoryTheme(slug, index = 0) {
  return CATEGORY_THEMES[slug] || FALLBACK_THEMES[index % FALLBACK_THEMES.length];
}

/**
 * Derives live category counts, origin hub label, minimum landed BDT price,
 * and fastest delivery window from StoreContext products and exchange rate.
 */
export function getCategoryInsights(category, products = [], exchangeRate = 17, index = 0) {
  const theme = getCategoryTheme(category?.slug, index);
  const matching = products.filter(
    (p) => p.isPublished && p.categoryId === category?.id
  );

  const sorted = [...matching].sort(
    (a, b) => (b.popularityScore || 0) - (a.popularityScore || 0)
  );

  const landedPrices = matching.map(
    (p) =>
      calculateImportBreakdown({
        chinaPriceCny: p.chinaPriceCny,
        exchangeRate,
        shippingBdt: p.shippingBdt,
        serviceChargeBdt: p.serviceChargeBdt,
        quantity: 1,
      }).unitTotalBdt
  );

  const minLandedBdt = landedPrices.length ? Math.min(...landedPrices) : null;

  let fastestLabel = '7–10d Air';
  if (matching.length) {
    const fastest = [...matching].sort(
      (a, b) => (a.deliveryDaysMin ?? 10) - (b.deliveryDaysMin ?? 10)
    )[0];
    if ((fastest.deliveryDaysMin ?? 10) <= 2) fastestLabel = '1–2d Stock';
    else if ((fastest.deliveryDaysMin ?? 10) >= 20) {
      fastestLabel = `${fastest.deliveryDaysMin}–${fastest.deliveryDaysMax}d Sea`;
    } else {
      fastestLabel = `${fastest.deliveryDaysMin ?? 7}–${fastest.deliveryDaysMax ?? 10}d Air`;
    }
  }

  let originShort = theme.hubShort;
  let originFull = theme.hub;
  const specOrigin = sorted
    .flatMap((p) => p.specifications || [])
    .find((s) => s.label === 'Origin Hub')?.value;
  if (specOrigin) {
    originShort = specOrigin.split(',')[0].trim();
    originFull = specOrigin.replace(', China', '').trim();
  }

  return {
    theme,
    matching: sorted,
    count: matching.length,
    minLandedBdt,
    fastestLabel,
    originShort,
    originFull,
  };
}

export function CategoryCard({
  category,
  productCount,
  insights: providedInsights,
  index = 0,
  isActive = false,
  onActivate,
  variant = 'card',
  className,
}) {
  const { products, currency } = useStore();

  const insights = useMemo(() => {
    if (providedInsights) return providedInsights;
    return getCategoryInsights(category, products, currency.cnyToBdtRate, index);
  }, [providedInsights, category, products, currency.cnyToBdtRate, index]);

  const { theme, count, minLandedBdt, originShort } = insights;
  const displayCount = typeof productCount === 'number' ? productCount : count;
  const Icon = theme.icon || Tag;

  if (variant === 'pill') {
    return (
      <Link
        to={`/categories/${category.slug}`}
        onMouseEnter={() => onActivate?.(category.id)}
        onFocus={() => onActivate?.(category.id)}
        className={cn(
          'group inline-flex shrink-0 items-center gap-1.5 rounded-full border py-1 pl-1 pr-2 xl:pr-2.5 text-[11px] xl:text-xs font-bold text-forest transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm',
          theme.surface,
          isActive ? theme.activeRing : theme.border,
          className
        )}
      >
        <span
          className={cn(
            'flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105',
            theme.iconBadge
          )}
          aria-hidden="true"
        >
          <Icon className="h-3 w-3" />
        </span>
        <span className="whitespace-nowrap leading-none group-hover:text-emeraldBrand transition-colors">
          {category.name}
        </span>
        <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-[9.5px] font-extrabold text-charcoal/65 tabular-nums leading-none">
          {displayCount}
        </span>
      </Link>
    );
  }

  return (
    <Link
      to={`/categories/${category.slug}`}
      onMouseEnter={() => onActivate?.(category.id)}
      onFocus={() => onActivate?.(category.id)}
      className={cn(
        'group flex flex-col justify-between rounded-[24px] border p-3.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft',
        theme.surface,
        isActive ? theme.activeRing : theme.border,
        className
      )}
    >
      {/* Top Minimal Header: Colored Icon + City · Arrow */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110',
              theme.iconBadge
            )}
            aria-hidden="true"
          >
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span className={cn('truncate text-[10.5px] font-extrabold uppercase tracking-[0.12em]', theme.originText)}>
            {originShort}
          </span>
        </div>

        <ArrowUpRight className="h-4 w-4 shrink-0 text-charcoal/35 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest" />
      </div>

      {/* Signature Architectural Arched Product Cutout matching Site Theme */}
      <div className="my-3.5 aspect-[5/4] w-full overflow-hidden rounded-[999px_999px_14px_14px] border-2 border-white/90 bg-white shadow-sm">
        <img
          src={category.image || '/images/silk-scarf.jpg'}
          alt={category.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]"
        />
      </div>

      {/* Clean Minimalist Title + Live Price/Count */}
      <div>
        <h3 className="text-[13.5px] sm:text-[15px] font-extrabold tracking-tight text-forest leading-snug group-hover:text-emeraldBrand transition-colors">
          {category.name}
        </h3>
        <div className="mt-1 flex items-center justify-between gap-2 text-[11px] font-medium text-charcoal/60 tabular-nums">
          <span>{minLandedBdt ? `From ${formatBdt(minLandedBdt)}` : 'Curated'}</span>
          <span className="font-bold text-charcoal/45">
            {displayCount} {displayCount === 1 ? 'item' : 'items'}
          </span>
        </div>
      </div>
    </Link>
  );
}
