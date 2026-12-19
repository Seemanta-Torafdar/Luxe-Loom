import { createContext, useContext, useEffect, useState } from 'react';
import { storageService } from '@/services/storageService';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlistIds, setWishlistIds] = useState(() =>
    storageService.get('wishlist_ids', ['ll-101', 'll-103'])
  );

  useEffect(() => {
    storageService.set('wishlist_ids', wishlistIds);
  }, [wishlistIds]);

  const isWishlisted = (productId) => wishlistIds.includes(productId);

  const toggleWishlist = (productId) => {
    let added = false;
    setWishlistIds((prev) => {
      if (prev.includes(productId)) {
        added = false;
        return prev.filter((id) => id !== productId);
      }
      added = true;
      return [productId, ...prev];
    });
    return added;
  };

  const clearWishlist = () => setWishlistIds([]);

  return (
    <WishlistContext.Provider
      value={{ wishlistIds, isWishlisted, toggleWishlist, clearWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlistContext() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlistContext must be used inside WishlistProvider');
  return ctx;
}
