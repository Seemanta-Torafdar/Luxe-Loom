import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Plane, ShieldCheck, Sparkles } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { useStore } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { Button } from '@/components/ui/button';

export function HeroBanner() {
  const { currency } = useStore();
  const sampleConverted = 120 * currency.cnyToBdtRate;
  const sampleTotal = sampleConverted + 300 + 200;

  return (
    <section className="relative overflow-hidden bg-ivory border-b border-borderGray isolate">
      {/* Subtle ambient background glow */}
      <motion.div
        animate={{ scale: [1, 1.06, 1], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emeraldBrand/10 blur-3xl"
      />
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.65, 0.4] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-tangerine/15 blur-3xl"
      />

      <div className="container relative py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Copy Column */}
          <div className="lg:col-span-6 space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full border border-emeraldBrand/20 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-emeraldBrand shadow-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tangerine opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-tangerine" />
              </span>
              <span>Direct China Import Concierge · Rate: 1 CNY = ৳{currency.cnyToBdtRate}</span>
            </motion.div>

            {/* Clean Editorial Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              aria-label={BRAND.tagline}
              className="flex flex-col gap-1"
            >
              <span
                style={{ fontFamily: "'Inter Tight', sans-serif" }}
                className="block text-4xl xs:text-[42px] sm:text-5xl lg:text-[58px] font-extrabold tracking-[-0.045em] leading-[1.04] text-forest"
              >
                Discover China.
              </span>
              <span className="flex flex-wrap items-baseline gap-x-2.5 leading-[1.04]">
                <span
                  style={{ fontFamily: "'Inter Tight', sans-serif" }}
                  className="text-4xl xs:text-[42px] sm:text-5xl lg:text-[58px] font-extrabold tracking-[-0.045em] text-forest"
                >
                  Shop in
                </span>
                <motion.span
                  initial={{ clipPath: 'inset(0 100% 0 0)' }}
                  animate={{ clipPath: 'inset(0 0% 0 0)' }}
                  transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  style={{ fontFamily: "'Caveat', cursive" }}
                  className="inline-block text-5xl xs:text-[54px] sm:text-6xl lg:text-[70px] font-bold tracking-[-0.015em] text-emeraldBrand"
                >
                  Bangladesh.
                </motion.span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="text-base sm:text-lg text-charcoal/75 leading-relaxed max-w-xl"
            >
              {BRAND.heroDescription}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="flex flex-col sm:flex-row gap-3 pt-1"
            >
              <Button asChild size="lg" className="group w-full sm:w-auto">
                <Link to="/products">
                  <span>Explore Products</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button asChild variant="tangerine" size="lg" className="group w-full sm:w-auto">
                <Link to="/request-product">
                  <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
                  <span>Request a Product</span>
                </Link>
              </Button>
            </motion.div>

            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-borderGray/80 max-w-lg">
              <div>
                <p className="text-lg sm:text-xl font-bold text-forest tabular-nums">7–10 Days</p>
                <p className="text-xs text-charcoal/60">Air Express Cargo</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-forest tabular-nums">10 Stages</p>
                <p className="text-xs text-charcoal/60">Live Parcel Tracking</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-forest tabular-nums">100% QC</p>
                <p className="text-xs text-charcoal/60">Guangzhou Inspection</p>
              </div>
            </div>
          </div>

          {/* Visual Showcase & Floating Cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-6 lg:pr-4 lg:pt-4 lg:pb-4"
          >
            <div className="group relative overflow-hidden rounded-3xl border border-borderGray bg-white shadow-elevated aspect-[16/11] sm:aspect-[16/10]">
              <img
                src="/images/hero-collection.jpg"
                alt="Curated Luxury China Imports for Bangladesh"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/45 via-transparent to-transparent" />

              <div className="absolute bottom-4 left-4 right-4 sm:right-auto flex items-center gap-3 rounded-2xl bg-white/95 backdrop-blur-md p-3.5 shadow-soft border border-white">
                <motion.div
                  animate={{ x: [0, 3, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emeraldBrand text-white"
                >
                  <Plane className="h-5 w-5" />
                </motion.div>
                <div>
                  <p className="text-xs font-bold text-forest">Guangzhou → Dhaka Express</p>
                  <p className="text-[11px] text-charcoal/65">
                    Customs cleared · bKash, Nagad &amp; COD supported
                  </p>
                </div>
              </div>
            </div>

            {/* Floating Live Pricing Transparency Pill */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.03 }}
              className="hidden sm:block absolute top-0 right-0 rounded-2xl border border-borderGray bg-white p-4 shadow-elevated w-[225px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emeraldBrand">
                  Transparent Landed Cost
                </span>
                <ShieldCheck className="h-4 w-4 text-tangerine shrink-0" />
              </div>
              <div className="mt-2 space-y-1 text-xs tabular-nums">
                <div className="flex justify-between text-charcoal/70">
                  <span>China Price</span>
                  <span className="font-semibold text-forest">¥120</span>
                </div>
                <div className="flex justify-between text-charcoal/70">
                  <span>Converted (×{currency.cnyToBdtRate})</span>
                  <span>{formatBdt(sampleConverted)}</span>
                </div>
                <div className="flex justify-between text-charcoal/70">
                  <span>Shipping + QC</span>
                  <span>৳500</span>
                </div>
                <div className="flex justify-between border-t border-borderGray pt-1 font-bold text-forest text-sm">
                  <span>Doorstep Total</span>
                  <span className="text-emeraldBrand">{formatBdt(sampleTotal)}</span>
                </div>
              </div>
            </motion.div>

            <div className="hidden md:flex items-center gap-1.5 absolute bottom-0 right-6 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white shadow-soft">
              <CheckCircle2 className="h-3.5 w-3.5 text-tangerine" />
              <span>1688 · Taobao · Tmall · JD Verified</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
