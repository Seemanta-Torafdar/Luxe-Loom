import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { cn } from '@/utils/cn';

export function ProductGallery({ images = [], productName = 'Product' }) {
  const safeImages = images.length > 0 ? images : ['/images/silk-scarf.jpg'];
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const prev = () => setActiveIndex((i) => (i === 0 ? safeImages.length - 1 : i - 1));
  const next = () => setActiveIndex((i) => (i === safeImages.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-3xl border border-borderGray bg-ivory aspect-square">
        <AnimatePresence mode="wait">
          <motion.img
            key={`${safeImages[activeIndex]}-${activeIndex}`}
            src={safeImages[activeIndex]}
            alt={`${productName} view ${activeIndex + 1}`}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>

        <motion.button
          whileTap={{ scale: 0.9 }}
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Enlarge image"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-charcoal shadow-sm backdrop-blur-sm hover:bg-white"
        >
          <Expand className="h-4 w-4" />
        </motion.button>

        {safeImages.length > 1 && (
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

      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                'relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all',
                activeIndex === idx
                  ? 'border-emeraldBrand ring-2 ring-emeraldBrand/20 scale-[1.03]'
                  : 'border-borderGray opacity-75 hover:opacity-100'
              )}
            >
              <img src={img} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <Modal open={zoomOpen} onOpenChange={setZoomOpen} title={productName} className="max-w-2xl">
        <div className="overflow-hidden rounded-2xl bg-ivory">
          <img
            src={safeImages[activeIndex]}
            alt={productName}
            className="w-full max-h-[70vh] object-contain"
          />
        </div>
      </Modal>
    </div>
  );
}
