import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  Link2,
  RotateCcw,
  RotateCw,
  Sparkles,
  Star,
} from 'lucide-react';
import { useCart, useStore, useToast } from '@/hooks';
import { useShowcase } from '@/context/ShowcaseContext';
import { HeroBanner } from '@/components/layout/HeroBanner';
import { FlipAddButton } from '@/components/home/FlipAddButton';
import { MarketplaceTicker } from '@/components/home/MarketplaceTicker';
import { SmartImportCalculator } from '@/components/home/SmartImportCalculator';
import { LogisticsCorridorSection } from '@/components/home/LogisticsCorridorSection';
import { CategoryCard } from '@/components/categories/CategoryCard';
import { RevealSection } from '@/components/common/MotionPrimitives';
import { BRAND } from '@/constants/brand';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';
import { cn } from '@/utils/cn';

const LINEUP_TABS = [
  { id: 'all', label: 'Featured Lineup' },
  {
    id: 'fashion',
    label: 'Silk & Leather',
    categoryIds: ['cat-silk-apparel', 'cat-leather-bags'],
  },
  {
    id: 'tech',
    label: 'Tech & Beauty',
    categoryIds: ['cat-audio-tech', 'cat-beauty-wellness'],
  },
  {
    id: 'home',
    label: 'Ceramics & Home',
    categoryIds: ['cat-home-ceramics', 'cat-coffee-living'],
  },
  { id: 'offers', label: 'Special Offers' },
];

const SAMPLE_URLS = [
  { label: 'Taobao Silk Link', url: 'https://item.taobao.com/item.htm?id=784920381920' },
  { label: '1688 Wholesale Link', url: 'https://detail.1688.com/offer/762910482910.html' },
  { label: 'Tmall Flagship Link', url: 'https://detail.tmall.com/item.htm?id=791038472910' },
];

const WORKFLOW_STEPS = [
  {
    n: '01',
    title: 'Direct China Sourcing',
    image: '/images/silk-scarf.jpg',
    desc: 'Procured straight from verified Hangzhou silk mills, Shenzhen acoustic labs, Tmall flagships, and 1688 manufacturers.',
  },
  {
    n: '02',
    title: 'Guangzhou QC & Armor',
    image: '/images/logistics-banner.jpg',
    desc: 'Every parcel is unboxed, inspected under photo verification, and reinforced with double-foam export repacking before takeoff.',
  },
  {
    n: '03',
    title: 'Air Express to Dhaka',
    image: '/images/carryon-suitcase.jpg',
    desc: 'Consolidated air manifest delivers in 7–10 days with transparent customs and 10-stage live doorstep tracking across Bangladesh.',
  },
];

export function HomePage() {
  const { products, categories, reviews, currency } = useStore();
  const { items, addToCart, removeFromCart } = useCart();
  const { inspectPieceOnWall, flyProductToCart } = useShowcase();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [lineupTab, setLineupTab] = useState('all');
  const [quickUrl, setQuickUrl] = useState('');
  const [reviewCity, setReviewCity] = useState('All');
  const [copiedCode, setCopiedCode] = useState(false);
  const [tileAngles, setTileAngles] = useState({});
  const [tileDraggingId, setTileDraggingId] = useState(null);

  const lookRef = useRef(null);
  const parRef = useRef(null);
  const tileDragRef = useRef(null);
  const suppressTileClickRef = useRef(false);

  const published = useMemo(() => products.filter((p) => p.isPublished), [products]);
  const wallProductIds = useMemo(() => published.slice(0, 5).map((p) => p.id), [published]);

  const filteredLineup = useMemo(() => {
    if (lineupTab === 'offers') {
      const offers = published.filter((p) => p.isSpecialOffer);
      return (offers.length ? offers : published).slice(0, 10);
    }
    const tab = LINEUP_TABS.find((t) => t.id === lineupTab);
    if (tab?.categoryIds) {
      return published.filter((p) => tab.categoryIds.includes(p.categoryId)).slice(0, 10);
    }
    return published.slice(0, 10);
  }, [lineupTab, published]);

  const publishedReviews = reviews.filter((r) => r.status === 'Published');
  const filteredReviews =
    reviewCity === 'All'
      ? publishedReviews
      : publishedReviews.filter((r) => r.city.toLowerCase().includes(reviewCity.toLowerCase()));

  // Smooth eased parallax drift on the Lookbook hero photo (Slab template mechanic)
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

  const rotateAllLineupTiles = (deg) => {
    setTileAngles((prev) => {
      const next = { ...prev };
      filteredLineup.forEach((p) => {
        next[p.id] = (next[p.id] || 0) + deg;
      });
      return next;
    });
  };

  const handleTilePointerDown = (productId, e) => {
    if (e.target.closest('.sk-tile-spin')) return;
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

  const handleCopyCoupon = () => {
    navigator.clipboard?.writeText('LUXE10').catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
    showToast({
      title: 'Promo Code Copied: LUXE10',
      description: 'Apply at checkout for 10% off China service & consolidated freight.',
      type: 'success',
    });
  };

  const handleQuickRequest = (e) => {
    e.preventDefault();
    navigate(
      quickUrl.trim()
        ? `/request-product?url=${encodeURIComponent(quickUrl.trim())}`
        : '/request-product'
    );
  };

  return (
    <div className="sk-root pb-8">
      {/* 1. 100svh Interactive Arch Display Wall <-> 3D Split-Flap Counter */}
      <HeroBanner />

      {/* 2. High-Impact Emerald & Tangerine Marquee Ticker */}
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

      {/* 3. Compact Smart Colorful Category Hubs (Icon-based) */}
      <RevealSection className="sk-sec !pb-8 sm:!pb-10">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <span className="sk-eyebrow">Curated China Hubs · {categories.length} Departments</span>
              <h2
                className="mt-1.5 text-2xl sm:text-3xl font-black uppercase tracking-tight text-forest"
                style={{ fontFamily: 'var(--sk-display)' }}
              >
                Shop by Sourcing Hub
              </h2>
            </div>
            <Link
              to="/categories"
              className="group inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-emeraldBrand hover:text-tangerine transition-colors"
            >
              <span>All Departments</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3">
            {categories.slice(0, 7).map((cat, idx) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                index={idx}
                productCount={published.filter((p) => p.categoryId === cat.id).length}
              />
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 4. THE LINEUP — 5-Column Arched Showcase Grid with 3D Flip Buttons */}
      <section id="sk-lineup" className="sk-sec !pt-6">
        <div className="container">
          <div className="sk-head">
            <div>
              <span className="sk-eyebrow">
                The Lineup · {String(filteredLineup.length).padStart(2, '0')} Pieces
              </span>
              <h2 className="sk-h2">Curated in China. Delivered to Dhaka.</h2>
            </div>
            <div className="space-y-4">
              <p className="sk-lede">
                Every piece carries upfront China factory cost, daily CNY-to-BDT conversion, air
                express shipping, and Guangzhou QC inspection before it flies to Bangladesh.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {LINEUP_TABS.map((tab) => {
                    const active = lineupTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setLineupTab(tab.id)}
                        className={cn(
                          'rounded-full px-3.5 py-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.14em] border transition-colors',
                          active
                            ? 'bg-forest text-white border-forest'
                            : 'bg-ivory/80 text-forest/75 border-borderGray hover:border-emeraldBrand'
                        )}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="inline-flex items-center gap-1 rounded-full border border-borderGray bg-ivory/80 p-1">
                  <button
                    type="button"
                    onClick={() => rotateAllLineupTiles(-180)}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-forest hover:bg-forest hover:text-white transition-colors"
                    title="Rotate all lineup cards left"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => rotateAllLineupTiles(180)}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-forest hover:bg-forest hover:text-white transition-colors"
                    title="Rotate all lineup cards right"
                  >
                    <span>Right</span>
                    <RotateCw className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="sk-grid">
            {filteredLineup.map((product, tileIdx) => {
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
                      {/* Front Face */}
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
                        <Link
                          to={`/products/${product.id}`}
                          onClick={(e) => {
                            if (suppressTileClickRef.current) e.preventDefault();
                          }}
                          className={cn(
                            'sk-tile-face sk-tile-face--front block',
                            showingBack ? 'pointer-events-none' : 'pointer-events-auto'
                          )}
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
                            <span className="absolute left-3 top-3 rounded-full bg-tangerine px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
                              -{product.discountPercent}%
                            </span>
                          )}
                          <span className="sk-tile-see">View Details →</span>
                        </Link>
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
                    {formatCny(product.chinaPriceCny)} Factory · {product.estimatedDelivery}
                  </p>

                  <p className="text-xs leading-relaxed text-charcoal/70 line-clamp-2 min-h-[2.4em]">
                    {product.description}
                  </p>

                  <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                    <FlipAddButton
                      inCart={inCart}
                      disabled={isOut}
                      image={product.images?.[0]}
                      idleLabel="Add to Cart"
                      activeLabel="In Your Cart"
                      onToggle={(rect) => handleToggleCart(product, rect)}
                      className="w-full max-w-[11rem] h-10"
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

      {/* 5. THE WORKFLOW + BIG ARCHITECTURAL STATS */}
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

      {/* 6. SMART DIGITAL TOOLS: CNY->BDT CALCULATOR + 10-STAGE TRACKER + MARKETPLACES */}
      <section className="sk-sec space-y-12">
        <MarketplaceTicker />

        <div id="import-calculator" className="container scroll-mt-24">
          <SmartImportCalculator />
        </div>

        <div className="container">
          <LogisticsCorridorSection />
        </div>
      </section>

      {/* 7. LOOKBOOK + CUSTOM SOURCING REQUEST PARALLAX */}
      <section id="sk-lookbook" className="sk-sec sk-sec--alt">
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
                <span className="sk-eyebrow">Lookbook · Custom Sourcing Desk</span>
                <h2 className="sk-h2 sk-h2--sm">Paste any China link. We handle the rest.</h2>
                <p className="sk-lede sk-lede--left">
                  Found an item on 1688, Taobao, Tmall, or JD.com? Drop the URL below and receive an
                  exact Dhaka landed BDT quotation within 2 hours.
                </p>

                <form onSubmit={handleQuickRequest} className="space-y-2.5 pt-1">
                  <div className="relative">
                    <Link2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emeraldBrand" />
                    <input
                      type="url"
                      value={quickUrl}
                      onChange={(e) => setQuickUrl(e.target.value)}
                      placeholder="https://detail.1688.com/offer/..."
                      className="h-11 w-full rounded-xl border border-forest/20 bg-white pl-10 pr-4 text-xs sm:text-sm text-forest placeholder:text-charcoal/45 focus:border-emeraldBrand focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SAMPLE_URLS.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => setQuickUrl(s.url)}
                        className="rounded-full border border-forest/15 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-forest hover:border-tangerine hover:text-tangerine-700 transition-colors"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-forest px-5 text-xs font-extrabold uppercase tracking-[0.16em] text-white hover:bg-emeraldBrand transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-tangerine" />
                    <span>Request Exact Quote</span>
                  </button>
                </form>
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

      {/* 8. ABOUT + BANGLADESH BUYER REVIEWS + PROMO PRIVILEGE */}
      <section id="sk-about" className="sk-sec">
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
                express shipping, and customs-cleared service upfront.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCopyCoupon}
                  className="inline-flex items-center gap-2 rounded-full bg-tangerine px-4 py-2 text-xs font-extrabold uppercase tracking-[0.14em] text-white hover:brightness-105 transition"
                >
                  {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCode ? 'Copied LUXE10!' : 'Privilege Code: LUXE10'}</span>
                </button>

                <a
                  href={`mailto:${BRAND.email}`}
                  className="inline-flex items-center gap-2 border-b-2 border-tangerine pb-1 text-sm sm:text-base font-bold text-forest hover:text-emeraldBrand transition-colors"
                >
                  <span>{BRAND.email}</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>

              {/* Verified Buyer Review Selector */}
              <div className="pt-4 border-t border-borderGray space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-charcoal/60">
                    Trusted across Bangladesh ({filteredReviews.length} verified reviews)
                  </span>
                  <div className="flex items-center gap-1">
                    {['All', 'Dhaka', 'Chattogram', 'Sylhet'].map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setReviewCity(city)}
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border transition-colors',
                          reviewCity === city
                            ? 'bg-emeraldBrand text-white border-emeraldBrand'
                            : 'bg-ivory text-forest border-borderGray hover:border-emeraldBrand'
                        )}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(filteredReviews.length ? filteredReviews : publishedReviews)
                    .slice(0, 2)
                    .map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl border border-borderGray bg-ivory/60 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-forest">{rev.customer}</span>
                          <span className="inline-flex items-center gap-0.5 text-tangerine">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star key={idx} className="h-3 w-3 fill-tangerine" />
                            ))}
                          </span>
                        </div>
                        <p className="text-xs text-charcoal/80 leading-relaxed">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-emeraldBrand">
                          {rev.city} · Verified Import
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
