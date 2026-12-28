'use client';

import * as React from 'react';
import gsap from 'gsap';

/*
 * Sneaker Product Hero — interactive multi-colourway product showcase.
 * Integrates GSAP colourway vertical slide-tilt swap, sliding backdrop wordmark,
 * radial colour tint backdrop, pointer 3D lean + shadow tracking, light sweep sheen,
 * hold-to-zoom magnifying loupe, rolling size/price/review counters, thumbnail gallery modal,
 * heart-burst like button, and morphing cart CTA + toast.
 */

const STAR = 'M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z';
const HEART =
  'M12 20.3l-1.4-1.3C5.4 14.3 2 11.2 2 7.4 2 4.4 4.4 2 7.4 2c1.7 0 3.4.8 4.6 2.1C13.2 2.8 14.9 2 16.6 2 19.6 2 22 4.4 22 7.4c0 3.8-3.4 6.9-8.6 11.6z';

// Seven framings of a single product shot when extra gallery angles aren't provided.
const FRAMINGS = [
  { label: 'Front' },
  { label: 'Opposite', mirror: true },
  { label: 'Upper Detail', focus: [0.5, 0.25], zoom: 1.85 },
  { label: 'Craft & Texture', focus: [0.35, 0.52], zoom: 2.0 },
  { label: 'Core Silhouette', focus: [0.62, 0.45], zoom: 1.75 },
  { label: 'Lower Trim', focus: [0.48, 0.78], zoom: 1.8 },
  { label: 'Collar / Crown', focus: [0.52, 0.18], zoom: 1.9 },
];

/** Background position that puts image point `f` (0–1) mid-box at zoom `z`. */
export function focusPosition(f, z) {
  if (z <= 1) return 50;
  const p = (f * z - 0.5) / (z - 1);
  return Math.round(Math.min(1, Math.max(0, p)) * 1000) / 10;
}

/** Price, rating and review count for a size, falling back to defaults. */
export function sizeStats(size, base) {
  return {
    price: size?.price ?? base.price,
    rating: Math.min(5, Math.max(0, size?.rating ?? base.rating)),
    reviews: size?.reviews ?? base.reviews,
  };
}

/** Whether a size is sold out in a colourway, and how many units are left. */
export function availability(size, variant) {
  if (!size) return { soldOut: true, stock: 0 };
  const stock = variant?.stock?.[size.label] ?? size.stock;
  const soldOut = !!size.soldOut || !!variant?.soldOut?.includes(size.label) || stock === 0;
  return { soldOut, stock: soldOut ? 0 : stock };
}

const REFLECT = 0.24;

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function viewStyle(v, isStudio = false) {
  const z = v.zoom ?? 1;
  const [fx, fy] = v.focus ?? [0.5, 0.5];
  return {
    backgroundImage: `url("${v.src}")`,
    backgroundSize: z <= 1 ? (isStudio ? 'cover' : 'contain') : `${z * 100}% auto`,
    backgroundPosition: `${focusPosition(fx, z)}% ${focusPosition(fy, z)}%`,
    transform: v.mirror ? 'scaleX(-1)' : undefined,
  };
}

function Stars({ value }) {
  const row = (fill) =>
    [0, 1, 2, 3, 4].map((i) => (
      <svg key={i} viewBox="0 0 20 20" aria-hidden="true">
        <path
          d={STAR}
          fill={fill ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    ));
  return (
    <span className="snp-stars" role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      <span className="snp-starrow">{row(false)}</span>
      <span
        className="snp-starrow snp-starfill"
        style={{ clipPath: `inset(0 ${100 - value * 20}% 0 0)` }}
      >
        {row(true)}
      </span>
    </span>
  );
}

export function SneakerProductHero({
  resetKey,
  variants = [],
  defaultVariant = 0,
  defaultSize,
  eyebrow = "Women's Racing Shoe",
  title = 'Kestrel Vapor Pace 3',
  description = 'Pairs responsive craftsmanship with curated precision so every detail feels effortlessly balanced.',
  sizes = [
    { label: '36', price: 240, rating: 4.2, reviews: 86, stock: 12 },
    { label: '37', price: 250, rating: 4.6, reviews: 142, stock: 3 },
    { label: '38', soldOut: true },
    { label: '39', price: 265, rating: 4.8, reviews: 59, stock: 8 },
  ],
  price = 250,
  rating = 4.5,
  reviews = 120,
  currency = '$',
  lowStock = 3,
  toast = 'Shopping Cart Updated',
  likeColor = '#e11d48',
  liked: controlledLiked,
  mediaMode = 'cutout', // 'cutout' | 'studio'
  metaBadge,
  skuText,
  onVariantChange,
  onSizeChange,
  onAddToCart,
  onLikeChange,
  secondaryAction,
  height = '100svh',
  className,
  style,
}) {
  const isStudio = mediaMode === 'studio';
  const count = variants.length;
  const clampedDefault = Math.min(Math.max(defaultVariant, 0), Math.max(count - 1, 0));

  const [active, setActive] = React.useState(clampedDefault);
  const avail = React.useCallback(
    (vi, label) =>
      availability(
        sizes.find((s) => s.label === label),
        variants[vi]
      ),
    [sizes, variants]
  );
  const firstFree = React.useCallback(
    (vi) => sizes.find((s) => !avail(vi, s.label).soldOut)?.label ?? sizes[0]?.label ?? '',
    [sizes, avail]
  );

  const [size, setSize] = React.useState(() => defaultSize || firstFree(clampedDefault));
  const [cart, setCart] = React.useState('idle');
  const cartTimers = React.useRef([]);
  const [vZoom, setVZoom] = React.useState(false);
  const [hintSeen, setHintSeen] = React.useState(false);
  const [internalLiked, setInternalLiked] = React.useState(false);
  const liked = controlledLiked !== undefined ? controlledLiked : internalLiked;
  const [likeMsg, setLikeMsg] = React.useState('');
  const [toastNote, setToastNote] = React.useState('');
  const [viewer, setViewer] = React.useState(null);
  const [thumbSet, setThumbSet] = React.useState(clampedDefault);

  const activeVariant = variants[active] ?? variants[0];
  const currentSizeObj = sizes.find((s) => s.label === size);
  const stats = sizeStats(currentSizeObj, { price, rating, reviews });

  const shoeRefs = React.useRef([]);
  const wordRefs = React.useRef([]);
  const reflectRefs = React.useRef([]);
  const tiltRef = React.useRef(null);
  const sheenRef = React.useRef(null);
  const shoeStageRef = React.useRef(null);
  const loupeRef = React.useRef(null);
  const loupeImgRef = React.useRef(null);
  const holding = React.useRef(false);
  const lastPointer = React.useRef('mouse');
  const reflectWrapRef = React.useRef(null);
  const floatRef = React.useRef(null);
  const floorRef = React.useRef(null);
  const rootRef = React.useRef(null);
  const thumbsRef = React.useRef(null);
  const priceRef = React.useRef(null);
  const countRef = React.useRef(null);
  const likeRef = React.useRef(null);
  const burstRef = React.useRef(null);
  const pillRef = React.useRef(null);
  const toastRef = React.useRef(null);
  const toastTimer = React.useRef(null);
  const boxRef = React.useRef(null);
  const closeRef = React.useRef(null);
  const opener = React.useRef(null);
  const shown = React.useRef(active);
  const first = React.useRef(stats);

  // Reset stage state cleanly only when product (`resetKey`) changes
  React.useEffect(() => {
    if (resetKey === undefined) return;
    const nextIdx = Math.min(Math.max(defaultVariant, 0), Math.max(variants.length - 1, 0));
    setActive(nextIdx);
    shown.current = nextIdx;
    setThumbSet(nextIdx);
    const nextSize =
      defaultSize && sizes.some((s) => s.label === defaultSize)
        ? defaultSize
        : firstFree(nextIdx);
    setSize(nextSize);
    shoeRefs.current.forEach(
      (el, i) =>
        el &&
        gsap.set(el, { yPercent: 0, rotation: 0, autoAlpha: i === nextIdx ? 1 : 0 })
    );
    wordRefs.current.forEach(
      (el, i) => el && gsap.set(el, { yPercent: 0, autoAlpha: i === nextIdx ? 1 : 0 })
    );
    reflectRefs.current.forEach(
      (el, i) => el && gsap.set(el, { autoAlpha: i === nextIdx ? REFLECT : 0 })
    );
  }, [resetKey]);

  // Ensure initial show state on mount
  React.useLayoutEffect(() => {
    shoeRefs.current.forEach(
      (el, i) =>
        el &&
        gsap.set(el, { yPercent: 0, rotation: 0, autoAlpha: i === shown.current ? 1 : 0 })
    );
    wordRefs.current.forEach(
      (el, i) => el && gsap.set(el, { yPercent: 0, autoAlpha: i === shown.current ? 1 : 0 })
    );
    reflectRefs.current.forEach(
      (el, i) => el && gsap.set(el, { autoAlpha: i === shown.current ? REFLECT : 0 })
    );
  }, [count]);

  // Gentle idle float while section is on screen
  React.useEffect(() => {
    const wrap = floatRef.current;
    const floor = floorRef.current;
    const root = rootRef.current;
    if (!wrap || !floor || !root || prefersReduced()) return;
    const tl = gsap.timeline({
      repeat: -1,
      yoyo: true,
      defaults: { duration: 2.6, ease: 'sine.inOut' },
    });
    tl.to(wrap, { y: '-1.1cqw' }, 0).to(floor, { scaleX: 0.88, opacity: 0.65 }, 0);
    if (reflectWrapRef.current) tl.to(reflectWrapRef.current, { y: '1.1cqw' }, 0);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? tl.resume() : tl.pause()));
    io.observe(root);
    return () => {
      io.disconnect();
      tl.kill();
    };
  }, []);

  React.useEffect(
    () => () => {
      toastTimer.current?.kill();
      cartTimers.current.forEach(clearTimeout);
    },
    []
  );

  // Pointer 3D tilt, shadow slide, and radial glow tracking
  React.useEffect(() => {
    const root = rootRef.current;
    const tilt = tiltRef.current;
    const floor = floorRef.current;
    if (
      !root ||
      !tilt ||
      !floor ||
      prefersReduced() ||
      !window.matchMedia('(pointer: fine)').matches
    )
      return;
    gsap.set(tilt, { transformPerspective: 1100 });
    const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    const fx = gsap.quickTo(floor, 'x', { duration: 0.9, ease: 'power3.out' });
    const glow = { x: 0, y: 0 };
    const drift = (x, y) =>
      gsap.to(glow, {
        x,
        y,
        duration: 1,
        ease: 'power3.out',
        overwrite: true,
        onUpdate: () => {
          root.style.setProperty('--mx', glow.x.toFixed(2) + '%');
          root.style.setProperty('--my', glow.y.toFixed(2) + '%');
        },
      });
    const onMove = (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = (shoeStageRef.current ?? root).getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      const k = holding.current ? 0 : 1;
      ry(nx * 11 * k);
      rx(-ny * 6.5 * k);
      fx(-nx * 14 * k);
      drift(nx * 8, ny * 6);
    };
    const onLeave = () => {
      ry(0);
      rx(0);
      fx(0);
      drift(0, 0);
    };
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    return () => {
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(glow);
    };
  }, []);

  // Light sheen sweep across product on load and every colour switch
  const sweep = (delay) => {
    const sh = sheenRef.current;
    if (!sh || prefersReduced()) return;
    gsap.fromTo(
      sh,
      { backgroundPosition: '130% 0%' },
      { backgroundPosition: '-30% 0%', duration: 1.2, ease: 'power2.inOut', delay }
    );
  };
  React.useEffect(() => sweep(0.5), []);

  // Roll price and review count smoothly when size or colourway price changes
  const shownStats = React.useRef(stats);
  React.useEffect(() => {
    const from = shownStats.current;
    shownStats.current = stats;
    const p = priceRef.current;
    const c = countRef.current;
    if (!p || !c) return;
    const fmt = (n) => currency + Math.round(n).toLocaleString('en-US');
    if (prefersReduced()) {
      p.textContent = fmt(stats.price);
      c.textContent = `(${stats.reviews})`;
      return;
    }
    const o = { price: from.price, reviews: from.reviews };
    const tw = gsap.to(o, {
      price: stats.price,
      reviews: stats.reviews,
      duration: 0.6,
      ease: 'power2.out',
      onUpdate: () => {
        p.textContent = fmt(o.price);
        c.textContent = `(${Math.round(o.reviews)})`;
      },
    });
    if (from.price !== stats.price)
      gsap.fromTo(
        p,
        { y: stats.price > from.price ? 8 : -8, opacity: 0.4 },
        { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }
      );
    return () => {
      tw.kill();
    };
  }, [stats.price, stats.reviews, currency]);

  const handleSelectSize = (nextLabel) => {
    setSize(nextLabel);
    onSizeChange?.(nextLabel, variants[shown.current]);
  };

  const pick = (next) => {
    const prev = shown.current;
    if (next === prev) return;
    setActive(next);
    shown.current = next;

    let resolvedSize = size;
    if (avail(next, size).soldOut) {
      resolvedSize = firstFree(next);
      setSize(resolvedSize);
      onSizeChange?.(resolvedSize, variants[next]);
    }
    onVariantChange?.(variants[next], next, resolvedSize);

    const refl = reflectRefs.current;
    const rm = prefersReduced();
    refl.forEach((el) => el && gsap.killTweensOf(el));
    if (refl[prev]) gsap.to(refl[prev], { autoAlpha: 0, duration: rm ? 0 : 0.25 });
    if (refl[next])
      gsap.to(refl[next], {
        autoAlpha: REFLECT,
        duration: rm ? 0 : 0.6,
        delay: rm ? 0 : 0.45,
      });

    const shoes = shoeRefs.current;
    const words = wordRefs.current;
    [shoes, words].forEach((list) =>
      list.forEach((el, i) => {
        if (!el) return;
        gsap.killTweensOf(el);
        if (i !== prev && i !== next) gsap.set(el, { autoAlpha: 0, yPercent: 0, rotation: 0 });
      })
    );
    if (rm) {
      [shoes, words].forEach((list) => {
        if (list[prev]) gsap.set(list[prev], { autoAlpha: 0, yPercent: 0, rotation: 0 });
        if (list[next]) gsap.set(list[next], { autoAlpha: 1, yPercent: 0, rotation: 0 });
      });
      setThumbSet(next);
      return;
    }

    if (shoes[prev])
      gsap.to(shoes[prev], {
        yPercent: -130,
        rotation: -7,
        autoAlpha: 0,
        duration: 0.45,
        ease: 'power2.in',
      });
    if (shoes[next])
      gsap.fromTo(
        shoes[next],
        { yPercent: 130, rotation: 9, autoAlpha: 0 },
        {
          yPercent: 0,
          rotation: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: 'back.out(1.3)',
          delay: 0.06,
        }
      );
    sweep(0.55);

    if (words[prev])
      gsap.to(words[prev], { yPercent: -70, autoAlpha: 0, duration: 0.55, ease: 'power2.in' });
    if (words[next])
      gsap.fromTo(
        words[next],
        { yPercent: 70, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', delay: 0.1 }
      );

    const thumbs = thumbsRef.current;
    if (thumbs)
      gsap.to(thumbs, {
        autoAlpha: 0,
        x: -8,
        duration: 0.16,
        ease: 'power1.in',
        onComplete: () => {
          setThumbSet(next);
          gsap.fromTo(
            thumbs,
            { autoAlpha: 0, x: 8 },
            { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out' }
          );
        },
      });
    else setThumbSet(next);
  };

  const like = () => {
    const next = !liked;
    if (controlledLiked === undefined) setInternalLiked(next);
    setLikeMsg(next ? 'Saved to wishlist' : 'Removed from wishlist');
    onLikeChange?.(next);
    const from = likeRef.current;
    const pill = pillRef.current;
    if (!from || !pill) return;
    gsap.killTweensOf(pill);
    if (prefersReduced()) {
      gsap.set(pill, { autoAlpha: 1, y: 0 });
      gsap.to(pill, { autoAlpha: 0, duration: 0, delay: 1.6 });
      return;
    }
    gsap
      .timeline()
      .fromTo(
        pill,
        { autoAlpha: 0, y: 6, scale: 0.9 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(2)' }
      )
      .to(pill, { autoAlpha: 0, y: -10, duration: 0.4, ease: 'power2.in' }, '+=1.1');
    gsap.fromTo(
      from.firstElementChild,
      { scale: next ? 0.5 : 1.2 },
      { scale: 1, duration: 0.55, ease: 'back.out(3)' }
    );
    const burst = burstRef.current;
    if (!next || !burst) return;
    Array.from(burst.children).forEach((h, i) => {
      const a = (-90 + (i - 3) * 26 + gsap.utils.random(-8, 8)) * (Math.PI / 180);
      const d = gsap.utils.random(26, 46);
      gsap.fromTo(
        h,
        { x: 0, y: 0, scale: 0.4, autoAlpha: 1, rotation: 0 },
        {
          x: Math.cos(a) * d,
          y: Math.sin(a) * d,
          scale: gsap.utils.random(0.6, 1),
          rotation: gsap.utils.random(-30, 30),
          autoAlpha: 0,
          duration: gsap.utils.random(0.6, 0.9),
          ease: 'power2.out',
        }
      );
    });
  };

  const addToCart = () => {
    if (cart !== 'idle' || avail(shown.current, size).soldOut) return;
    const reduce = prefersReduced();
    const later = (ms, fn) => cartTimers.current.push(window.setTimeout(fn, ms));
    setCart(reduce ? 'done' : 'busy');
    later(reduce ? 0 : 520, () => {
      setCart('done');
      showToast();
    });
    later(reduce ? 1400 : 1900, () => setCart('idle'));
  };

  const showToast = () => {
    const variant = variants[shown.current];
    if (variant) onAddToCart?.({ variant, size, price: stats.price });
    setToastNote(variant ? `${variant.name} · ${size}` : '');
    const t = toastRef.current;
    if (!t) return;
    toastTimer.current?.kill();
    gsap.killTweensOf(t);
    if (prefersReduced()) {
      gsap.set(t, { autoAlpha: 1, y: 0 });
      toastTimer.current = gsap.delayedCall(3, () => gsap.set(t, { autoAlpha: 0 }));
      return;
    }
    gsap.fromTo(
      t,
      { autoAlpha: 0, y: 18 },
      { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }
    );
    toastTimer.current = gsap.delayedCall(3, () =>
      gsap.to(t, { autoAlpha: 0, y: 8, duration: 0.35, ease: 'power2.in' })
    );
  };

  // Hold mouse/pen on product for a magnifying loupe; tap on touch opens photo viewer
  const placeLoupe = (e) => {
    const stage = shoeStageRef.current;
    const img = shoeRefs.current[shown.current];
    const lp = loupeRef.current;
    const li = loupeImgRef.current;
    if (!stage || !img || !lp || !li) return;
    const st = stage.getBoundingClientRect();
    const r = img.getBoundingClientRect();
    const L = lp.offsetWidth;
    const Z = 2.2;
    gsap.set(lp, { x: e.clientX - st.left - L / 2, y: e.clientY - st.top - L / 2 });
    li.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
    li.style.backgroundPosition = `${-((e.clientX - r.left) * Z - L / 2)}px ${-(
      (e.clientY - r.top) * Z -
      L / 2
    )}px`;
  };
  const onStageDown = (e) => {
    lastPointer.current = e.pointerType;
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const lp = loupeRef.current;
    const li = loupeImgRef.current;
    const cur = variants[shown.current];
    if (!lp || !li || !cur) return;
    holding.current = true;
    setHintSeen(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    li.style.backgroundImage = `url("${cur.src}")`;
    if (tiltRef.current) gsap.to(tiltRef.current, { rotationX: 0, rotationY: 0, duration: 0.3 });
    placeLoupe(e);
    gsap.fromTo(
      lp,
      { autoAlpha: 0, scale: 0.6 },
      {
        autoAlpha: 1,
        scale: 1,
        duration: prefersReduced() ? 0 : 0.3,
        ease: 'back.out(2)',
      }
    );
  };
  const onStageMove = (e) => {
    if (holding.current) placeLoupe(e);
  };
  const onStageUp = () => {
    if (!holding.current) return;
    holding.current = false;
    if (loupeRef.current)
      gsap.to(loupeRef.current, {
        autoAlpha: 0,
        scale: 0.7,
        duration: prefersReduced() ? 0 : 0.2,
      });
  };

  const v = variants[thumbSet] ?? variants[0];
  const views = v
    ? v.gallery?.length
      ? v.gallery
      : FRAMINGS.map((f) => ({ ...f, src: v.src }))
    : [];
  const more = Math.max(0, views.length - 3);

  const openViewer = (i) => {
    opener.current = document.activeElement;
    setViewer(i);
  };
  const closeViewer = React.useCallback(() => {
    setViewer(null);
    setVZoom(false);
    opener.current?.focus();
  }, []);
  const step = React.useCallback(
    (d) => {
      setVZoom(false);
      setViewer((i) => (i === null ? i : (i + d + views.length) % views.length));
    },
    [views.length]
  );
  React.useEffect(() => {
    if (viewer === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeViewer();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewer === null, closeViewer, step]);
  const isOpen = viewer !== null;
  React.useLayoutEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    if (!prefersReduced() && boxRef.current)
      gsap.fromTo(
        boxRef.current,
        { autoAlpha: 0, scale: 0.94, y: 16 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.45, ease: 'power3.out' }
      );
  }, [isOpen]);
  const frameRef = React.useRef(null);
  React.useLayoutEffect(() => {
    if (viewer === null || prefersReduced() || !frameRef.current) return;
    gsap.fromTo(
      frameRef.current,
      { autoAlpha: 0.2, scale: 0.985 },
      { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power2.out' }
    );
  }, [viewer]);

  const tintOf = (vv) => vv?.tint ?? vv?.swatch ?? '#0f5c45';
  const here = avail(active, size);
  const stockTone = here.soldOut
    ? 'out'
    : here.stock !== undefined && here.stock <= lowStock
    ? 'low'
    : 'ok';
  const stockText =
    stockTone === 'out'
      ? 'Sold out in this colour'
      : stockTone === 'low'
      ? `Only ${here.stock} left in ${size}`
      : here.stock !== undefined
      ? `In stock (${here.stock} left) · Ships direct`
      : 'In stock · Ships direct';

  return (
    <section
      ref={rootRef}
      className={
        'snp-root' + (isStudio ? ' snp-root--studio' : '') + (className ? ' ' + className : '')
      }
      style={{
        minHeight: height,
        ['--snp-like']: likeColor,
        ['--snp-tint']: v ? tintOf(activeVariant ?? v) : 'transparent',
        ...style,
      }}
      aria-label={title}
    >
      <style>{`
.snp-root{
  --snp-fg: var(--color-foreground, #183d35);
  --snp-bg: var(--color-background, #faf7f2);
  --snp-muted: var(--color-muted-foreground, #54605b);
  position:relative;display:flex;flex-direction:column;width:100%;container-type:inline-size;overflow:hidden;isolation:isolate;
  color:var(--snp-fg);background:color-mix(in oklab,var(--snp-fg) 4%,var(--snp-bg));
  font-family:inherit;-webkit-font-smoothing:antialiased
}
:where(.snp-root) :where(*,*::before,*::after){box-sizing:border-box}
:where(.snp-root) :where(button){font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}
.snp-root img{max-width:none;display:block}
.snp-bg{position:absolute;inset:0;z-index:-1;opacity:0;transition:opacity .8s ease;pointer-events:none;
  background:radial-gradient(var(--snp-gs,60% 56%) at calc(50% + var(--mx,0%)) calc(var(--snp-gy,50%) + var(--my,0%)),color-mix(in oklab,var(--t) 38%,transparent),transparent 72%),
    color-mix(in oklab,var(--t) 16%,color-mix(in oklab,var(--snp-fg) 3%,var(--snp-bg)))}
.snp-bg[data-on="true"]{opacity:1}
.snp-body{position:relative;flex:1;display:grid;grid-template-columns:19cqw minmax(0,1fr) 17.5cqw;column-gap:2.5cqw;align-items:center;align-content:center;
  padding:clamp(82px,7.6cqw,114px) 7.5cqw 1.6cqw 7.5cqw;overflow:visible}
.snp-info{align-self:start;position:relative;z-index:1;padding-top:.8cqw}
.snp-eyebrow{margin:0;font-size:max(10px,.8cqw);font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#0f5c45}
.snp-title{margin:.85cqw 0 0;font-family:var(--sk-display,serif);font-size:max(18px,1.72cqw);line-height:1.15;font-weight:700;letter-spacing:-.015em;max-width:19cqw;text-wrap:balance;color:var(--snp-fg)}
.snp-meta-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:.75cqw}
.snp-sku{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:max(9px,.7cqw);font-weight:600;color:var(--snp-muted);background:rgba(255,255,255,.76);padding:2px 7px;border-radius:5px;border:1px solid rgba(24,61,53,.12)}
.snp-offer-pill{font-size:max(9px,.68cqw);font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:#f28c28;color:#fff;padding:2px 8px;border-radius:999px}
.snp-desc{margin:1cqw 0 0;max-width:19cqw;font-size:max(11px,.84cqw);line-height:1.48;color:var(--snp-muted)}
.snp-thumbs{display:flex;align-items:center;gap:.8cqw;margin-top:1.8cqw}
.snp-thumbset{display:flex;align-items:center;gap:inherit}
.snp-thumb{flex:none;width:max(38px,3.3cqw);height:max(28px,2.4cqw);overflow:hidden;border-radius:7px;outline-offset:2px;border:1px solid rgba(24,61,53,.14);background:#fff;transition:transform .25s,border-color .2s}
.snp-thumb:hover{transform:translateY(-2px);border-color:#0f5c45}
.snp-view{display:block;width:100%;height:100%;background-repeat:no-repeat}
.snp-more{flex:none;width:max(28px,2.4cqw);height:max(28px,2.4cqw);border-radius:7px;display:grid;place-items:center;background:var(--snp-fg);color:var(--snp-bg);
  font-size:max(9px,.75cqw);font-weight:700;transition:transform .25s}
.snp-more:hover{transform:scale(1.08)}
.snp-stage{position:relative;align-self:stretch;max-height:33cqw;min-height:24cqw}
.snp-word{position:absolute;left:-40cqw;right:-40cqw;bottom:calc(100% + 1.2cqw);top:auto;z-index:2;text-align:center;font-family:var(--sk-display,sans-serif);font-size:clamp(36px,6.4cqw,96px);line-height:.96;font-weight:900;letter-spacing:-.03em;
  text-transform:uppercase;white-space:nowrap;color:color-mix(in oklab,color-mix(in oklab,var(--t) 70%,var(--snp-fg)) 18%,transparent);pointer-events:none;user-select:none}
.snp-float{position:absolute;inset:0}
.snp-tilt{position:absolute;inset:0;transform-style:preserve-3d}
.snp-reflects{position:absolute;inset:0;pointer-events:none}
.snp-shoe{position:absolute;left:50%;top:50%;width:76%;height:auto;aspect-ratio:16/9;object-fit:contain;translate:-50% -58%;
  filter:drop-shadow(0 1.2cqw 1.1cqw rgba(0,0,0,.14))}
.snp-root--studio .snp-shoe{
  width:min(62%, 21.5cqw);aspect-ratio:1/1;object-fit:cover;translate:-50% -54%;
  border-radius:999px 999px 16px 16px;border:2.5px solid rgba(255,255,255,.95);
  background:#f7f5ef;
  filter:drop-shadow(0 1.4cqw 1.6cqw rgba(24,61,53,.2));
}
.snp-shoe.snp-reflect{transform:scaleY(-1);transform-origin:50% 88.5%;filter:blur(.6px);
  -webkit-mask-image:linear-gradient(to bottom,transparent 52%,#000 88%);mask-image:linear-gradient(to bottom,transparent 52%,#000 88%)}
.snp-root--studio .snp-shoe.snp-reflect{
  transform:scaleY(-1);transform-origin:50% 99%;filter:blur(1.2px);border:none;
  -webkit-mask-image:linear-gradient(to bottom,transparent 65%,rgba(0,0,0,.34) 84%,transparent 99%);
  mask-image:linear-gradient(to bottom,transparent 65%,rgba(0,0,0,.34) 84%,transparent 99%);
}
.snp-shoe.snp-sheen{display:block;pointer-events:none;filter:none;border-color:transparent;
  background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%) 130% 0/300% 100% no-repeat;
  -webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.snp-root--studio .snp-shoe.snp-sheen{
  -webkit-mask-image:none!important;mask-image:none!important;
  background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.42) 50%,transparent 62%) 130% 0/300% 100% no-repeat;
}
.snp-loupe{position:absolute;left:0;top:0;z-index:3;width:max(130px,14cqw);aspect-ratio:1;border-radius:50%;overflow:hidden;
  visibility:hidden;opacity:0;pointer-events:none;background:color-mix(in oklab,var(--snp-tint) 18%,var(--snp-bg));
  box-shadow:0 0 0 2.5px var(--snp-bg),0 18px 44px -12px rgba(0,0,0,.4)}
.snp-loupe>span{position:absolute;inset:0;background-repeat:no-repeat}
.snp-hint{position:absolute;left:50%;translate:-50% 0;bottom:2%;transition:opacity .5s;font-size:max(9px,.68cqw);font-weight:700;letter-spacing:.14em;text-transform:uppercase;
  color:var(--snp-muted);pointer-events:none;background:rgba(255,255,255,.72);padding:3px 8px;border-radius:999px;backdrop-filter:blur(6px)}
.snp-hint-touch{display:none}
.snp-hint[data-seen="true"]{opacity:0}
@media (pointer:fine){.snp-stage{cursor:zoom-in}}
@media (pointer:coarse){.snp-hint-fine{display:none}.snp-hint-touch{display:inline}}
.snp-floor{position:absolute;left:26%;right:26%;top:50%;height:2.8cqw;translate:0 10.3cqw;border-radius:50%;
  background:radial-gradient(closest-side,rgba(24,61,53,.22),transparent);filter:blur(5px)}
.snp-buy{align-self:start;font-size:max(10px,.88cqw);position:relative;z-index:1;padding-top:.8cqw}
.snp-label{display:block;font-size:max(9px,.72cqw);font-weight:800;color:var(--snp-muted);letter-spacing:.14em;text-transform:uppercase}
.snp-sizes{display:flex;flex-wrap:wrap;gap:.5cqw;margin-top:.6cqw}
.snp-size{min-width:max(28px,2.2cqw);width:auto;height:max(26px,2.1cqw);padding:0 max(8px,.65cqw);border-radius:999px;display:inline-grid;place-items:center;
  border:1.25px solid var(--snp-fg);font-size:max(10px,.76cqw);font-weight:700;white-space:nowrap;transition:background .25s,color .25s,transform .2s}
.snp-size:not(:disabled):hover{transform:scale(1.06)}
.snp-size[aria-pressed="true"]{background:var(--snp-fg);color:var(--snp-bg)}
.snp-size:disabled{opacity:.35;cursor:not-allowed;border-width:1px;text-decoration:line-through}
.snp-stock{display:flex;align-items:center;gap:.45cqw;margin-top:.6cqw;font-size:max(9.5px,.74cqw);font-weight:600;color:var(--snp-muted)}
.snp-stock::before{content:"";width:max(6px,.45cqw);height:max(6px,.45cqw);border-radius:50%;background:#0f5c45;flex:none}
.snp-stock[data-tone="low"]{color:#c2410c}
.snp-stock[data-tone="low"]::before{background:#f28c28}
.snp-stock[data-tone="out"]::before{background:var(--snp-muted)}
.snp-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:1.25cqw}
.snp-rating{display:flex;align-items:center;gap:.45cqw}
.snp-stars{position:relative;display:inline-block;color:color-mix(in oklab,var(--snp-fg) 25%,transparent)}
.snp-starrow{display:flex;gap:.2cqw}
.snp-starfill{position:absolute;inset:0;color:#f28c28;transition:clip-path .6s cubic-bezier(.2,.8,.2,1)}
.snp-stars svg{width:max(10px,.85cqw);height:max(10px,.85cqw)}
.snp-count{font-size:max(9.5px,.74cqw);color:var(--snp-muted);font-variant-numeric:tabular-nums;font-weight:600}
.snp-price{display:inline-block;font-weight:800;font-size:max(15px,1.35cqw);color:#0f5c45;font-variant-numeric:tabular-nums}
.snp-colour-row{display:flex;align-items:center;justify-content:space-between;margin-top:1.35cqw}
.snp-colour-name{font-size:max(9.5px,.76cqw);font-weight:700;color:var(--snp-fg)}
.snp-swatches{display:flex;flex-wrap:wrap;gap:.8cqw;margin-top:.65cqw}
.snp-swatch{width:max(22px,1.9cqw);height:max(22px,1.9cqw);border-radius:50%;background:var(--sw);
  box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--snp-fg) 28%,transparent);transition:box-shadow .3s,transform .2s}
.snp-swatch:hover{transform:scale(1.08)}
.snp-swatch[aria-pressed="true"]{box-shadow:0 0 0 1.5px color-mix(in oklab,var(--snp-fg) 42%,transparent),inset 0 0 0 max(2.5px,.22cqw) var(--sw),inset 0 0 0 max(4.5px,.42cqw) var(--snp-bg),
  inset 0 0 0 20cqw var(--sw)}
.snp-actions{position:relative;display:flex;align-items:center;gap:.85cqw;margin-top:1.45cqw}
.snp-cta{position:relative;display:grid;place-items:center;min-width:max(120px,9.4cqw);height:max(33px,2.75cqw);padding:0 1.2cqw;border-radius:999px;
  background:#0f5c45;color:#ffffff;font-weight:800;font-size:max(9.5px,.75cqw);letter-spacing:.11em;text-transform:uppercase;white-space:nowrap;overflow:hidden;
  transition:transform .15s,background .35s}
.snp-cta:hover:not(:disabled){background:#183d35}
.snp-cta:active:not(:disabled){transform:scale(.96)}
.snp-cta>span{grid-area:1/1;display:inline-flex;align-items:center;gap:.6em;transition:opacity .25s,transform .4s cubic-bezier(.2,.8,.2,1)}
.snp-cta-busy,.snp-cta-done{opacity:0;transform:translateY(70%)}
.snp-cta[data-state="busy"] .snp-cta-idle,.snp-cta[data-state="done"] .snp-cta-idle{opacity:0;transform:translateY(-70%)}
.snp-cta[data-state="busy"] .snp-cta-busy,.snp-cta[data-state="done"] .snp-cta-done{opacity:1;transform:none}
.snp-cta[data-state="done"]{background:#f28c28;color:#fff}
.snp-cta-busy i{width:1.15em;height:1.15em;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:snp-spin .7s linear infinite}
@keyframes snp-spin{to{transform:rotate(360deg)}}
.snp-cta-done svg{width:1.25em;height:1.25em;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;
  stroke-dasharray:24;stroke-dashoffset:24;transition:stroke-dashoffset .45s .12s ease}
.snp-cta[data-state="done"] .snp-cta-done svg{stroke-dashoffset:0}
.snp-cta:disabled{opacity:.45;cursor:not-allowed}
.snp-like{position:relative;width:max(32px,2.55cqw);height:max(32px,2.55cqw);border-radius:50%;display:grid;place-items:center;
  border:1.25px solid color-mix(in oklab,var(--snp-fg) 20%,transparent);background:rgba(255,255,255,.72)}
.snp-like>svg{width:52%;height:52%;overflow:visible}
.snp-like>svg path{fill:none;stroke:currentColor;stroke-width:1.9;transition:fill .3s,stroke .3s}
.snp-like[aria-pressed="true"]>svg path{fill:var(--snp-like);stroke:var(--snp-like)}
.snp-burst{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}
.snp-burst svg{position:absolute;left:-6px;top:-6px;width:12px;height:12px;color:var(--snp-like);opacity:0}
.snp-pill{position:absolute;right:-.4cqw;bottom:calc(100% + .9cqw);padding:.55cqw 1cqw;border-radius:999px;white-space:nowrap;
  background:var(--snp-fg);color:var(--snp-bg);font-size:max(10px,.85cqw);font-weight:600;
  visibility:hidden;opacity:0;pointer-events:none}
.snp-pill b{color:var(--snp-like);font-weight:700}
.snp-toast{position:absolute;left:50%;bottom:2.2cqw;translate:-50% 0;display:flex;align-items:center;gap:.8cqw;padding:10px 18px;
  border-radius:999px;background:#ffffff;border:1px solid rgba(24,61,53,.12);font-size:12px;font-weight:600;white-space:nowrap;
  box-shadow:0 12px 28px -10px rgba(24,61,53,.28);visibility:hidden;opacity:0;z-index:20}
.snp-toast i{width:9px;height:9px;border-radius:50%;background:#0f5c45;
  box-shadow:0 0 0 3px rgba(15,92,69,.22)}
.snp-toast small{font-size:inherit;color:var(--snp-muted);font-weight:500}
.snp-viewer{
  --snp-fg: var(--color-foreground, #183d35);
  --snp-bg: var(--color-background, #faf7f2);
  --snp-muted: var(--color-muted-foreground, #54605b);
  position:fixed;inset:0;z-index:60;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;padding:24px
}
.snp-scrim{position:absolute;inset:0;background:color-mix(in oklab,var(--snp-bg) 78%,transparent);backdrop-filter:blur(14px);
  -webkit-backdrop-filter:blur(14px);cursor:zoom-out}
.snp-box{position:relative;width:min(880px,100%);display:flex;flex-direction:column;gap:14px}
.snp-frame{position:relative;aspect-ratio:16/10;max-height:72vh;width:100%;border-radius:16px;overflow:hidden;
  background:radial-gradient(60% 70% at 50% 55%,color-mix(in oklab,var(--snp-tint) 30%,transparent),transparent 75%),
    color-mix(in oklab,var(--snp-tint) 12%,var(--snp-bg));
  box-shadow:0 30px 80px -20px rgba(0,0,0,.35)}
.snp-frame .snp-view{position:absolute;inset:0;width:auto;height:auto;transition:transform .45s cubic-bezier(.2,.8,.2,1);background-position:center;background-repeat:no-repeat}
.snp-frame{cursor:zoom-in}
.snp-frame[data-zoom="true"]{cursor:zoom-out}
.snp-vbar{display:flex;align-items:center;gap:12px;font-size:14px;color:var(--snp-fg)}
.snp-vbar strong{font-weight:700}
.snp-vbar span{color:var(--snp-muted);font-variant-numeric:tabular-nums}
.snp-vbtn{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#ffffff;color:var(--snp-fg);
  box-shadow:0 0 0 1px rgba(24,61,53,.14);transition:transform .2s}
.snp-vbtn:hover{transform:scale(1.08)}
.snp-vbtn svg{width:18px;height:18px}
.snp-nav-l,.snp-nav-r{position:absolute;top:50%;translate:0 -50%}
.snp-nav-l{left:14px}.snp-nav-r{right:14px}
.snp-close{margin-left:auto}
.snp-rail{display:flex;gap:8px;overflow-x:auto;padding:2px}
.snp-rail button{flex:none;width:76px;height:48px;border-radius:8px;overflow:hidden;opacity:.55;transition:opacity .2s;
  background:#ffffff}
.snp-rail button[aria-current="true"]{opacity:1;box-shadow:0 0 0 2px var(--snp-fg)}
@container (max-width:860px){
  .snp-body{grid-template-columns:1fr;grid-template-rows:auto auto auto;padding:20px 18px 16px;row-gap:14px;align-items:start}
  .snp-desc{max-width:none;margin-top:10px}
  .snp-thumbs{margin-top:14px;gap:10px}
  .snp-thumb{width:44px;height:32px}
  .snp-more{width:32px;height:32px}
  .snp-stage{order:-1;min-height:54cqw;max-height:68cqw;margin-top:clamp(42px,11.5cqw,58px)}
  .snp-root--studio .snp-shoe{width:min(64%, 230px);translate:-50% -52%}
  .snp-word{left:-12px;right:-12px;font-size:clamp(22px,8cqw,38px);bottom:calc(100% + 10px);top:auto;letter-spacing:-.02em;max-width:none;overflow:hidden;text-overflow:ellipsis}
  .snp-info{display:contents}
  .snp-eyebrow{order:-3}
  .snp-title{order:-2;margin-top:4px;max-width:none}
  .snp-meta-row{order:-2}
  .snp-desc,.snp-thumbs{order:2}
  .snp-floor{height:7cqw;translate:0 min(24cqw,112px)}
  .snp-buy{order:1}
  .snp-sizes{gap:8px;margin-top:8px}
  .snp-row{margin-top:14px}
  .snp-colour-row{margin-top:14px}
  .snp-swatches{margin-top:10px;gap:12px}
  .snp-actions{margin-top:18px;gap:12px}
  .snp-cta{flex:1}
  .snp-stock{margin-top:8px;gap:6px}
  .snp-hint{bottom:2%}
  .snp-pill{padding:6px 10px;bottom:calc(100% + 8px)}
  .snp-toast{left:50%;bottom:12px;padding:9px 16px;gap:8px}
  .snp-viewer{padding:12px}
  .snp-bg{--snp-gy:24%;--snp-gs:94% 40%}
  .snp-rail button{width:60px;height:40px}
  .snp-nav-l{left:8px}.snp-nav-r{right:8px}
  .snp-vbtn{width:36px;height:36px}
}
@media (prefers-reduced-motion: reduce){
  .snp-root *{transition:none!important;animation:none!important}
}
`}</style>

      {variants.map((vv, i) => (
        <span
          key={i}
          className="snp-bg"
          data-on={i === active}
          style={{ ['--t']: tintOf(vv) }}
          aria-hidden="true"
        />
      ))}

      <div className="snp-body">
        <div className="snp-info">
          <p className="snp-eyebrow">{eyebrow}</p>
          <h1 className="snp-title">{title}</h1>
          {(skuText || metaBadge) && (
            <div className="snp-meta-row">
              {metaBadge && <span className="snp-offer-pill">{metaBadge}</span>}
              {skuText && <span className="snp-sku">SKU: {skuText}</span>}
            </div>
          )}
          <p className="snp-desc">{description}</p>
          <div className="snp-thumbs">
            <span className="snp-thumbset" ref={thumbsRef}>
              {views.slice(0, 3).map((vw, i) => (
                <button
                  key={i}
                  type="button"
                  className="snp-thumb"
                  aria-label={`View ${vw.label ?? `photo ${i + 1}`}`}
                  onClick={() => openViewer(i)}
                >
                  <span className="snp-view" style={viewStyle(vw, isStudio)} />
                </button>
              ))}
            </span>
            {more > 0 && (
              <button
                type="button"
                className="snp-more"
                aria-label={`View all ${views.length} photos`}
                onClick={() => openViewer(3)}
              >
                +{more}
              </button>
            )}
          </div>
        </div>

        <div
          className="snp-stage"
          ref={shoeStageRef}
          onPointerDown={onStageDown}
          onPointerMove={onStageMove}
          onPointerUp={onStageUp}
          onPointerCancel={onStageUp}
          onClick={() => {
            if (lastPointer.current === 'touch') openViewer(0);
          }}
        >
          {variants.map((vv, i) => (
            <span
              key={i}
              ref={(el) => {
                wordRefs.current[i] = el;
              }}
              className="snp-word"
              style={{
                ['--t']: tintOf(vv),
                visibility: i === active ? 'visible' : 'hidden',
              }}
              aria-hidden="true"
            >
              {vv.name}
            </span>
          ))}
          <span className="snp-floor" ref={floorRef} aria-hidden="true" />
          <div className="snp-reflects" ref={reflectWrapRef} aria-hidden="true">
            {variants.map((vv, i) => (
              <img
                key={i}
                ref={(el) => {
                  reflectRefs.current[i] = el;
                }}
                className="snp-shoe snp-reflect"
                src={vv.src}
                alt=""
                draggable={false}
                style={{ visibility: i === active ? 'visible' : 'hidden' }}
              />
            ))}
          </div>
          <div className="snp-float" ref={floatRef}>
            <div className="snp-tilt" ref={tiltRef}>
              {variants.map((vv, i) => (
                <img
                  key={i}
                  ref={(el) => {
                    shoeRefs.current[i] = el;
                  }}
                  className="snp-shoe"
                  src={vv.src}
                  alt={i === active ? `${title} in ${vv.name}` : ''}
                  aria-hidden={i === active ? undefined : true}
                  draggable={false}
                  style={{ visibility: i === active ? 'visible' : 'hidden' }}
                />
              ))}
              <span
                className="snp-shoe snp-sheen"
                ref={sheenRef}
                aria-hidden="true"
                style={{
                  WebkitMaskImage: !isStudio
                    ? `url("${variants[active]?.src}")`
                    : undefined,
                  maskImage: !isStudio ? `url("${variants[active]?.src}")` : undefined,
                }}
              />
            </div>
          </div>
          <span className="snp-loupe" ref={loupeRef} aria-hidden="true">
            <span ref={loupeImgRef} />
          </span>
          <span className="snp-hint" data-seen={hintSeen} aria-hidden="true">
            <span className="snp-hint-fine">Hold to zoom</span>
            <span className="snp-hint-touch">Tap to view</span>
          </span>
        </div>

        <div className="snp-buy">
          <span className="snp-label">SIZE / EDITION</span>
          <div className="snp-sizes" role="group" aria-label="Size">
            {sizes.map((s) => (
              <button
                key={s.label}
                type="button"
                className="snp-size"
                aria-pressed={size === s.label}
                disabled={avail(active, s.label).soldOut}
                aria-label={
                  avail(active, s.label).soldOut ? `Size ${s.label}, sold out` : `Size ${s.label}`
                }
                onClick={() => handleSelectSize(s.label)}
              >
                {s.label}
              </button>
            ))}
          </div>
          <span className="snp-stock" data-tone={stockTone} aria-live="polite">
            {stockText}
          </span>
          <div className="snp-row">
            <span className="snp-label">REVIEWS</span>
            <span className="snp-rating">
              <Stars value={stats.rating} />
              <span className="snp-count" ref={countRef} aria-label="reviews">
                ({first.current.reviews})
              </span>
            </span>
          </div>
          <div className="snp-row" aria-live="polite">
            <span className="snp-label">PRICE</span>
            <span className="snp-price" ref={priceRef}>
              {currency + Math.round(first.current.price).toLocaleString('en-US')}
            </span>
          </div>
          <div className="snp-colour-row">
            <span className="snp-label">COLOUR</span>
            <span className="snp-colour-name">{activeVariant?.name}</span>
          </div>
          <div className="snp-swatches" role="group" aria-label="Colour">
            {variants.map((vv, i) => (
              <button
                key={i}
                type="button"
                className="snp-swatch"
                aria-pressed={i === active}
                aria-label={vv.name}
                title={vv.name}
                style={{ ['--sw']: vv.swatch }}
                onClick={() => pick(i)}
              />
            ))}
          </div>
          <div className="snp-actions">
            <button
              type="button"
              className="snp-cta"
              data-state={cart}
              onClick={addToCart}
              disabled={here.soldOut}
              aria-live="polite"
            >
              <span className="snp-cta-idle">{here.soldOut ? 'SOLD OUT' : 'ADD TO CART'}</span>
              <span className="snp-cta-busy" aria-hidden="true">
                <i />
              </span>
              <span className="snp-cta-done">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12.5l4.2 4.2L19 7" />
                </svg>
                ADDED
              </span>
            </button>
            <button
              ref={likeRef}
              type="button"
              className="snp-like"
              aria-pressed={liked}
              aria-label="Save to favourites"
              onClick={like}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={HEART} />
              </svg>
              <span className="snp-burst" ref={burstRef} aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <svg key={i} viewBox="0 0 24 24">
                    <path d={HEART} fill="currentColor" />
                  </svg>
                ))}
              </span>
            </button>
            <span className="snp-pill" ref={pillRef} role="status" aria-live="polite">
              {liked ? <b>♥ </b> : null}
              {likeMsg}
            </span>
          </div>
          {secondaryAction && <div className="mt-3">{secondaryAction}</div>}
        </div>

        <div className="snp-toast" ref={toastRef} role="status" aria-live="polite">
          <i aria-hidden="true" />
          {toast}
          {toastNote && <small>· {toastNote}</small>}
        </div>
      </div>

      {viewer !== null && views[viewer] && (
        <div
          className="snp-viewer"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photos`}
        >
          <button
            type="button"
            className="snp-scrim"
            aria-label="Close photos"
            tabIndex={-1}
            onClick={closeViewer}
          />
          <div className="snp-box" ref={boxRef}>
            <div className="snp-vbar">
              <strong>{views[viewer].label ?? 'Photo'}</strong>
              <span>
                {viewer + 1} / {views.length}
              </span>
              <button
                ref={closeRef}
                type="button"
                className="snp-vbtn snp-close"
                aria-label="Close photos"
                onClick={closeViewer}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <div
              className="snp-frame"
              ref={frameRef}
              data-zoom={vZoom}
              onClick={(e) => {
                if (e.target.closest('button')) return;
                setVZoom((z) => !z);
              }}
              onPointerMove={(e) => {
                if (!vZoom) return;
                const r = e.currentTarget.getBoundingClientRect();
                const el = e.currentTarget.firstElementChild;
                if (el)
                  el.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${
                    ((e.clientY - r.top) / r.height) * 100
                  }%`;
              }}
            >
              <span
                className="snp-view"
                style={{
                  ...viewStyle(views[viewer], false),
                  transform: `${views[viewer].mirror ? 'scaleX(-1) ' : ''}scale(${
                    vZoom ? 2.2 : 1
                  })`,
                }}
                role="img"
                aria-label={`${v?.name} ${views[viewer].label ?? ''}`}
              />
              <button
                type="button"
                className="snp-vbtn snp-nav-l"
                aria-label="Previous photo"
                onClick={() => step(-1)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                className="snp-vbtn snp-nav-r"
                aria-label="Next photo"
                onClick={() => step(1)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
            <div className="snp-rail">
              {views.map((vw, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show ${vw.label ?? `photo ${i + 1}`}`}
                  aria-current={i === viewer}
                  onClick={() => {
                    setVZoom(false);
                    setViewer(i);
                  }}
                >
                  <span className="snp-view" style={viewStyle(vw, isStudio)} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default SneakerProductHero;
