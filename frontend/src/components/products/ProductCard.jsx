import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ShoppingBag, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart, useToast } from '@/hooks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { DeliveryBadge } from '@/components/common/DeliveryBadge';
import { WishlistButton } from '@/components/common/WishlistButton';
import { cn } from '@/utils/cn';

export function ProductCard({ product, className }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [justAdded, setJustAdded] = useState(false);

  const isOutOfStock = product.availability === 'Out of Stock' || product.stock <= 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, {
      size: product.sizes?.[0],
      color: product.colors?.[0]?.name,
      quantity: 1,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
    showToast({
      title: 'Added to Shopping Cart',
      description: `${product.name} (${product.sizes?.[0] || 'Standard'})`,
      type: 'success',
    });
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-borderGray bg-white shadow-card hover:border-emeraldBrand/35 hover:shadow-elevated transition-all duration-300',
        className
      )}
    >
      {/* Image Container with Dual-Image Hover Swap */}
      <Link to={`/products/${product.id}`} className="relative aspect-square overflow-hidden bg-ivory">
        <img
          src={product.images?.[0]}
          alt={product.name}
          loading="lazy"
          className={cn(
            'h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.08]',
            product.images?.[1] ? 'group-hover:opacity-0' : ''
          )}
        />
        {product.images?.[1] && (
          <img
            src={product.images[1]}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 scale-105 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-[1.08]"
          />
        )}

        {/* Subtle bottom gradient reveal on hover */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Top Left Badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {product.discountPercent > 0 && (
            <Badge variant="tangerine" className="text-[11px] font-bold shadow-sm">
              -{product.discountPercent}%
            </Badge>
          )}
          <Badge
            variant={
              product.availability === 'In Stock'
                ? 'success'
                : product.availability === 'Pre-Order'
                ? 'ivory'
                : product.availability === 'Low Stock'
                ? 'warning'
                : 'danger'
            }
            className="text-[10px] backdrop-blur-sm"
          >
            {product.availability}
          </Badge>
        </div>

        {/* Top Right Wishlist */}
        <div className="absolute right-2.5 top-2.5">
          <WishlistButton productId={product.id} productName={product.name} />
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-charcoal/55">
          <span className="truncate font-medium">{product.categoryName}</span>
          <span className="inline-flex items-center gap-0.5 font-semibold text-forest shrink-0">
            <Star className="h-3 w-3 fill-tangerine text-tangerine" />
            {product.rating}
          </span>
        </div>

        <Link to={`/products/${product.id}`} className="mt-1.5 block">
          <h3 className="line-clamp-2 text-sm sm:text-[15px] font-bold text-charcoal group-hover:text-emeraldBrand transition-colors leading-snug min-h-[2.5rem]">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex items-center justify-between gap-2">
          <PriceDisplay
            chinaPriceCny={product.chinaPriceCny}
            shippingBdt={product.shippingBdt}
            serviceChargeBdt={product.serviceChargeBdt}
            originalCnyPrice={product.originalCnyPrice}
            size="sm"
          />
          {product.colors?.length > 0 && (
            <div className="flex items-center -space-x-1 shrink-0" title="Available colors">
              {product.colors.slice(0, 3).map((c) => (
                <span
                  key={c.name}
                  className="h-3.5 w-3.5 rounded-full border border-white ring-1 ring-black/10"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-2.5">
          <DeliveryBadge label={product.estimatedDelivery} className="max-w-full" />
        </div>

        <div className="mt-auto pt-3">
          <Button
            type="button"
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
            variant={justAdded ? 'forest' : 'default'}
            size="sm"
            className="w-full h-10 text-xs sm:text-sm"
          >
            {justAdded ? (
              <motion.span
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="inline-flex items-center gap-1.5"
              >
                <Check className="h-4 w-4 text-tangerine" />
                <span>Added to Cart</span>
              </motion.span>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                <span>{isOutOfStock ? 'Unavailable' : 'Add to Cart'}</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
