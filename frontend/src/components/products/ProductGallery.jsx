import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { cn } from '@/utils/cn';

export function ProductGallery({
  images = [],
  galleryEntries = null,
  productName = 'Product',
  activeColor = null,
  variantBadge = '',
  onSelectColor,
}) {
  const safeEntries = useMemo(() => {
    if (Array.isArray(galleryEntries) && galleryEntries.length > 0) {
      return galleryEntries;
    }
    const list = images.length > 0 ? images : ['/images/silk-scarf.jpg'];
    return list.map((src) => ({ src, colorName: null }));
  }, [galleryEntries, images]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Sync gallery hero back to the active colorway image whenever color changes
  useEffect(() => {
    setActiveIndex(0);
  }, [activeColor?.name, safeEntries[0]?.src]);

  const current = safeEntries[activeIndex] || safeEntries[0];

  const selectIndex = (nextIdx) => {
    const wrapped = (nextIdx + safeEntries.length) % safeEntries.length;
    setActiveIndex(wrapped);
    const chosen = safeEntries[wrapped];
    if (chosen?.colorName && chosen.colorName !== activeColor?.name) {
      onSelectColor?.(chosen.colorName);
    }
  };

  const prev = () => selectIndex(activeIndex - 1);
  const next = () => selectIndex(activeIndex + 1);

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-3xl border border-borderGray bg-ivory aspect-square">
        <AnimatePresence mode="wait">
          <motion.img
            key={`${current?.src}-${activeColor?.name || activeIndex}`}
            src={current?.src}
            alt={`${productName}${activeColor?.name ? ` — ${activeColor.name}` : ''} view ${activeIndex + 1}`}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>

        {(activeColor?.name || variantBadge) && (
          <motion.div
            key={`${activeColor?.name}-${variantBadge}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white/90 px-3 py-1.5 text-xs font-bold text-forest shadow-sm backdrop-blur-md"
          >
            {activeColor?.hex && (
              <span
                className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                style={{ backgroundColor: activeColor.hex }}
              />
            )}
            <span>{variantBadge || activeColor?.name}</span>
          </motion.div>
        )}

        <motion.button
          whileTap={{ scale: 0.9 }}
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Enlarge image"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-charcoal shadow-sm backdrop-blur-sm hover:bg-white"
        >
          <Expand className="h-4 w-4" />
        </motion.button>

        {safeEntries.length > 1 && (
          <>
            <motion.button
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-charcoal shadow-sm hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-charcoal shadow-sm hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </motion.button>
          </>
        )}
      </div>

      {safeEntries.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {safeEntries.map((entry, idx) => (
            <button
              key={`${entry.src}-${idx}`}
              type="button"
              onClick={() => selectIndex(idx)}
              className={cn(
                'group relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all',
                activeIndex === idx
                  ? 'border-emeraldBrand ring-2 ring-emeraldBrand/20 scale-[1.03]'
                  : 'border-borderGray opacity-75 hover:opacity-100'
              )}
              title={entry.colorName || `${productName} ${idx + 1}`}
            >
              <img src={entry.src} alt="" className="h-full w-full object-cover" />
              {entry.colorName && (
                <span className="absolute inset-x-1 bottom-1 truncate rounded-full bg-forest/80 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-sm">
                  {entry.colorName.split(' ')[0]}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <Modal open={zoomOpen} onOpenChange={setZoomOpen} title={productName} className="max-w-2xl">
        <div className="overflow-hidden rounded-2xl bg-ivory">
          <img
            src={current?.src}
            alt={productName}
            className="w-full max-h-[70vh] object-contain"
          />
        </div>
      </Modal>
    </div>
  );
}
