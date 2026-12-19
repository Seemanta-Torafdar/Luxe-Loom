import { useEffect, useRef, useState } from 'react';
import { easeOut3, makeLoaderGl, prefersReducedMotion, sizeGlCanvas, span } from './moltenEngine';

const LOADER_STORAGE_KEY = 'luxe_loom_intro_seen_v1';

/**
 * Molten Ink style liquid intro splash tuned to Deep Forest -> Tangerine -> Warm Ivory.
 * Non-blocking (pointer-events-none on backdrop) and runs once per session (~1.4s).
 */
export function MoltenLoader() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (prefersReducedMotion()) return false;
    return !window.sessionStorage.getItem(LOADER_STORAGE_KEY);
  });

  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!visible) return;
    window.sessionStorage.setItem(LOADER_STORAGE_KEY, '1');

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) {
      setVisible(false);
      return;
    }

    const lg = makeLoaderGl(canvas);
    if (!lg) {
      setVisible(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    sizeGlCanvas(canvas, wrap, dpr);

    const onResize = () => sizeGlCanvas(canvas, wrap, dpr);
    window.addEventListener('resize', onResize);

    const t0 = performance.now() / 1000;
    let raf = 0;

    const frame = () => {
      const t = performance.now() / 1000 - t0;
      if (t >= 1.55) {
        setVisible(false);
        return;
      }
      const g = lg.gl;
      if (g.isContextLost()) {
        setVisible(false);
        return;
      }
      g.viewport(0, 0, g.canvas.width, g.canvas.height);
      g.uniform2f(lg.u('uRes'), g.canvas.width, g.canvas.height);
      g.uniform1f(lg.u('uDpr'), dpr);
      g.uniform1f(lg.u('uT'), t * 1.28);
      g.drawArrays(g.TRIANGLES, 0, 3);
      wrap.style.opacity = String(1 - easeOut3(span(t, [1.15, 1.55])));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="fixed inset-0 z-[110] pointer-events-none flex items-end justify-end p-6"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full block" />
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="pointer-events-auto relative z-10 rounded-full border border-white/25 bg-forest/80 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-ivory backdrop-blur-sm hover:bg-tangerine hover:text-white transition-colors"
      >
        Skip Intro →
      </button>
    </div>
  );
}
