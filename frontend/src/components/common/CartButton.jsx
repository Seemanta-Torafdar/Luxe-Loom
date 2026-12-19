import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '@/hooks';
import { cn } from '@/utils/cn';

export function CartButton({ className }) {
  const { totals } = useCart();

  return (
    <Link
      to="/cart"
      aria-label={`Shopping cart with ${totals.itemCount} items`}
      className={cn(
        'relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-borderGray bg-white text-charcoal transition-colors hover:border-emeraldBrand hover:text-emeraldBrand active:scale-95',
        className
      )}
    >
      <ShoppingBag className="h-5 w-5" />
      <AnimatePresence>
        {totals.itemCount > 0 && (
          <motion.span
            key={totals.itemCount}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-tangerine px-1 text-[11px] font-bold text-white shadow-sm tabular-nums"
          >
            {totals.itemCount}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}
