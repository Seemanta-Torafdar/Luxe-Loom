import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCw } from 'lucide-react';
import { useCart, useStore } from '@/hooks';
import { useShowcase } from '@/context/ShowcaseContext';
import { HeroBanner } from '@/components/layout/HeroBanner';
import { FlipAddButton } from '@/components/home/FlipAddButton';
import { SmartSourcingHubs } from '@/components/home/SmartSourcingHubs';
import { BRAND } from '@/constants/brand';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';
import { cn } from '@/utils/cn';

const WORKFLOW_STEPS = [
  {
    n: '01',
    title: 'Direct China Sourcing',
    image: '/images/silk-scarf.jpg',
    desc: 'Procured straight from verified Hangzhou silk mills, Shenzhen acoustic labs, and Tmall flagships.',
  },
  {
    n: '02',
    title: 'Guangzhou QC & Packing',
    image: '/images/logistics-banner.jpg',
    desc: 'Each order is inspected at our Guangzhou hub and reinforced with export-grade protection.',
  },
  {
    n: '03',
    title: 'Air Express to Dhaka',
    image: '/images/carryon-suitcase.jpg',
    desc: 'Direct air delivery in 7–10 days with upfront customs and live tracking to your door.',
  },
];

export function HomePage() {
  const { products, currency } = useStore();
  const { items, addToCart, removeFromCart } = useCart();
  const { inspectPieceOnWall, flyProductToCart } = useShowcase();

  const [tileAngles, setTileAngles] = useState({});
  const [tileDraggingId, setTileDraggingId] = useState(null);

  const lookRef = useRef(null);
  const parRef = useRef(null);
  const tileDragRef = useRef(null);
  const suppressTileClickRef = useRef(false);

  const published = useMemo(() => products.filter((p) => p.isPublished), [products]);
  const wallProductIds = useMemo(() => published.slice(0, 5).map((p) => p.id), [published]);
  const featuredLineup = useMemo(() => published.slice(0, 10), [published]);

  // Smooth eased parallax drift on the Lookbook hero photo
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let cur = 0;
    let raf = 0;
    const loop = () => {
      const el = lookRef.current;
      const par = parRef.current;
      if (el && par) {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        if (r.bottom > -200 && r.top < vh + 200) {
          const target = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)) * -44;
          cur += (target - cur) * 0.1;
          par.style.transform = `translate3d(0, ${cur.toFixed(2)}px, 0)`;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const rotateTileBy = (productId, deg) => {
    setTileAngles((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + deg }));
  };

  const handleTilePointerDown = (productId, e) => {
    if (e.target.closest('.sk-tile-spin, .sk-tile-see')) return;
    if (e.button && e.button !== 0) return;
    tileDragRef.current = {
      id: productId,
      startX: e.clientX,
      startAngle: tileAngles[productId] || 0,
      dragged: false,
      pointerId: e.pointerId,
    };
  };

  const handleTilePointerMove = (productId, e) => {
    const state = tileDragRef.current;
    if (!state || state.id !== productId) return;
    const dx = e.clientX - state.startX;
    if (!state.dragged && Math.abs(dx) > 6) {
      state.dragged = true;
      setTileDraggingId(productId);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (state.dragged) {
      setTileAngles((prev) => ({
        ...prev,
        [productId]: state.startAngle + dx * 1.15,
      }));
    }
  };

  const handleTilePointerUp = (productId, e) => {
    const state = tileDragRef.current;
    if (!state || state.id !== productId) return;
    const wasDragged = state.dragged;
    tileDragRef.current = null;
    setTileDraggingId(null);
    e.currentTarget.releasePointerCapture?.(state.pointerId);
    if (wasDragged) {
      suppressTileClickRef.current = true;
      window.setTimeout(() => {
        suppressTileClickRef.current = false;
      }, 90);
      setTileAngles((prev) => {
        const cur = prev[productId] || 0;
        return { ...prev, [productId]: Math.round(cur / 180) * 180 };
      });
    }
  };

  const handleToggleCart = (product, fromRect) => {
    const existing = items.find((i) => i.productId === product.id);
    if (existing) {
      removeFromCart(existing.key);
      return;
    }
    addToCart(product, {
      size: product.sizes?.[0],
      color: product.colors?.[0]?.name,
      quantity: 1,
    });
    flyProductToCart(product, fromRect);
  };

  return (
    <div className="sk-root pb-8">
      {/* 1. Interactive Arch Display Wall <-> 3D Split-Flap Counter */}
      <HeroBanner />

      {/* 2. Translucent Liquid Glass Marquee Strip */}
      <div className="sk-tick" aria-hidden="true">
        <div className="sk-tick-in">
          {[0, 1].map((k) => (
            <span key={k}>
              Direct from Hangzhou &amp; Shenzhen{' '}
              <em className="not-italic text-tangerine">✶</em> 7–10 Day Air Express to Dhaka{' '}
              <em className="not-italic text-tangerine">✶</em> Transparent 1 CNY = ৳
              {currency.cnyToBdtRate} Rate <em className="not-italic text-tangerine">✶</em>{' '}
              Guangzhou Hub QC Verified <em className="not-italic text-tangerine">✶</em> bKash,
              Nagad &amp; COD <em className="not-italic text-tangerine">✶</em>&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* 3. Compact Button-Sized Category Hubs */}
      <SmartSourcingHubs />

      {/* 4. THE LINEUP — Clean 5-Column Arched Showcase Grid */}
      <section id="sk-lineup" className="sk-sec !pt-6">
        <div className="container">
          <div className="mb-7 sm:mb-12 max-w-3xl">
            <h2 className="sk-h2">Curated in China. Delivered to Dhaka.</h2>
          </div>

          <div className="sk-grid">
            {featuredLineup.map((product, tileIdx) => {
              const breakdown = calculateImportBreakdown({
                chinaPriceCny: product.chinaPriceCny,
                exchangeRate: currency.cnyToBdtRate,
                shippingBdt: product.shippingBdt,
                serviceChargeBdt: product.serviceChargeBdt,
                quantity: 1,
              });
              const wallIdx = wallProductIds.indexOf(product.id);
              const inCart = items.some((i) => i.productId === product.id);
              const isOut = product.availability === 'Out of Stock' || product.stock <= 0;
              const tileRot = tileAngles[product.id] || 0;
              const isDragging = tileDraggingId === product.id;
              const showingBack = Math.abs(Math.round(tileRot / 180) % 2) === 1;

              return (
                <article key={product.id} className="sk-tile">
                  <div
                    className="sk-tile-art group"
                    onPointerDown={(e) => handleTilePointerDown(product.id, e)}
                    onPointerMove={(e) => handleTilePointerMove(product.id, e)}
                    onPointerUp={(e) => handleTilePointerUp(product.id, e)}
                    onPointerCancel={(e) => handleTilePointerUp(product.id, e)}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        rotateTileBy(product.id, 180);
                      }}
                      aria-label={`Rotate ${product.name} card left to right`}
                      title="Rotate card"
                      className="sk-tile-spin"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>

                    <div
                      className="sk-tile-card"
                      data-dragging={isDragging ? '' : undefined}
                      style={{
                        transform: `rotateY(${tileRot.toFixed(1)}deg)`,
                        '--spin-delay': `${tileIdx * 45}ms`,
                      }}
                    >
                      {wallIdx !== -1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (suppressTileClickRef.current) return;
                            inspectPieceOnWall(wallIdx);
                          }}
                          className={cn(
                            'sk-tile-face sk-tile-face--front text-left',
                            showingBack ? 'pointer-events-none' : 'pointer-events-auto'
                          )}
                          tabIndex={showingBack ? -1 : 0}
                          aria-label={`Inspect ${product.name} on the arch wall`}
                        >
                          <img
                            src={product.images?.[0]}
                            alt={product.name}
                            loading="lazy"
                            draggable={false}
                          />
                          {product.discountPercent > 0 && (
                            <span className="absolute left-3 top-3 rounded-full bg-tangerine px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
                              -{product.discountPercent}%
                            </span>
                          )}
                          <span className="sk-tile-see">Inspect on Wall</span>
                        </button>
                      ) : (
                        <div
                          className={cn(
                            'sk-tile-face sk-tile-face--front',
                            showingBack ? 'pointer-events-none' : 'pointer-events-auto'
                          )}
                        >
                          <Link
                            to={`/products/${product.id}`}
                            onClick={(e) => {
                              if (suppressTileClickRef.current) e.preventDefault();
                            }}
                            className="block h-full w-full"
                            tabIndex={showingBack ? -1 : 0}
                            aria-label={`View ${product.name}`}
                          >
                            <img
                              src={product.images?.[0]}
                              alt={product.name}
                              loading="lazy"
                              draggable={false}
                            />
                            {product.discountPercent > 0 && (
                              <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-tangerine px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
                                -{product.discountPercent}%
                              </span>
                            )}
                          </Link>

                          <button
                            type="button"
                            disabled={isOut}
                            tabIndex={showingBack ? -1 : 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (suppressTileClickRef.current || isOut) return;
                              handleToggleCart(product, e.currentTarget.getBoundingClientRect());
                            }}
                            className={cn('sk-tile-see', inCart && 'is-active')}
                          >
                            {isOut ? 'Out of Stock' : inCart ? 'In Your Cart' : 'Add to Cart'}
                          </button>
                        </div>
                      )}

                      {/* Back Spec Face */}
                      <div
                        className={cn(
                          'sk-tile-face sk-tile-face--back',
                          showingBack ? 'pointer-events-auto' : 'pointer-events-none'
                        )}
                      >
                        <span className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-tangerine">
                          {product.brand}
                        </span>
                        <p
                          className="text-xs sm:text-sm font-black uppercase leading-tight text-white line-clamp-2"
                          style={{ fontFamily: 'var(--sk-display)' }}
                        >
                          {product.name}
                        </p>
                        <div className="w-full space-y-1 border-y border-white/15 py-2 text-[11px] tabular-nums">
                          <div className="flex justify-between">
                            <span className="text-white/65">China Factory</span>
                            <span className="font-bold">{formatCny(product.chinaPriceCny)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-white/65">Rate</span>
                            <span className="font-bold">1 CNY = ৳{currency.cnyToBdtRate}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-white/65">Delivery</span>
                            <span className="font-bold text-tangerine">
                              {product.estimatedDelivery}
                            </span>
                          </div>
                        </div>
                        <Link
                          to={`/products/${product.id}`}
                          className="mt-1 inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-forest hover:bg-tangerine hover:text-white transition-colors"
                        >
                          <span>Full Details</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between gap-2 pt-0.5">
                    <Link
                      to={`/products/${product.id}`}
                      className="min-w-0 truncate text-sm sm:text-base font-black uppercase tracking-tight text-forest hover:text-emeraldBrand transition-colors"
                      style={{ fontFamily: 'var(--sk-display)' }}
                    >
                      {product.name}
                    </Link>
                    <span
                      className="shrink-0 text-sm sm:text-base font-black text-emeraldBrand tabular-nums"
                      style={{ fontFamily: 'var(--sk-display)' }}
                    >
                      {formatBdt(breakdown.unitTotalBdt)}
                    </span>
                  </div>

                  <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal/55 tabular-nums">
                    {formatCny(product.chinaPriceCny)} · {product.estimatedDelivery}
                  </p>

                  <div className="mt-auto pt-1.5 flex items-center justify-start gap-2">
                    <FlipAddButton
                      inCart={inCart}
                      disabled={isOut}
                      image={product.images?.[0]}
                      idleLabel="Add to Cart"
                      activeLabel="In Your Cart"
                      onToggle={(rect) => handleToggleCart(product, rect)}
                    />
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-8 flex justify-end">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-ivory px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.16em] text-forest hover:bg-forest hover:text-white transition-colors"
            >
              <span>Browse Full Catalog ({published.length} Imports)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. THE WORKFLOW + ARCHITECTURAL STATS */}
      <section id="sk-workflow" className="sk-sec sk-sec--alt">
        <div className="container">
          <div className="sk-head">
            <div>
              <span className="sk-eyebrow">Guangzhou → Dhaka</span>
              <h2 className="sk-h2">From China mill to your door in seven days.</h2>
            </div>
            <p className="sk-lede">
              Zero surprise duty invoices or lost shipping agents. Our cross-border corridor buys,
              verifies, repacks, and delivers under one roof.
            </p>
          </div>

          <div className="sk-steps">
            {WORKFLOW_STEPS.map((step) => (
              <article key={step.n} className="sk-step">
                <div className="sk-step-img">
                  <img src={step.image} alt={step.title} loading="lazy" />
                </div>
                <span className="sk-step-n">{step.n}</span>
                <h3
                  className="mt-2.5 mb-2 text-lg sm:text-xl font-black uppercase text-forest"
                  style={{ fontFamily: 'var(--sk-display)' }}
                >
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-charcoal/75 max-w-[38ch]">{step.desc}</p>
              </article>
            ))}
          </div>

          <dl className="sk-stats">
            {[
              [`৳${currency.cnyToBdtRate}`, '1 CNY Daily Rate'],
              ['7–10 D', 'Dhaka Air Express'],
              ['14.8K+', 'Parcels Cleared'],
              ['99.2%', 'QC Pass Rate'],
            ].map(([statValue, statLabel]) => (
              <div key={statLabel}>
                <dt>{statValue}</dt>
                <dd>{statLabel}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 6. LOOKBOOK PARALLAX */}
      <section id="sk-lookbook" className="sk-sec">
        <div className="container">
          <div className="sk-look">
            <div ref={lookRef} className="sk-frame">
              <div ref={parRef} className="sk-par">
                <img
                  src="/images/hero-collection.jpg"
                  alt="Curated Hangzhou Silk, Leather & Acoustic Arrivals for Dhaka"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="sk-look-side">
              <div className="space-y-4">
                <span className="sk-eyebrow">Lookbook · Custom Sourcing</span>
                <h2 className="sk-h2 sk-h2--sm">Shop China directly.</h2>
                <p className="sk-lede sk-lede--left">
                  Looking for an item on 1688, Taobao, Tmall, or JD.com? Send any product link to
                  our sourcing desk for an exact Dhaka landed price.
                </p>

                <Link
                  to="/request-product"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-forest px-5 text-xs font-extrabold uppercase tracking-[0.16em] text-white hover:bg-emeraldBrand transition-colors"
                >
                  <span>Request Any Product</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="sk-ollie">
                <img
                  src="/images/trench-blazer.jpg"
                  alt="Bamboo-Linen Tailored Trench & Apparel"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ABOUT */}
      <section id="sk-about" className="sk-sec sk-sec--alt">
        <div className="container">
          <div className="sk-about">
            <div className="sk-about-img">
              <img
                src="/images/ceramic-teaset.jpg"
                alt="Jingdezhen Celadon Porcelain from Luxe & Loom"
                loading="lazy"
              />
            </div>

            <div className="space-y-5">
              <span className="sk-eyebrow">About · {BRAND.name}</span>
              <h2 className="sk-h2 sk-h2--sm">Guangzhou QC Precision. Banani Warmth.</h2>
              <p className="sk-lede sk-lede--left">
                Luxe &amp; Loom is Bangladesh&apos;s international China import storefront built for
                complete price honesty — every item shows factory CNY, daily BDT conversion, air
                express shipping, and customs-cleared delivery upfront.
              </p>

              <a
                href={`mailto:${BRAND.email}`}
                className="inline-flex items-center gap-2 border-b-2 border-tangerine pb-1 text-sm sm:text-base font-bold text-forest hover:text-emeraldBrand transition-colors"
              >
                <span>{BRAND.email}</span>
                <span aria-hidden="true">→</span>
              </a>

              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-charcoal/50 pt-1">
                Serving Dhaka · Chattogram · Sylhet · Rajshahi
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
