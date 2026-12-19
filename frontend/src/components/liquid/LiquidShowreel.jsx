import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Plane } from 'lucide-react';
import { clamp01, easeInOut3, easeOut3, prefersReducedMotion } from '@/components/liquid/moltenEngine';
import { Button } from '@/components/ui/button';

const MANIFESTO_LINES = [
  'Sourced in Hangzhou & Shenzhen,',
  'inspected by hand in Guangzhou.',
  'Priced transparently in Taka,',
  'delivered straight to your doorstep.',
];

/**
 * Scroll-driven expanding Showreel panel + dynamic SVG curved edge + line-by-line rising Manifesto,
 * adapted from Molten Ink's scroll choreography with safe sticky clearance under the sticky Header.
 */
export function LiquidShowreel() {
  const reelRef = useRef(null);
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  const aboutRef = useRef(null);
  const edgeRef = useRef(null);

  useEffect(() => {
    const still = prefersReducedMotion();
    let raf = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const vh = window.innerHeight || 800;
      const tn = performance.now() / 1000;

      // 1. Expanding inset-to-full-bleed showreel panel
      const reel = reelRef.current;
      const card = cardRef.current;
      if (reel && card) {
        const r = reel.getBoundingClientRect();
        const k = still ? 1 : easeInOut3(clamp01((100 - r.top) / (vh * 0.48)));
        const ix = (1 - k) * 7;
        const iy = (1 - k) * 10;
        const rad = Math.round((1 - k) * 24);
        card.style.clipPath = `inset(${iy.toFixed(2)}% ${ix.toFixed(2)}% ${iy.toFixed(
          2
        )}% ${ix.toFixed(2)}% round ${rad}px)`;
        if (imgRef.current) {
          const s = 1.1 - k * 0.06 + (still ? 0 : Math.sin(tn * 0.5) * 0.012);
          imgRef.current.style.transform = `translate(-50%, -50%) scale(${s.toFixed(4)})`;
        }
      }

      // 2. Curved bulging edge + line-by-line manifesto rise
      const about = aboutRef.current;
      if (about) {
        const r = about.getBoundingClientRect();
        const k = clamp01((vh - r.top) / (vh * 0.85));
        if (edgeRef.current) {
          const bulge = still ? 0 : (1 - k) * 100;
          edgeRef.current.setAttribute(
            'd',
            `M0,${bulge.toFixed(1)} C25,${(bulge * 0.15).toFixed(1)} 75,${(
              bulge * 0.15
            ).toFixed(1)} 100,${bulge.toFixed(1)} L100,101 L0,101 Z`
          );
        }
        const lines = Array.from(about.querySelectorAll('[data-manifesto-line]'));
        lines.forEach((el, i) => {
          const lr = el.getBoundingClientRect();
          const p = still
            ? 1
            : easeOut3(clamp01((vh * 0.94 - lr.top) / (vh * 0.24) - i * 0.05));
          el.style.transform = `translateY(${((1 - p) * 105).toFixed(1)}%)`;
        });
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative">
      {/* Scroll-Pinned Expanding Showreel */}
      <section ref={reelRef} className="relative h-[125svh] bg-white" aria-label="Import Showreel">
        <div className="sticky top-16 lg:top-[112px] flex h-[72svh] min-h-[420px] max-h-[640px] items-center justify-center overflow-hidden">
          <div
            ref={cardRef}
            className="relative h-full w-full overflow-hidden bg-forest"
            style={{ willChange: 'clip-path' }}
          >
            <img
              ref={imgRef}
              src="/images/logistics-banner.jpg"
              alt="China to Bangladesh Curated Export Corridor"
              className="absolute left-1/2 top-1/2 h-[116%] w-[116%] object-cover -translate-x-1/2 -translate-y-1/2"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/30 to-transparent" />

            <div className="container relative z-10 flex h-full flex-col justify-end pb-20 sm:pb-24 text-white">
              <div className="max-w-2xl space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-tangerine px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white shadow-sm">
                  <Plane className="h-3.5 w-3.5" />
                  Air Corridor 2026
                </span>
                <h2
                  style={{ fontFamily: "'Inter Tight', sans-serif" }}
                  className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.04em] leading-[1.05]"
                >
                  Craft that travels.
                </h2>
                <p className="text-sm sm:text-base text-white/85 max-w-lg">
                  Every Luxe &amp; Loom parcel passes hands-on quality inspection in Guangzhou before
                  express air dispatch to Dhaka.
                </p>
                <div className="pt-1">
                  <Button asChild variant="tangerine" size="sm">
                    <Link to="/track">Watch 10-Stage Tracking</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curved Bulging Edge + Rising Line-by-Line Manifesto */}
      <section
        ref={aboutRef}
        className="relative z-10 -mt-14 sm:-mt-16 pt-20 sm:pt-24 pb-14 sm:pb-20 bg-ivory border-b border-borderGray"
      >
        <svg
          className="pointer-events-none absolute left-0 -top-14 sm:-top-16 h-14 sm:h-16 w-full block"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            ref={edgeRef}
            d="M0,100 C25,15 75,15 100,100 L100,101 L0,101 Z"
            fill="#F7F5EF"
          />
        </svg>

        <div className="container">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emeraldBrand mb-5">
            The Cross-Border Manifesto
          </p>
          <div
            style={{ fontFamily: "'Inter Tight', sans-serif" }}
            className="space-y-1 text-2xl sm:text-4xl lg:text-[54px] font-semibold leading-[1.02] tracking-[-0.035em] uppercase text-forest"
          >
            {MANIFESTO_LINES.map((line, i) => (
              <span key={i} className="block overflow-hidden pb-1">
                <i
                  data-manifesto-line=""
                  className={`block not-italic will-change-transform ${
                    i === 0 ? 'md:pl-[24%]' : ''
                  }`}
                >
                  {line}
                </i>
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
