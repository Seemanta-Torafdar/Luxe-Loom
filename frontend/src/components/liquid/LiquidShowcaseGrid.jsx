import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '@/hooks';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';
import {
  clamp01,
  drawInkFrame,
  makeInkGl,
  prefersReducedMotion,
  sizeGlCanvas,
  uploadTex,
} from '@/components/liquid/moltenEngine';

const TILE_PALETTE = [
  '#0F5C45',
  '#F28C28',
  '#183D35',
  '#2E7D65',
  '#D97706',
  '#3A5A52',
  '#B85F0E',
  '#13302A',
];

const SHORT_WORDS = ['SILK', 'AUDIO', 'TEA', 'TOTE', 'BREW', 'LINEN', 'LAMP', 'CHRONO'];

/**
 * Molten Ink style roaming metaball liquid blob grid:
 * A liquid blob follows your pointer (or drifts organically) across the grid,
 * uncovering vibrant brand-colored tiles & editorial typography behind each product.
 */
export function LiquidShowcaseGrid() {
  const { products, currency } = useStore();
  const showcaseProducts = products.filter((p) => p.isPublished).slice(0, 8);

  const secRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const sec = secRef.current;
    const canvas = canvasRef.current;
    if (!sec || !canvas) return;

    const still = prefersReducedMotion();
    const worksGl = makeInkGl(canvas);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let box = { w: 1, h: 1 };

    const paintTiles = () => {
      if (!worksGl || !canvas) return;
      const c = document.createElement('canvas');
      c.width = canvas.width;
      c.height = canvas.height;
      const ctx = c.getContext('2d');
      if (!ctx) return;

      const origin = sec.getBoundingClientRect();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, c.width, c.height);

      const cards = Array.from(sec.querySelectorAll('[data-liquid-card]'));
      cards.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const tileColor = TILE_PALETTE[i % TILE_PALETTE.length];
        const word = SHORT_WORDS[i % SHORT_WORDS.length];
        const x = r.left - origin.left;
        const y = r.top - origin.top;

        ctx.fillStyle = tileColor;
        ctx.fillRect(x, y, r.width + 1, r.height + 1);

        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, r.width, r.height);
        ctx.clip();
        ctx.fillStyle = 'rgba(247, 245, 239, 0.24)';
        ctx.font = `800 ${Math.round(r.width * 0.24)}px 'Inter Tight', system-ui, sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.fillText(word, x - r.width * 0.03, y + r.height * 0.48);
        ctx.restore();
      });

      uploadTex(worksGl, c);
    };

    const layout = () => {
      box = sizeGlCanvas(canvas, sec, dpr);
      paintTiles();
    };

    layout();
    if (document.fonts?.ready) {
      document.fonts.ready.then(layout);
    }
    const ro = new ResizeObserver(layout);
    ro.observe(sec);

    let px = -1e4;
    let py = -1e4;
    const onMove = (e) => {
      px = e.clientX;
      py = e.clientY;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const chain = Array.from({ length: 9 }, () => ({ x: 0, y: 0 }));
    let chainInit = false;
    let wander = 0;
    const ptsBuf = new Float32Array(64 * 3);
    let raf = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!worksGl) return;
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (r.bottom < -50 || r.top > vh + 50) return;

      const tn = performance.now() / 1000;
      const inside = px > r.left && px < r.right && py > r.top && py < r.bottom;
      if (!still) wander += 0.005;

      const tx = inside ? px - r.left : box.w * (0.5 + 0.36 * Math.sin(wander * 2.0));
      const ty = inside
        ? py - r.top
        : clamp01((vh * 0.5 - r.top) / Math.max(1, box.h)) * box.h +
          Math.sin(wander * 3.1) * box.h * 0.09;

      if (!chainInit) {
        chain.forEach((c) => {
          c.x = tx;
          c.y = ty;
        });
        chainInit = true;
      }

      chain.forEach((c, i) => {
        const lead = i === 0 ? { x: tx, y: ty } : chain[i - 1];
        const k = still ? 1 : i === 0 ? 0.075 : 0.22;
        c.x += (lead.x - c.x) * k;
        c.y += (lead.y - c.y) * k;
      });

      const base = Math.min(box.w, 1400) * 0.145;
      const blobs = chain.map((c, i) => ({
        x: c.x,
        y: c.y,
        r: base * (1 - i * 0.08) * (1 + 0.11 * Math.sin(tn * 2.2 + i * 1.6)),
      }));

      const head = chain[0];
      for (let j = 0; j < 2; j++) {
        const a2 = tn * (0.9 + j * 0.5) + j * 2.4;
        blobs.push({
          x: head.x + Math.cos(a2) * base * 0.72,
          y: head.y + Math.sin(a2) * base * 0.58,
          r: base * (0.4 - j * 0.08),
        });
      }

      drawInkFrame(worksGl, ptsBuf, blobs, 1, [0, 0, 0], tn, dpr);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      if (worksGl?.tex && !worksGl.gl.isContextLost()) {
        worksGl.gl.deleteTexture(worksGl.tex);
      }
    };
  }, [showcaseProducts.length]);

  return (
    <section className="container py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-tangerine-600">
            Interactive Liquid Gallery
          </span>
          <h2 className="mt-1 font-serif text-2xl sm:text-4xl font-bold text-forest">
            Signature Atelier Showcase
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-charcoal/65">
            Move your cursor across the grid to reveal studio color tiles behind each China import.
          </p>
        </div>
        <Link
          to="/products"
          className="inline-flex items-center gap-1 text-sm font-semibold text-emeraldBrand hover:text-tangerine shrink-0"
        >
          <span>Full Catalog</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div
        ref={secRef}
        className="relative overflow-hidden rounded-3xl border border-borderGray bg-white shadow-card isolate"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full block"
        />

        <ul className="relative z-10 grid grid-cols-2 md:grid-cols-4 [&>li]:border-b [&>li]:border-r [&>li]:border-borderGray/45 -mr-px -mb-px">
          {showcaseProducts.map((p) => {
            const b = calculateImportBreakdown({
              chinaPriceCny: p.chinaPriceCny,
              exchangeRate: currency.cnyToBdtRate,
              shippingBdt: p.shippingBdt,
              serviceChargeBdt: p.serviceChargeBdt,
            });
            return (
              <li
                key={p.id}
                data-liquid-card=""
                className="group relative aspect-square flex flex-col items-center justify-center p-3 pb-14 sm:p-6 sm:pb-14"
              >
                <div className="relative w-[66%] h-[66%] overflow-hidden rounded-2xl border border-white/60 bg-ivory shadow-soft transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-rotate-2">
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="absolute left-2.5 right-2.5 bottom-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 rounded-xl bg-white/95 backdrop-blur-sm px-2.5 py-1.5 text-[11px] font-semibold shadow-sm">
                  <span className="truncate text-forest">{p.name}</span>
                  <span className="shrink-0 font-mono text-[10px] sm:text-[11px] text-emeraldBrand tabular-nums">
                    {formatCny(p.chinaPriceCny)} · {formatBdt(b.unitTotalBdt)}
                  </span>
                </div>

                <Link
                  to={`/products/${p.id}`}
                  aria-label={`View ${p.name}`}
                  className="absolute inset-0 z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emeraldBrand"
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
