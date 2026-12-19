import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FilterSidebar } from '@/components/products/FilterSidebar';

export function FilterDrawer({ open, onClose, resultCount, ...filterProps }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] bg-forest/50 backdrop-blur-sm lg:hidden"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed inset-y-0 right-0 z-[80] flex w-[88vw] max-w-sm flex-col bg-white shadow-elevated lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-borderGray px-5 py-4 bg-ivory/70">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-emeraldBrand" />
                <span className="font-bold text-forest">Filter Catalog</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-charcoal/70 hover:bg-softGray"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <FilterSidebar {...filterProps} />
            </div>

            <div className="border-t border-borderGray p-4 bg-white">
              <Button onClick={onClose} className="w-full">
                Show {resultCount} Results
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
