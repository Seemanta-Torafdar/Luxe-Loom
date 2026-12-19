import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useWishlist, useToast } from '@/hooks';
import { cn } from '@/utils/cn';

export function WishlistButton({ productId, productName = 'Item', className, showLabel = false }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const active = isWishlisted(productId);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(productId);
    showToast({
      title: added ? 'Saved to Wishlist' : 'Removed from Wishlist',
      description: productName,
      type: added ? 'success' : 'info',
    });
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.88 }}
      onClick={handleClick}
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emeraldBrand',
        showLabel
          ? 'h-11 px-4 border border-borderGray bg-white text-sm font-semibold hover:border-emeraldBrand'
          : 'h-9 w-9 bg-white/90 backdrop-blur-sm border border-borderGray/80 shadow-sm hover:bg-white',
        active ? 'text-tangerine border-tangerine/40' : 'text-charcoal/70 hover:text-emeraldBrand',
        className
      )}
    >
      <Heart className={cn('h-4 w-4 transition-transform', active && 'fill-tangerine text-tangerine scale-105')} />
      {showLabel && <span>{active ? 'Saved' : 'Wishlist'}</span>}
    </motion.button>
  );
}
