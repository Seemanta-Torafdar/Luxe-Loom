import { Heart } from 'lucide-react';
import { useStore, useWishlist } from '@/hooks';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { ProductGrid } from '@/components/products/ProductGrid';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';

export function WishlistPage({ embedded = false }) {
  const { products } = useStore();
  const { wishlistIds, clearWishlist } = useWishlist();

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className={embedded ? 'space-y-5' : 'container py-6 sm:py-10 space-y-6'}>
      {!embedded && <Breadcrumb items={[{ label: 'Wishlist' }]} />}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderGray pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-forest">
            Saved Wishlist ({savedProducts.length})
          </h1>
          <p className="text-sm text-charcoal/65 mt-0.5">
            Curated China finds saved for your next import order.
          </p>
        </div>
        {savedProducts.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearWishlist} className="text-red-600">
            Clear Wishlist
          </Button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your Wishlist is Empty"
          description="Tap the heart icon on any product to save it here."
          actionLabel="Discover Products"
          actionTo="/products"
        />
      ) : (
        <ProductGrid products={savedProducts} />
      )}
    </div>
  );
}
