import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  ExternalLink,
  Minus,
  Plane,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Zap,
} from 'lucide-react';
import { useCart, useStore, useToast } from '@/hooks';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { ProductGallery } from '@/components/products/ProductGallery';
import { WishlistButton } from '@/components/common/WishlistButton';
import { DeliveryBadge } from '@/components/common/DeliveryBadge';
import { ProductGrid } from '@/components/products/ProductGrid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/utils/cn';

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, currency, categories } = useStore();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const product = products.find((p) => p.id === id || p.slug === id);

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || 'Standard');
      setSelectedColor(product.colors?.[0]?.name || 'Default');
      setQuantity(1);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="container py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-forest">Product Not Found</h1>
        <p className="text-sm text-charcoal/70">
          This listing may have moved or been archived.
        </p>
        <Button asChild>
          <Link to="/products">Browse All Products</Link>
        </Button>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const breakdown = calculateImportBreakdown({
    chinaPriceCny: product.chinaPriceCny,
    exchangeRate: currency.cnyToBdtRate,
    shippingBdt: product.shippingBdt,
    serviceChargeBdt: product.serviceChargeBdt,
    quantity,
  });

  const isOutOfStock = product.availability === 'Out of Stock' || product.stock <= 0;

  const handleAddToCart = () => {
    addToCart(product, { size: selectedSize, color: selectedColor, quantity });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
    showToast({
      title: 'Added to Cart',
      description: `${quantity} × ${product.name} (${selectedSize}, ${selectedColor})`,
      type: 'success',
    });
  };

  const handleBuyNow = () => {
    addToCart(product, { size: selectedSize, color: selectedColor, quantity });
    navigate('/checkout');
  };

  const related = products
    .filter((p) => p.isPublished && p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 4);

  return (
    <div className="pb-28 md:pb-14">
      <div className="container py-6 sm:py-8 space-y-8">
        <Breadcrumb
          items={[
            { label: 'Products', to: '/products' },
            ...(category ? [{ label: category.name, to: `/categories/${category.slug}` }] : []),
            { label: product.name },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Gallery */}
          <div className="lg:col-span-6">
            <ProductGallery images={product.images} productName={product.name} />
          </div>

          {/* Right: Info, Pricing Breakdown & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">{product.brand}</Badge>
                <Badge variant="ivory">{product.marketplace}</Badge>
                {product.discountPercent > 0 && (
                  <Badge variant="tangerine">-{product.discountPercent}% Offer</Badge>
                )}
              </div>

              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-forest leading-tight">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-charcoal/70">
                <span className="inline-flex items-center gap-1 font-semibold text-forest">
                  <Star className="h-4 w-4 fill-tangerine text-tangerine" />
                  {product.rating} ({product.reviewsCount} reviews)
                </span>
                <span>SKU: {product.sku}</span>
                <span className="font-semibold text-emeraldBrand">
                  {product.availability} ({product.stock} left)
                </span>
              </div>

              <p className="text-sm sm:text-base text-charcoal/75 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Transparent Import Pricing Breakdown Box */}
            <div className="rounded-2xl border border-emeraldBrand/25 bg-ivory/80 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emeraldBrand">
                  China-to-Bangladesh Pricing Breakdown
                </span>
                <DeliveryBadge label={product.estimatedDelivery} />
              </div>

              <div className="space-y-2 text-sm tabular-nums pt-1">
                <div className="flex justify-between text-charcoal/75">
                  <span>China Price {quantity > 1 ? `(×${quantity})` : ''}</span>
                  <span className="font-bold text-forest">{formatCny(breakdown.totalChinaCny)}</span>
                </div>
                <div className="flex justify-between text-charcoal/75">
                  <span>Exchange Rate</span>
                  <span className="font-semibold text-charcoal">
                    1 CNY = ৳{breakdown.exchangeRate}
                  </span>
                </div>
                <div className="flex justify-between text-charcoal/75">
                  <span>Converted Price</span>
                  <span className="font-semibold text-charcoal">
                    {formatBdt(breakdown.totalConvertedBdt)}
                  </span>
                </div>
                <div className="flex justify-between text-charcoal/75">
                  <span>Shipping</span>
                  <span className="font-semibold text-charcoal">
                    {formatBdt(breakdown.totalShippingBdt)}
                  </span>
                </div>
                <div className="flex justify-between text-charcoal/75">
                  <span>Service Charge</span>
                  <span className="font-semibold text-charcoal">
                    {formatBdt(breakdown.totalServiceChargeBdt)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-borderGray pt-2.5">
                  <span className="text-base font-bold text-forest">Total</span>
                  <motion.span
                    key={breakdown.grandTotalBdt}
                    initial={{ scale: 0.92, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                    className="text-2xl sm:text-3xl font-bold text-emeraldBrand"
                  >
                    {formatBdt(breakdown.grandTotalBdt)}
                  </motion.span>
                </div>
              </div>
            </div>

            {/* Variants: Sizes */}
            {product.sizes?.length > 0 && (
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal/65">
                  Available Sizes / Editions:{' '}
                  <span className="text-forest">{selectedSize}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        'min-h-[42px] rounded-xl border px-4 py-2 text-sm font-semibold transition-all',
                        selectedSize === size
                          ? 'border-emeraldBrand bg-emeraldBrand text-white shadow-sm'
                          : 'border-borderGray bg-white text-charcoal hover:border-emeraldBrand'
                      )}
                    >
                      {size}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Variants: Colors */}
            {product.colors?.length > 0 && (
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal/65">
                  Available Colors:{' '}
                  <span className="text-forest">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((c) => {
                    const active = selectedColor === c.name;
                    return (
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={cn(
                          'inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all',
                          active
                            ? 'border-emeraldBrand bg-emeraldBrand-50 text-forest ring-2 ring-emeraldBrand/20 font-semibold'
                            : 'border-borderGray bg-white text-charcoal hover:border-emeraldBrand'
                        )}
                      >
                        <span
                          className="flex h-4 w-4 items-center justify-center rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        >
                          {active && <Check className="h-2.5 w-2.5 text-white drop-shadow" />}
                        </span>
                        <span>{c.name}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & CTA Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex h-12 items-center rounded-xl border border-borderGray bg-white px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-charcoal hover:bg-softGray active:scale-90 transition-transform"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-charcoal hover:bg-softGray active:scale-90 transition-transform"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <WishlistButton
                  productId={product.id}
                  productName={product.name}
                  showLabel
                  className="h-12"
                />

                {product.sourceUrl && (
                  <a
                    href={product.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-12 items-center gap-1.5 rounded-xl border border-borderGray px-4 text-xs font-semibold text-charcoal/75 hover:border-emeraldBrand hover:text-emeraldBrand"
                  >
                    <span>Source Ref</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button
                  type="button"
                  size="lg"
                  variant={justAdded ? 'forest' : 'default'}
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  className="h-12"
                >
                  {justAdded ? (
                    <motion.span
                      initial={{ scale: 0.85 }}
                      animate={{ scale: 1 }}
                      className="inline-flex items-center gap-2"
                    >
                      <Check className="h-4 w-4 text-tangerine" />
                      <span>Added to Cart</span>
                    </motion.span>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="tangerine"
                  size="lg"
                  disabled={isOutOfStock}
                  onClick={handleBuyNow}
                  className="h-12"
                >
                  <Zap className="h-4 w-4" />
                  <span>Buy Now</span>
                </Button>
              </div>
            </div>

            {/* Specifications & Shipping Tabs */}
            <Tabs defaultValue="specs" className="pt-2">
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger value="specs">Specifications</TabsTrigger>
                <TabsTrigger value="shipping">Shipping Information</TabsTrigger>
              </TabsList>

              <TabsContent value="specs">
                <div className="rounded-2xl border border-borderGray bg-white divide-y divide-borderGray/70">
                  {(product.specifications || []).map((spec) => (
                    <div key={spec.label} className="grid grid-cols-3 gap-3 px-4 py-3 text-sm">
                      <span className="font-semibold text-charcoal/65">{spec.label}</span>
                      <span className="col-span-2 font-medium text-charcoal">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="shipping">
                <div className="rounded-2xl border border-borderGray bg-ivory/60 p-5 space-y-3 text-sm text-charcoal/80">
                  <div className="flex items-start gap-3">
                    <Plane className="h-5 w-5 text-emeraldBrand shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-forest">{product.estimatedDelivery}</p>
                      <p className="text-xs text-charcoal/65 mt-0.5">
                        Dispatched via Guangzhou Baiyun Export Terminal to Hazrat Shahjalal Int&apos;l
                        Airport, Dhaka.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 text-tangerine shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-forest">QC Inspection & Customs Included</p>
                      <p className="text-xs text-charcoal/65 mt-0.5">
                        Your ৳{product.shippingBdt} shipping + ৳{product.serviceChargeBdt} service
                        cover covers China QC photography, export repacking, and Bangladesh customs
                        clearance.
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="pt-8 border-t border-borderGray">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest mb-5">
              Complementary China Finds
            </h2>
            <ProductGrid products={related} />
          </section>
        )}
      </div>

      {/* Mobile Sticky Add-to-Cart Bar */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.3 }}
        className="fixed bottom-[58px] left-0 right-0 z-30 border-t border-borderGray bg-white/95 backdrop-blur-md px-4 py-2.5 shadow-soft md:hidden"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-charcoal/60">
              {formatCny(breakdown.totalChinaCny)} · Total Landed
            </p>
            <p className="text-lg font-bold text-emeraldBrand tabular-nums leading-none">
              {formatBdt(breakdown.grandTotalBdt)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" disabled={isOutOfStock} onClick={handleAddToCart} className="h-10 px-4">
              {justAdded ? 'Added ✓' : 'Add to Cart'}
            </Button>
            <Button
              size="sm"
              variant="tangerine"
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="h-10 px-4"
            >
              Buy Now
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
