import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Plane,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useCart, useStore, useToast } from '@/hooks';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';

/**
 * Floating glassmorphic Smart Order & Corridor Spotlight rendered inside the Hero Banner.
 */
export function HeroConciergeCard() {
  const { products, currency } = useStore();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const spotlightItems = products.filter((p) => p.isPublished && p.isTrending).slice(0, 4);
  const items = spotlightItems.length ? spotlightItems : products.slice(0, 4);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    if (paused || items.length <= 1) return undefined;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [paused, items.length]);

  const active = items[index % items.length];
  if (!active) return null;

  const breakdown = calculateImportBreakdown({
    chinaPriceCny: active.chinaPriceCny,
    exchangeRate: currency.cnyToBdtRate,
    shippingBdt: active.shippingBdt,
    serviceChargeBdt: active.serviceChargeBdt,
  });

  const handleQuickAdd = () => {
    addToCart(active, {
      size: active.sizes?.[0],
      color: active.colors?.[0]?.name,
      quantity: 1,
    });
    setAddedId(active.id);
    window.setTimeout(() => setAddedId(null), 1200);
    showToast({
      title: 'Added to Cart',
      description: `${active.name} (${formatBdt(breakdown.unitTotalBdt)} Landed)`,
      type: 'success',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="w-full max-w-[440px] lg:ml-auto rounded-3xl border border-white/75 bg-white/80 p-4 sm:p-5 text-charcoal shadow-[0_24px_60px_-18px_rgba(24,61,53,0.28)] backdrop-blur-xl"
    >
      {/* Live Route Telemetry Strip */}
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-forest px-3.5 py-2.5 text-white">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-2 w-2 rounded-full bg-tangerine animate-pulse shrink-0" />
          <span className="text-[11px] font-bold tracking-wide truncate">Guangzhou Hub</span>
        </div>

        <div className="relative flex-1 mx-2 flex items-center justify-center">
          <div className="h-px w-full border-t border-dashed border-white/35" />
          <motion.span
            animate={{ x: [-14, 14, -14] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bg-forest px-1 text-tangerine"
          >
            <Plane className="h-3.5 w-3.5" />
          </motion.span>
        </div>

        <span className="text-[11px] font-bold text-emeraldBrand-200 shrink-0">
          Dhaka · {active.estimatedDelivery?.split(' ')[0] || '7–10d'}
        </span>
      </div>

      {/* Live Spotlight Switcher Header */}
      <div className="mt-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emeraldBrand/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emeraldBrand">
            Live Featured Drop
          </span>
          <span className="font-mono text-[11px] font-bold text-charcoal/50 tabular-nums">
            0{(index % items.length) + 1} / 0{items.length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous featured item"
            onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-borderGray bg-white text-forest hover:border-emeraldBrand transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next featured item"
            onClick={() => setIndex((i) => (i + 1) % items.length)}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-borderGray bg-white text-forest hover:border-emeraldBrand transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Animated Product Preview Card */}
      <div className="mt-3 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.24 }}
            className="flex gap-3.5 rounded-2xl border border-borderGray/80 bg-white/90 p-3 shadow-sm"
          >
            <Link
              to={`/products/${active.id}`}
              className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-ivory"
            >
              <img
                src={active.images?.[0]}
                alt={active.name}
                className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
              />
              {active.discountPercent > 0 && (
                <span className="absolute left-1.5 top-1.5 rounded-md bg-tangerine px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  -{active.discountPercent}%
                </span>
              )}
            </Link>

            <div className="flex flex-1 flex-col justify-between min-w-0">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-emeraldBrand truncate">
                  {active.categoryName}
                </p>
                <Link
                  to={`/products/${active.id}`}
                  className="mt-0.5 block truncate text-sm font-bold text-forest hover:text-emeraldBrand transition-colors"
                >
                  {active.name}
                </Link>
              </div>

              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-base font-extrabold text-forest tabular-nums">
                    {formatBdt(breakdown.unitTotalBdt)}
                  </span>
                  <span className="ml-1.5 text-[11px] font-semibold text-charcoal/50 tabular-nums">
                    {formatCny(active.chinaPriceCny)}
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-charcoal/60">Landed BD</span>
              </div>

              <div className="mt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="inline-flex flex-1 h-8 items-center justify-center gap-1 rounded-lg bg-emeraldBrand px-2.5 text-[11px] font-bold text-white hover:bg-forest transition-colors"
                >
                  {addedId === active.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-tangerine" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Quick Add</span>
                    </>
                  )}
                </button>
                <Link
                  to={`/products/${active.id}`}
                  className="inline-flex h-8 items-center justify-center rounded-lg border border-borderGray bg-ivory px-2.5 text-[11px] font-bold text-forest hover:border-emeraldBrand transition-colors"
                >
                  View
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Smart Quick-Utility Shortcuts */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <a
          href="#import-calculator"
          className="group flex flex-col items-center justify-center gap-1 rounded-xl border border-borderGray/80 bg-ivory/80 py-2 px-2 text-center hover:border-emeraldBrand hover:bg-emeraldBrand-50 transition-colors"
        >
          <Calculator className="h-4 w-4 text-emeraldBrand group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-bold text-forest leading-tight">FX Calculator</span>
        </a>
        <Link
          to="/track"
          className="group flex flex-col items-center justify-center gap-1 rounded-xl border border-borderGray/80 bg-ivory/80 py-2 px-2 text-center hover:border-emeraldBrand hover:bg-emeraldBrand-50 transition-colors"
        >
          <Truck className="h-4 w-4 text-tangerine group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-bold text-forest leading-tight">10-Stage Track</span>
        </Link>
        <Link
          to="/request-product"
          className="group flex flex-col items-center justify-center gap-1 rounded-xl border border-borderGray/80 bg-ivory/80 py-2 px-2 text-center hover:border-emeraldBrand hover:bg-emeraldBrand-50 transition-colors"
        >
          <Sparkles className="h-4 w-4 text-emeraldBrand group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-bold text-forest leading-tight inline-flex items-center gap-0.5">
            Custom URL <ArrowRight className="h-2.5 w-2.5" />
          </span>
        </Link>
      </div>
    </motion.div>
  );
}
