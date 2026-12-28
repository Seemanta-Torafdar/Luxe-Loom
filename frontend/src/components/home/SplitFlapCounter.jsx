import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useCart, useStore, useToast } from '@/hooks';
import { FlipAddButton } from '@/components/home/FlipAddButton';
import { formatBdt } from '@/utils/currency';

const LEFT_CHARS = 11;
const RIGHT_CHARS = 8;
const ROWS = 5;
const GLYPHS = 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789৳X';

const prefersReduced = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

function SplitFlapCell({ ch, delay }) {
  const [char, setChar] = useState(' ');
  const [flipTick, setFlipTick] = useState(0);
  const currentRef = useRef(' ');

  useEffect(() => {
    if (ch === currentRef.current) return;
    const set = (nextChar) => {
      currentRef.current = nextChar;
      setChar(nextChar);
      setFlipTick((v) => v + 1);
    };
    if (prefersReduced()) {
      set(ch);
      return;
    }
    const ids = [];
    let step = 0;
    const steps = 2 + Math.floor(Math.random() * 3);
    const tick = () => {
      step++;
      if (step > steps) {
        set(ch);
        return;
      }
      set(GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
      ids.push(window.setTimeout(tick, 48));
    };
    ids.push(window.setTimeout(tick, delay));
    return () => ids.forEach(clearTimeout);
  }, [ch, delay]);

  return (
    <span className="skc-cell">
      <i key={flipTick}>{char === ' ' ? '\u00A0' : char}</i>
    </span>
  );
}

function FlapRow({ text, delay }) {
  return (
    <span className="skc-flaps">
      {text.split('').map((ch, idx) => (
        <SplitFlapCell key={idx} ch={ch} delay={delay + idx * 24} />
      ))}
    </span>
  );
}

function formatLineRow(name, qty, lineTotalBdt) {
  const cleanName = (name || 'ITEM')
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .trim()
    .toUpperCase();
  const qtySuffix = qty > 1 ? `X${qty}` : '';
  const left = cleanName.slice(0, 8).padEnd(9, ' ') + qtySuffix.padEnd(2, ' ');
  const right = `৳${Math.round(lineTotalBdt)}`.slice(-RIGHT_CHARS).padStart(RIGHT_CHARS, ' ');
  return { left, right };
}

function formatPairRow(leftText, rightText) {
  return {
    left: leftText.toUpperCase().slice(0, LEFT_CHARS).padEnd(LEFT_CHARS, ' '),
    right: rightText.toUpperCase().slice(-RIGHT_CHARS).padStart(RIGHT_CHARS, ' '),
  };
}

export function SplitFlapCounter({
  live = true,
  openSignal = 0,
  onDrawerChange,
  onBackToWall,
}) {
  const { items, totals, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();
  const { createOrder } = useStore();
  const { showToast } = useToast();

  const [mounted, setMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [paidFlag, setPaidFlag] = useState(false);
  const [badFields, setBadFields] = useState([]);
  const [ghosts, setGhosts] = useState([]);
  const [details, setDetails] = useState({
    name: user?.name || 'Amina Rahman',
    phone: user?.phone || '+880 1712-448900',
    address: 'House 28, Road 7, Dhanmondi, Dhaka',
    paymentMethod: 'bKash Instant',
  });

  const slotsRef = useRef({});
  const timersRef = useRef([]);

  const later = (fn, ms) => {
    const id = window.setTimeout(fn, prefersReduced() ? 0 : ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 60);
    return () => {
      window.clearTimeout(id);
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && drawerOpen) setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  useEffect(() => {
    if (openSignal > 0 && items.length > 0 && !completedOrder) {
      setDrawerOpen(true);
    }
  }, [openSignal, items.length, completedOrder]);

  useEffect(() => {
    onDrawerChange?.(drawerOpen);
  }, [drawerOpen, onDrawerChange]);

  // Keep user info synced if signed in
  useEffect(() => {
    if (user?.name) {
      setDetails((prev) => ({
        ...prev,
        name: prev.name || user.name,
        phone: prev.phone || user.phone || '+880 1712-448900',
      }));
    }
  }, [user]);

  // Assign stable horizontal spots on the walnut counter
  for (const item of items) {
    if (slotsRef.current[item.key] === undefined) {
      const used = new Set(Object.values(slotsRef.current));
      let s = 0;
      while (used.has(s)) s++;
      slotsRef.current[item.key] = s;
    }
  }

  const getTiltAngle = (key, stackIdx) => {
    const code = (key || 'A').charCodeAt(0);
    return ((code * 7 + stackIdx * 11) % 13) - 6;
  };

  const handleAdjustQty = (item, nextQty) => {
    if (completedOrder) return;
    const clamped = Math.max(0, Math.min(9, nextQty));
    if (clamped < item.quantity) {
      const slot = slotsRef.current[item.key] ?? 0;
      const gone = [];
      for (let k = clamped; k < Math.min(item.quantity, 3); k++) {
        gone.push({
          key: `${item.key}-${k}-${Date.now()}`,
          slot,
          k,
          image: item.image,
          rz: getTiltAngle(item.key, k),
        });
      }
      setGhosts((g) => [...g, ...gone]);
      later(() => setGhosts((g) => g.filter((x) => !gone.includes(x))), 1700);
      if (clamped === 0) delete slotsRef.current[item.key];
    }
    updateQuantity(item.key, clamped);
  };

  const handlePlaceOrder = (_, e) => {
    e?.preventDefault?.();
    const errs = [];
    if (details.name.trim().length < 2) errs.push('name');
    if (details.phone.trim().length < 8) errs.push('phone');
    if (details.address.trim().length < 6) errs.push('address');
    setBadFields(errs);
    if (errs.length > 0) {
      showToast({
        title: 'Check Counter Form',
        description: 'Please fill in your name, Bangladesh phone number, and delivery address.',
        type: 'error',
      });
      return;
    }

    const order = createOrder({
      customerName: details.name.trim(),
      phone: details.phone.trim(),
      email: user?.email || 'guest@luxeandloom.bd',
      district: 'Dhaka',
      city: 'Dhaka',
      address: details.address.trim(),
      paymentMethod: details.paymentMethod,
      items: items.map((i) => ({
        productId: i.productId,
        name: i.name,
        variant: `${i.size} · ${i.color}`,
        quantity: i.quantity,
        unitTotalBdt: i.unitTotalBdt,
        lineTotalBdt: i.lineTotalBdt,
        image: i.image,
      })),
      totals: {
        totalChinaCny: totals.totalChinaCny,
        convertedSubtotalBdt: totals.convertedSubtotalBdt,
        shippingTotalBdt: totals.shippingTotalBdt,
        serviceTotalBdt: totals.serviceTotalBdt,
        discountBdt: totals.discountBdt,
        grandTotalBdt: totals.grandTotalBdt,
      },
    });

    setPaidFlag(true);
    later(() => setDrawerOpen(false), 900);
    later(() => {
      setCompletedOrder({
        id: order.id,
        trackingId: order.trackingId,
        total: totals.grandTotalBdt,
      });
      clearCart();
      showToast({
        title: `Order ${order.id} Confirmed`,
        description: `Tracking ${order.trackingId} is live for China sourcing.`,
        type: 'success',
      });
    }, 1250);
  };

  const handleResetCounter = () => {
    setCompletedOrder(null);
    setPaidFlag(false);
    setGhosts([]);
    slotsRef.current = {};
    onBackToWall?.();
  };

  const isBoardLive = mounted && live;
  const boardRows = [];
  if (completedOrder) {
    boardRows.push(
      formatPairRow('THANK YOU', 'BD IMPORT'),
      formatPairRow('ORDER', completedOrder.id.slice(-7)),
      formatPairRow('TRACK', completedOrder.trackingId.slice(-8)),
      formatPairRow('AIR EXPRESS', '7-10 DAYS')
    );
  } else if (isBoardLive) {
    for (const item of items.slice(0, ROWS)) {
      boardRows.push(formatLineRow(item.name, item.quantity, item.lineTotalBdt));
    }
    if (items.length === 0) {
      boardRows.push(formatPairRow('CART EMPTY', '৳0'));
    }
  }
  while (boardRows.length < ROWS) {
    boardRows.push(formatPairRow('', ''));
  }

  const shownTotal = completedOrder
    ? completedOrder.total
    : isBoardLive
    ? totals.grandTotalBdt
    : 0;
  const totalString = `৳${Math.round(shownTotal)}`
    .slice(-RIGHT_CHARS)
    .padStart(RIGHT_CHARS, ' ');

  return (
    <div className="skc-root">
      <div className="skc-scene" data-drawer={drawerOpen ? '' : undefined}>
        <div className="skc-floor" />
        <div className="skc-shadow" />

        {/* Fluted Limestone Counter Front + Brass Plaque */}
        <div className="skc-front" aria-hidden="true">
          <div className="skc-flute" />
          <div className="skc-plate">
            <b>LUXE &amp; LOOM</b>
            <span>Guangzhou · Dhaka Import Counter</span>
            <span>7–10 Day Air Express · Transparent BDT</span>
          </div>
          <div className="skc-flute" />
        </div>

        <div className="skc-lip" />

        {/* 3D Perspective Walnut Wood Countertop with Active Cart Pieces */}
        <div className="skc-top">
          {isBoardLive &&
            items.slice(0, 5).flatMap((item, idx) => {
              const stackCount = Math.min(item.quantity, 3);
              return Array.from({ length: stackCount }, (_, k) => (
                <div
                  key={`${item.key}-${k}`}
                  className="skc-piece"
                  data-in=""
                  style={{
                    '--slot': slotsRef.current[item.key] ?? idx,
                    '--k': k,
                    '--rz': `${getTiltAngle(item.key, k)}deg`,
                    '--d': `${k ? 0 : idx * 140}ms`,
                  }}
                >
                  <div className="skc-piece-in">
                    <img src={item.image} alt="" draggable={false} />
                  </div>
                  {k === stackCount - 1 && (
                    <button
                      type="button"
                      aria-label={`Remove one ${item.name}`}
                      onClick={() => handleAdjustQty(item, item.quantity - 1)}
                      disabled={Boolean(completedOrder)}
                    />
                  )}
                </div>
              ));
            })}

          {ghosts.map((g) => (
            <div
              key={g.key}
              className="skc-piece"
              data-out=""
              style={{
                '--slot': g.slot,
                '--k': g.k,
                '--rz': `${g.rz}deg`,
              }}
            >
              <div className="skc-piece-in">
                <img src={g.image} alt="" draggable={false} />
              </div>
            </div>
          ))}
        </div>

        {/* Mechanical Brass Split-Flap Dispatch Board */}
        <div className="skc-board" role="group" aria-label="Import Counter Order Board">
          <div className="flex items-center justify-between">
            <span className="skc-board-label">Guangzhou → Dhaka Dispatch</span>
            {completedOrder && (
              <Link
                to={`/track/${completedOrder.trackingId}`}
                className="text-[10px] font-bold uppercase tracking-wider text-tangerine hover:underline"
              >
                Track Live →
              </Link>
            )}
          </div>

          <div className="skc-rows">
            {boardRows.map((row, idx) => {
              const item = !completedOrder && isBoardLive ? items[idx] : undefined;
              return (
                <div className="skc-row" key={idx} data-live={item ? '' : undefined}>
                  <FlapRow text={row.left} delay={idx * 120} />
                  <span className="skc-gap" />
                  <FlapRow text={row.right} delay={idx * 120 + LEFT_CHARS * 22} />
                  <span className="skc-keys">
                    <button
                      type="button"
                      className="skc-key"
                      aria-label={item ? `Decrease ${item.name}` : 'Decrease'}
                      disabled={!item}
                      onClick={() => item && handleAdjustQty(item, item.quantity - 1)}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      className="skc-key"
                      aria-label={item ? `Increase ${item.name}` : 'Increase'}
                      disabled={!item || item.quantity >= 9}
                      onClick={() => item && handleAdjustQty(item, item.quantity + 1)}
                    >
                      +
                    </button>
                  </span>
                </div>
              );
            })}
          </div>

          <div className="skc-total">
            <span className="skc-board-label">Landed Total (BDT)</span>
            <FlapRow text={totalString} delay={ROWS * 120} />
          </div>
        </div>

        {/* Glowing Checkout / Reset Plaque */}
        <button
          type="button"
          className="skc-plaque"
          disabled={!completedOrder && items.length === 0}
          onClick={() => (completedOrder ? handleResetCounter() : setDrawerOpen((o) => !o))}
          aria-expanded={drawerOpen}
        >
          {completedOrder ? 'Back to Wall' : drawerOpen ? 'Close Drawer' : 'Checkout →'}
        </button>

        {/* Perspective Checkout Drawer */}
        <form
          className="skc-drawer"
          data-open={drawerOpen ? '' : undefined}
          aria-hidden={!drawerOpen}
          onSubmit={(e) => handlePlaceOrder(null, e)}
        >
          <div className="flex flex-col justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-emeraldBrand">
                Luxe &amp; Loom Express Counter
              </p>
              <h2
                className="mt-1 text-2xl sm:text-3xl font-black uppercase leading-none text-forest"
                style={{ fontFamily: 'var(--sk-display)' }}
              >
                BD Checkout
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-charcoal/75 leading-relaxed">
                Air Express 7–10 days from Guangzhou QC hub straight to Bangladesh. Zero surprise customs.
              </p>
              <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.14em] text-forest tabular-nums">
                {totals.itemCount} {totals.itemCount === 1 ? 'Piece' : 'Pieces'} ·{' '}
                {formatBdt(totals.grandTotalBdt)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                tabIndex={drawerOpen ? 0 : -1}
                onClick={() => setDrawerOpen(false)}
                className="text-[10.5px] font-extrabold uppercase tracking-[0.2em] text-charcoal/60 hover:text-forest transition-colors"
              >
                ← Back to Counter
              </button>
              <Link
                to="/checkout"
                tabIndex={drawerOpen ? 0 : -1}
                className="text-[10.5px] font-extrabold uppercase tracking-[0.2em] text-emeraldBrand hover:text-tangerine transition-colors"
              >
                Full Checkout Page →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
            <label className="skc-field" data-bad={badFields.includes('name') ? '' : undefined}>
              <span>Recipient Name</span>
              <input
                value={details.name}
                placeholder="Your full name"
                tabIndex={drawerOpen ? 0 : -1}
                onChange={(e) => {
                  setDetails((d) => ({ ...d, name: e.target.value }));
                  setBadFields((b) => b.filter((x) => x !== 'name'));
                }}
              />
            </label>

            <label className="skc-field" data-bad={badFields.includes('phone') ? '' : undefined}>
              <span>BD Mobile Number</span>
              <input
                value={details.phone}
                placeholder="+880 17XX-XXXXXX"
                tabIndex={drawerOpen ? 0 : -1}
                onChange={(e) => {
                  setDetails((d) => ({ ...d, phone: e.target.value }));
                  setBadFields((b) => b.filter((x) => x !== 'phone'));
                }}
              />
            </label>

            <label
              className="skc-field sm:col-span-2"
              data-bad={badFields.includes('address') ? '' : undefined}
            >
              <span>Bangladesh Delivery Address</span>
              <input
                value={details.address}
                placeholder="House, Road, Thana, District"
                tabIndex={drawerOpen ? 0 : -1}
                onChange={(e) => {
                  setDetails((d) => ({ ...d, address: e.target.value }));
                  setBadFields((b) => b.filter((x) => x !== 'address'));
                }}
              />
            </label>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap gap-1.5">
                {['bKash Instant', 'Nagad', 'Cash on Delivery'].map((pm) => {
                  const active = details.paymentMethod === pm;
                  return (
                    <button
                      key={pm}
                      type="button"
                      tabIndex={drawerOpen ? 0 : -1}
                      onClick={() => setDetails((d) => ({ ...d, paymentMethod: pm }))}
                      className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                        active
                          ? 'bg-emeraldBrand text-white border-emeraldBrand'
                          : 'bg-white/75 text-forest border-borderGray hover:border-emeraldBrand'
                      }`}
                    >
                      {pm === 'Cash on Delivery' ? 'COD Dhaka' : pm.replace(' Instant', '')}
                    </button>
                  );
                })}
              </div>

              <FlipAddButton
                type="submit"
                inCart={paidFlag}
                idleLabel={`Confirm ${formatBdt(totals.grandTotalBdt)}`}
                activeLabel="Order Confirmed"
                image={items[0]?.image || '/images/silk-scarf.jpg'}
                variant="dark"
                onToggle={handlePlaceOrder}
                className="w-[11.25rem]"
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
