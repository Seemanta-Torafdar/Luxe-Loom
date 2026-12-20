import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRightLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { SUPPORTED_MARKETPLACES } from '@/constants/brand';
import { useStore } from '@/hooks';

/**
 * Compact interactive hub strip connecting live CNY/BDT rate with China marketplaces.
 */
export function MarketplaceTicker() {
  const { currency } = useStore();

  return (
    <div className="border-b border-borderGray/80 bg-ivory/80 backdrop-blur-sm">
      <div className="container py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-forest px-3 py-1 text-[11px] font-bold text-white shadow-sm">
            <span className="h-2 w-2 rounded-full bg-tangerine animate-pulse" />
            <span>Direct Import Corridor</span>
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emeraldBrand/20 bg-white px-3 py-1 text-xs font-semibold text-forest tabular-nums">
            <ArrowRightLeft className="h-3.5 w-3.5 text-tangerine" />
            <span>1 CNY = ৳{currency.cnyToBdtRate}</span>
          </span>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-charcoal/70">
            <ShieldCheck className="h-3.5 w-3.5 text-emeraldBrand" />
            <span>Guangzhou Hub QC · All-Inclusive Landed Taka</span>
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-charcoal/45 shrink-0 mr-1">
            Source From:
          </span>
          {SUPPORTED_MARKETPLACES.map((mp) => (
            <motion.div
              key={mp.id}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="shrink-0"
            >
              <Link
                to={`/request-product?url=${encodeURIComponent(`https://${mp.domain}`)}`}
                className="group inline-flex items-center gap-1.5 rounded-full border border-borderGray bg-white px-3 py-1 text-xs font-semibold text-forest hover:border-emeraldBrand/45 hover:bg-emeraldBrand-50/60 transition-colors shadow-sm"
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: mp.color }}
                />
                <span>{mp.name}</span>
                <ArrowUpRight className="h-3 w-3 text-charcoal/40 group-hover:text-emeraldBrand transition-colors" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
