import { motion } from 'framer-motion';

/**
 * Clean oversized editorial sign-off band inside the footer (no mouse/pointer ink canvas).
 */
export function LiquidFooterBanner() {
  return (
    <div className="relative overflow-hidden border-t border-white/10 bg-[#0D221D] py-10 sm:py-14 select-none">
      <div className="container relative text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-white/45 mb-2">
          China Direct · Bangladesh Delivered
        </p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex justify-center"
        >
          <span
            style={{ fontFamily: "'Inter Tight', sans-serif" }}
            className="text-[38px] xs:text-5xl sm:text-8xl lg:text-[120px] font-extrabold uppercase tracking-[-0.045em] leading-[0.86] text-tangerine whitespace-nowrap"
          >
            LUXE &amp; LOOM
          </span>
        </motion.div>
      </div>
    </div>
  );
}
