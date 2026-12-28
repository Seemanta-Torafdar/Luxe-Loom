import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ShowcaseContext = createContext(null);

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const prefersReduced = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export function scrollPageToTop(ms = 650) {
  return new Promise((resolve) => {
    const y0 = typeof window !== 'undefined' ? window.scrollY : 0;
    if (y0 <= 2 || ms <= 0 || prefersReduced()) {
      window.scrollTo(0, 0);
      resolve();
      return;
    }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      window.scrollTo(0, y0 * (1 - easeInOut(p)));
      if (p < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

export function ShowcaseProvider({ children }) {
  const [view, setView] = useState('wall'); // 'wall' | 'counter'
  const [panCount, setPanCount] = useState(0);
  const [counterLive, setCounterLive] = useState(false);
  const [openDrawerSignal, setOpenDrawerSignal] = useState(0);
  const [closeWallSignal, setCloseWallSignal] = useState(0);
  const [focusWallSignal, setFocusWallSignal] = useState(null);
  const [toastItem, setToastItem] = useState(null);
  const [ambientTint, setAmbientTint] = useState(null);
  const busyRef = useRef(false);
  const viewRef = useRef('wall');
  const timerIds = useRef([]);

  const wait = (ms) =>
    new Promise((res) => {
      const id = window.setTimeout(res, prefersReduced() ? 0 : ms);
      timerIds.current.push(id);
    });

  const openCounter = useCallback(async () => {
    if (busyRef.current || viewRef.current === 'counter') return;
    busyRef.current = true;
    setToastItem(null);
    setCloseWallSignal((n) => n + 1);
    await Promise.all([window.scrollY > 2 ? scrollPageToTop(620) : Promise.resolve(), wait(420)]);
    setCounterLive(false);
    setPanCount((p) => p + 1);
    viewRef.current = 'counter';
    setView('counter');
    await wait(780);
    setCounterLive(true);
    await wait(450);
    busyRef.current = false;
  }, []);

  const closeCounter = useCallback(async () => {
    if (busyRef.current || viewRef.current !== 'counter') return;
    busyRef.current = true;
    setPanCount((p) => p + 1);
    viewRef.current = 'wall';
    setView('wall');
    await wait(1180);
    setCounterLive(false);
    busyRef.current = false;
  }, []);

  const openCounterCheckout = useCallback(async () => {
    setToastItem(null);
    if (viewRef.current !== 'counter') {
      await openCounter();
      await wait(550);
    }
    setOpenDrawerSignal((n) => n + 1);
  }, [openCounter]);

  const inspectPieceOnWall = useCallback(
    async (index) => {
      if (viewRef.current === 'counter') {
        await closeCounter();
      }
      await scrollPageToTop(700);
      setFocusWallSignal({ index, n: Date.now() });
    },
    [closeCounter]
  );

  /**
   * Launches a tiny product thumbnail flying from `fromRect` up into the header counter/cart pill.
   */
  const flyProductToCart = useCallback((product, fromRect) => {
    const triggerToast = () => setToastItem({ product, id: Date.now() });
    if (prefersReduced() || !fromRect) {
      triggerToast();
      return;
    }
    const targetEl = document.querySelector('.ll-cart-target');
    const toRect = targetEl?.getBoundingClientRect();
    if (!toRect) {
      triggerToast();
      return;
    }

    const fly = document.createElement('img');
    fly.src = product.images?.[0] || '/images/silk-scarf.jpg';
    fly.alt = '';
    fly.className = 'll-fly-thumb';
    document.body.appendChild(fly);

    const x0 = fromRect.left + fromRect.width / 2;
    const y0 = fromRect.top + fromRect.height / 2;
    const x1 = toRect.left + toRect.width / 2;
    const y1 = toRect.top + toRect.height / 2;
    const lift = Math.min(y0, y1) - 140;

    const at = (x, y, r, s) =>
      `translate(${(x - 18).toFixed(1)}px, ${(y - 24).toFixed(1)}px) rotate(${r}deg) scale(${s})`;

    const anim = fly.animate(
      [
        { transform: at(x0, y0, -12, 1.15), opacity: 0.2 },
        { offset: 0.14, opacity: 1 },
        { offset: 0.56, transform: at(x0 + (x1 - x0) * 0.55, lift, 220, 0.95) },
        { transform: at(x1, y1, 360, 0.35), opacity: 0.3 },
      ],
      { duration: 760, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' }
    );
    anim.onfinish = () => {
      fly.remove();
      triggerToast();
    };
  }, []);

  const dismissToast = useCallback(() => setToastItem(null), []);

  return (
    <ShowcaseContext.Provider
      value={{
        view,
        panCount,
        counterLive,
        openDrawerSignal,
        closeWallSignal,
        focusWallSignal,
        toastItem,
        ambientTint,
        setAmbientTint,
        openCounter,
        closeCounter,
        openCounterCheckout,
        inspectPieceOnWall,
        flyProductToCart,
        dismissToast,
      }}
    >
      {children}
    </ShowcaseContext.Provider>
  );
}

export function useShowcase() {
  const ctx = useContext(ShowcaseContext);
  if (!ctx) throw new Error('useShowcase must be used inside ShowcaseProvider');
  return ctx;
}
