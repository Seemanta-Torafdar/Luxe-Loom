import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, RotateCcw, RotateCw } from 'lucide-react';
import { useCart, useStore } from '@/hooks';
import { useShowcase } from '@/context/ShowcaseContext';
import { FlipAddButton } from '@/components/home/FlipAddButton';
import { SplitFlapCounter } from '@/components/home/SplitFlapCounter';
import { LiquidText } from '@/components/ui/liquid-text';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';

const WALL_POSITIONS = [-30, -15, 0, 15, 30];
const PIECE_W = 11.2;
const PIECE_H = 19.2;

/**
 * Interactive Two-Stage Gallery Hero:
 * Stage 1 ("wall"): Recessed limestone arch wall with curated China import pieces on brass mounts.
 *   Every card rotates smoothly left-to-right in 3D via pointer/touch drag, continuous subtle turn,
 *   or one-click spin controls, while carousel arrows cycle through all published imports.
 * Stage 2 ("counter"): Camera tilts down 3D-style to the fluted walnut checkout counter.
 */
export function SlabShowcaseHero({ height = '100svh' }) {
  const { products, currency } = useStore();
  const { items, totals, addToCart, removeFromCart } = useCart();
  const {
    view,
    panCount,
    counterLive,
    openDrawerSignal,
    closeWallSignal,
    focusWallSignal,
    toastItem,
    openCounter,
    closeCounter,
    openCounterCheckout,
    flyProductToCart,
    dismissToast,
  } = useShowcase();

  const published = useMemo(() => products.filter((p) => p.isPublished), [products]);
  const [carouselOffset, setCarouselOffset] = useState(0);

  const wallPieces = useMemo(() => {
    if (!published.length) return [];
    const slotCount = Math.min(5, published.length);
    return Array.from({ length: slotCount }, (_, slotIdx) => {
      const prodIdx = (carouselOffset + slotIdx) % published.length;
      const p = published[prodIdx];
      return {
        ...p,
        wallX: WALL_POSITIONS[slotIdx] ?? 0,
      };
    });
  }, [published, carouselOffset]);

  const [selectedIdx, setSelectedIdx] = useState(null);
  const [cardIdx, setCardIdx] = useState(0);
  const [cardOpen, setCardOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cardAngles, setCardAngles] = useState({});
  const [draggingId, setDraggingId] = useState(null);

  const timerRef = useRef(0);
  const pieceRefs = useRef([]);
  const wallSlotRef = useRef(null);
  const counterSlotRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const bgSwipeRef = useRef(null);

  const waitTime = (ms) =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : ms;

  const focusPiece = (idx) => {
    if (idx === selectedIdx && cardOpen) return;
    window.clearTimeout(timerRef.current);
    const openNext = () => {
      setSelectedIdx(idx);
      setCardIdx(idx);
      setCardOpen(true);
    };
    if (cardOpen) {
      setCardOpen(false);
      timerRef.current = window.setTimeout(openNext, waitTime(260));
    } else {
      openNext();
    }
  };

  const closeFocus = () => {
    if (selectedIdx === null) return;
    window.clearTimeout(timerRef.current);
    const prevIdx = selectedIdx;
    setCardOpen(false);
    timerRef.current = window.setTimeout(() => {
      setSelectedIdx(null);
      pieceRefs.current[prevIdx]?.focus?.({ preventScroll: true });
    }, waitTime(240));
  };

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  // Respond to external wall close / focus signals
  useEffect(() => {
    if (closeWallSignal > 0) closeFocus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closeWallSignal]);

  useEffect(() => {
    if (focusWallSignal) {
      setCarouselOffset(0);
      focusPiece(focusWallSignal.index);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusWallSignal]);

  // Escape closes focused piece card or counter view
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (view === 'counter' && !drawerOpen) closeCounter();
      else if (view === 'wall' && selectedIdx !== null) closeFocus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, drawerOpen, selectedIdx, closeCounter]);

  // Keep inactive stage non-focusable so keyboard Tab stays within active camera view
  useEffect(() => {
    if (wallSlotRef.current) wallSlotRef.current.inert = view === 'counter';
    if (counterSlotRef.current) counterSlotRef.current.inert = view !== 'counter';
  }, [view]);

  // Auto-hide floating wall toast
  useEffect(() => {
    if (!toastItem) return;
    const t = window.setTimeout(dismissToast, 4200);
    return () => window.clearTimeout(t);
  }, [toastItem, dismissToast]);

  const activePiece = wallPieces[cardIdx] || wallPieces[0];
  const isPieceInCart = (productId) => items.some((i) => i.productId === productId);

  const rotatePieceBy = (productId, deltaDeg) => {
    setCardAngles((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + deltaDeg,
    }));
  };

  const shiftCarousel = (delta) => {
    if (!published.length) return;
    setCarouselOffset((prev) => (prev + delta + published.length) % published.length);
  };

  // Drag-to-rotate left/right directly on any card
  const handleCardPointerDown = (piece, e) => {
    if (e.button && e.button !== 0) return;
    dragRef.current = {
      id: piece.id,
      startX: e.clientX,
      startAngle: cardAngles[piece.id] || 0,
      dragged: false,
      pointerId: e.pointerId,
    };
  };

  const handleCardPointerMove = (piece, e) => {
    const state = dragRef.current;
    if (!state || state.id !== piece.id) return;
    const dx = e.clientX - state.startX;
    if (!state.dragged && Math.abs(dx) > 6) {
      state.dragged = true;
      setDraggingId(piece.id);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (state.dragged) {
      setCardAngles((prev) => ({
        ...prev,
        [piece.id]: state.startAngle + dx * 1.15,
      }));
    }
  };

  const handleCardPointerUp = (piece, e) => {
    const state = dragRef.current;
    if (!state || state.id !== piece.id) return;
    const wasDragged = state.dragged;
    dragRef.current = null;
    setDraggingId(null);
    e.currentTarget.releasePointerCapture?.(state.pointerId);
    if (wasDragged) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 90);
      setCardAngles((prev) => {
        const cur = prev[piece.id] || 0;
        return { ...prev, [piece.id]: Math.round(cur / 180) * 180 };
      });
    }
  };

  // Swipe left/right on empty wall background to rotate product lineup across slots
  const handleScenePointerDown = (e) => {
    if (selectedIdx !== null) return;
    bgSwipeRef.current = { startX: e.clientX };
  };

  const handleScenePointerUp = (e) => {
    const bg = bgSwipeRef.current;
    bgSwipeRef.current = null;
    if (!bg || selectedIdx !== null) return;
    const dx = e.clientX - bg.startX;
    if (Math.abs(dx) > 48) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
      shiftCarousel(dx < 0 ? 1 : -1);
    }
  };

  const handleToggleCartPiece = (piece, fromRect) => {
    const existingItem = items.find((i) => i.productId === piece.id);
    if (existingItem) {
      removeFromCart(existingItem.key);
      return;
    }
    addToCart(piece, {
      size: piece.sizes?.[0],
      color: piece.colors?.[0]?.name,
      quantity: 1,
    });
    flyProductToCart(piece, fromRect);
  };

  const pricing = activePiece
    ? calculateImportBreakdown({
        chinaPriceCny: activePiece.chinaPriceCny,
        exchangeRate: currency.cnyToBdtRate,
        shippingBdt: activePiece.shippingBdt,
        serviceChargeBdt: activePiece.serviceChargeBdt,
        quantity: 1,
      })
    : null;

  const camClass = panCount ? (panCount % 2 ? ' sk-cam--a' : ' sk-cam--b') : '';

  return (
    <>
      {/* Flying-thumbnail notification toast */}
      <div
        className={`sk-toast ${toastItem && view !== 'counter' ? 'sk-toast--in' : ''}`}
        role="status"
        aria-hidden={!toastItem}
      >
        {toastItem && (
          <>
            <span className="sk-toast-thumb">
              <img src={toastItem.product.images?.[0]} alt="" />
            </span>
            <span className="sk-toast-text">
              <b>{toastItem.product.name} added</b>
              <small>
                {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} ·{' '}
                {formatBdt(totals.grandTotalBdt)}
              </small>
            </span>
            <button
              type="button"
              onClick={openCounterCheckout}
              tabIndex={toastItem ? 0 : -1}
              className="sk-toast-go"
            >
              Counter →
            </button>
          </>
        )}
      </div>

      {/* Main 100svh Architectural Room + Camera Rig */}
      <section
        className={`sk-hero sk-hero--${view}`}
        style={{ height, minHeight: '640px' }}
        aria-label="Luxe & Loom Interactive Showroom"
      >
        <div className={`sk-cam${camClass}`}>
          <div className="sk-world">
            {/* STAGE 1: THE ARCH DISPLAY WALL */}
            <div
              ref={wallSlotRef}
              className="sk-slot sk-slot--wall"
              aria-hidden={view === 'counter'}
            >
              <div
                className="skr-root"
                data-on={selectedIdx !== null ? '' : undefined}
              >
                {/* Zoomable Plaster Scene */}
                <div
                  className="skr-scene"
                  data-on={selectedIdx !== null ? '' : undefined}
                  style={{
                    '--skr-cx': selectedIdx === null ? 0 : wallPieces[selectedIdx]?.wallX ?? 0,
                  }}
                  onPointerDown={handleScenePointerDown}
                  onPointerUp={handleScenePointerUp}
                  onClick={() => {
                    if (suppressClickRef.current) return;
                    closeFocus();
                  }}
                >
                  {/* Sculpted Plaster Wall Arch */}
                  <div
                    className="skr-at skr-arch"
                    style={{ '--x': 0, '--y': -30, '--w': 80, '--h': 76 }}
                  />

                  {/* Subtle Architectural Origin Watermark behind pieces */}
                  <div
                    className="skr-at skr-mark flex items-center justify-center"
                    style={{ '--x': 0, '--y': -2.5, '--w': 66, '--h': 26 }}
                  >
                    <svg
                      viewBox="0 0 1200 420"
                      className="w-full h-full opacity-[0.11]"
                      aria-hidden="true"
                    >
                      <text
                        x="600"
                        y="175"
                        textAnchor="middle"
                        fill="#183D35"
                        fontFamily="'Archivo Black', 'Arial Black', sans-serif"
                        fontSize="118"
                        fontWeight="900"
                        letterSpacing="-3"
                      >
                        DISCOVER CHINA
                      </text>
                      <text
                        x="600"
                        y="260"
                        textAnchor="middle"
                        fill="#0F5C45"
                        fontFamily="'Archivo Black', 'Arial Black', sans-serif"
                        fontSize="52"
                        fontWeight="900"
                        letterSpacing="10"
                      >
                        SHOP IN BANGLADESH
                      </text>
                    </svg>
                  </div>

                  {/* 5 Curated Gallery Capsules Hung on Brass Rods (Rotatable Left <-> Right) */}
                  {wallPieces.map((piece, idx) => {
                    const pBreakdown = calculateImportBreakdown({
                      chinaPriceCny: piece.chinaPriceCny,
                      exchangeRate: currency.cnyToBdtRate,
                      shippingBdt: piece.shippingBdt,
                      serviceChargeBdt: piece.serviceChargeBdt,
                      quantity: 1,
                    });
                    const rotY = cardAngles[piece.id] || 0;
                    const isDragging = draggingId === piece.id;

                    return (
                      <button
                        key={piece.id}
                        ref={(el) => {
                          pieceRefs.current[idx] = el;
                        }}
                        type="button"
                        className="skr-at skr-board"
                        data-sel={selectedIdx === idx ? '' : undefined}
                        style={{
                          '--x': piece.wallX,
                          '--y': -3,
                          '--w': PIECE_W,
                          '--h': PIECE_H,
                          '--idx': idx,
                          '--spin-delay': `${idx * 55}ms`,
                          animationDelay: `${0.08 + idx * 0.07}s`,
                        }}
                        aria-label={`${piece.name}, ${formatBdt(pBreakdown.unitTotalBdt)} — drag left or right to rotate, click to inspect`}
                        aria-expanded={selectedIdx === idx}
                        onPointerDown={(e) => handleCardPointerDown(piece, e)}
                        onPointerMove={(e) => handleCardPointerMove(piece, e)}
                        onPointerUp={(e) => handleCardPointerUp(piece, e)}
                        onPointerCancel={(e) => handleCardPointerUp(piece, e)}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (suppressClickRef.current) return;
                          focusPiece(idx);
                        }}
                      >
                        <span className="skr-shade" />
                        <span className="skr-sway">
                          <span
                            className="skr-rotator"
                            data-dragging={isDragging ? '' : undefined}
                            style={{ transform: `rotateY(${rotY.toFixed(1)}deg)` }}
                          >
                            <span className="skr-ambient">
                              {/* Front Face */}
                              <span className="skr-frame skr-frame--front">
                                <img src={piece.images?.[0]} alt={piece.name} draggable={false} />
                                <span className="skr-tagpill">
                                  {formatBdt(pBreakdown.unitTotalBdt)}
                                </span>
                              </span>

                              {/* Back Spec Face (Revealed on 180deg Left/Right Rotation) */}
                              <span className="skr-frame skr-frame--back" aria-hidden="true">
                                <span className="skr-back-brand">{piece.brand}</span>
                                <span className="skr-back-title">{piece.name}</span>
                                <span className="skr-back-price">
                                  {formatBdt(pBreakdown.unitTotalBdt)}
                                </span>
                                <span className="skr-back-meta">
                                  {formatCny(piece.chinaPriceCny)} · {piece.estimatedDelivery}
                                </span>
                              </span>
                            </span>
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Right-Aligned Previous / Next Pill Under the Cards */}
                <div className="skr-controls" role="group" aria-label="Previous and Next Cards">
                  <button
                    type="button"
                    onClick={() => shiftCarousel(-1)}
                    aria-label="Previous cards"
                    className="skr-ctrl-btn"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => shiftCarousel(1)}
                    aria-label="Next cards"
                    className="skr-ctrl-btn skr-ctrl-btn--accent"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Large Website Name in the Open Lower Hero Band */}
                <div className="skr-brand-stage">
                  <LiquidText
                    text="LUXE & LOOM"
                    tone="light"
                    color="#0F5C45"
                    opacity={0.56}
                    highlight="#ffffff"
                    accentColor="#F28C28"
                    fontSize={132}
                    fontWeight={900}
                    fontFamily="'Archivo Black', sans-serif"
                    ariaLabel="Luxe & Loom"
                    className="w-full"
                  />
                </div>

                {/* Frosted Glass Spec & Landed Pricing Card */}
                <div
                  className="skr-card"
                  data-open={cardOpen ? '' : undefined}
                  role="dialog"
                  aria-label={activePiece ? activePiece.name : 'Import Piece Details'}
                  aria-hidden={!cardOpen}
                >
                  {activePiece && pricing && (
                    <div key={activePiece.id}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="skr-eyebrow skr-st" style={{ '--i': 0 }}>
                          {activePiece.brand} · {activePiece.marketplace}
                        </p>
                        <div className="inline-flex items-center gap-1 skr-st" style={{ '--i': 0 }}>
                          <button
                            type="button"
                            onClick={() => rotatePieceBy(activePiece.id, -180)}
                            aria-label="Rotate piece left"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-forest/15 bg-white/80 text-forest hover:bg-forest hover:text-white transition-colors"
                            title="Rotate Left"
                          >
                            <RotateCcw className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => rotatePieceBy(activePiece.id, 180)}
                            aria-label="Rotate piece right"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-forest/15 bg-white/80 text-forest hover:bg-forest hover:text-white transition-colors"
                            title="Rotate Right"
                          >
                            <RotateCw className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <h2 className="skr-name skr-st" style={{ '--i': 1 }}>
                        {activePiece.name}
                      </h2>
                      <p className="skr-tag skr-st" style={{ '--i': 2 }}>
                        {activePiece.description}
                      </p>

                      <dl className="skr-specs skr-st" style={{ '--i': 3 }}>
                        <div style={{ display: 'contents' }}>
                          <dt>China Price</dt>
                          <dd className="tabular-nums">
                            {formatCny(activePiece.chinaPriceCny)} (1 CNY = ৳
                            {currency.cnyToBdtRate})
                          </dd>
                        </div>
                        <div style={{ display: 'contents' }}>
                          <dt>Converted</dt>
                          <dd className="tabular-nums">{formatBdt(pricing.unitConvertedBdt)}</dd>
                        </div>
                        <div style={{ display: 'contents' }}>
                          <dt>Ship + Fee</dt>
                          <dd className="tabular-nums">
                            {formatBdt(pricing.unitShippingBdt)} +{' '}
                            {formatBdt(pricing.unitServiceChargeBdt)}
                          </dd>
                        </div>
                        <div style={{ display: 'contents' }}>
                          <dt>Delivery</dt>
                          <dd>{activePiece.estimatedDelivery}</dd>
                        </div>
                      </dl>

                      <div className="skr-buy skr-st" style={{ '--i': 4 }}>
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-widest text-charcoal/55">
                            Total Landed BDT
                          </span>
                          <span className="skr-price">{formatBdt(pricing.unitTotalBdt)}</span>
                        </div>

                        <FlipAddButton
                          inCart={isPieceInCart(activePiece.id)}
                          image={activePiece.images?.[0]}
                          idleLabel="Add to Cart"
                          activeLabel="In Your Cart"
                          onToggle={(rect) => handleToggleCartPiece(activePiece, rect)}
                        />
                      </div>

                      <div
                        className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-forest/10 pt-3 skr-st"
                        style={{ '--i': 5 }}
                      >
                        <button
                          type="button"
                          onClick={closeFocus}
                          className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-charcoal/60 hover:text-forest transition-colors"
                        >
                          ← Back to Wall
                        </button>

                        <div className="flex items-center gap-3">
                          <Link
                            to={`/products/${activePiece.id}`}
                            className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-emeraldBrand hover:text-tangerine transition-colors"
                          >
                            Full Specs →
                          </Link>
                          <button
                            type="button"
                            onClick={openCounter}
                            className="rounded-full bg-tangerine px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white hover:brightness-105 transition"
                          >
                            Counter ({totals.itemCount})
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* STAGE 2: 3D TILT DOWN TO FLUTED CHECKOUT COUNTER */}
            <div
              ref={counterSlotRef}
              className="sk-slot sk-slot--counter"
              aria-hidden={view !== 'counter'}
            >
              <SplitFlapCounter
                live={counterLive}
                openSignal={openDrawerSignal}
                onDrawerChange={setDrawerOpen}
                onBackToWall={closeCounter}
              />
            </div>
          </div>
        </div>

        {/* Counter Top Controls overlay */}
        <div className="sk-chead">
          <button
            type="button"
            className="sk-back"
            onClick={closeCounter}
            tabIndex={view === 'counter' ? 0 : -1}
          >
            ← Back to Wall
          </button>

          {totals.itemCount > 0 ? (
            <button
              type="button"
              className={`sk-go ${drawerOpen ? 'sk-go--off' : ''}`}
              onClick={openCounterCheckout}
              tabIndex={view === 'counter' && !drawerOpen ? 0 : -1}
            >
              <span className="hidden sm:inline tabular-nums">
                {totals.itemCount} {totals.itemCount === 1 ? 'Piece' : 'Pieces'} ·{' '}
                {formatBdt(totals.grandTotalBdt)}
              </span>
              <b>Open Drawer →</b>
            </button>
          ) : (
            <span className="sk-chead-note">Add an import piece from the wall</span>
          )}
        </div>
      </section>
    </>
  );
}
