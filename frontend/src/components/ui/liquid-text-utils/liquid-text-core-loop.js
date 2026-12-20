import { useEffect, useRef } from 'react';

export function useVisibleLoop(ref, frameCallback, { enabled = true } = {}) {
  const cbRef = useRef(frameCallback);
  cbRef.current = frameCallback;

  useEffect(() => {
    if (!enabled) return undefined;
    const el = ref.current;
    let visible = true;
    let raf = 0;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (visible && !document.hidden) {
        cbRef.current?.(dt);
      }
      if (visible) {
        raf = requestAnimationFrame(tick);
      }
    };

    let io = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const isIn = entries.some((entry) => entry.isIntersecting);
          if (isIn && !visible) {
            visible = true;
            last = performance.now();
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(tick);
          } else if (!isIn) {
            visible = false;
            cancelAnimationFrame(raf);
          }
        },
        { threshold: 0.01 }
      );
      io.observe(el);
    }

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [ref, enabled]);
}
