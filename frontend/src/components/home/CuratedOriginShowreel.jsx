import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Plane, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Smooth Framer Motion parallax corridor card highlighting Guangzhou-to-Dhaka direct fulfillment.
 */
export function CuratedOriginShowreel() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.0, 1.05]);
  const yText = useTransform(scrollYProgress, [0, 1], [18, -18]);

  return (
    <section ref={containerRef} className="container">
      <div className="relative overflow-hidden rounded-3xl border border-borderGray bg-forest text-white shadow-elevated min-h-[380px] sm:min-h-[440px] flex items-end">
        <motion.img
          style={{ scale }}
          src="/images/logistics-banner.jpg"
          alt="Guangzhou Export Hub to Dhaka Express Fulfillment"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest/95 via-forest/75 to-forest/30" />

        <motion.div
          style={{ y: yText }}
          className="relative z-10 w-full p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end"
        >
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-tangerine backdrop-blur-md">
              <Plane className="h-3.5 w-3.5" />
              <span>Hangzhou · Shenzhen · Guangzhou → Dhaka</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.08]">
              Sourced from flagship Chinese ateliers, delivered to Dhaka in days.
            </h2>
            <p className="max-w-2xl text-sm sm:text-base text-white/80 leading-relaxed">
              Every order receives photo-verified quality inspection in Guangzhou before boarding
              consolidated air express to Bangladesh.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs text-white/90 backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 text-tangerine shrink-0" />
              <span>100% Insured Doorstep Guarantee</span>
            </div>
            <Button asChild variant="tangerine" size="lg">
              <Link to="/about">
                <span>Inside Our China Hub</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
