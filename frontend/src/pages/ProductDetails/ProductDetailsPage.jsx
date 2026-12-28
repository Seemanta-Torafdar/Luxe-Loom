import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  ExternalLink,
  Minus,
  Plane,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Zap,
} from 'lucide-react';
import { useCart, useStore, useToast } from '@/hooks';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';
import {
  getColorOptionSummary,
  getSizeOptionSummary,
  resolveProductVariant,
} from '@/utils/variants';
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

  const variant = useMemo(
    () => resolveProductVariant(product, selectedSize, selectedColor),
    [product, selectedSize, selectedColor]
  );

  // Keep quantity within variant stock if the user switches to a smaller-stock size/color
  useEffect(() => {
    if (variant && variant.stock > 0 && quantity > variant.stock) {
      setQuantity(variant.stock);
    }
  }, [variant?.stock, quantity]);

  if (!product || !variant) {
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
    chinaPriceCny: variant.chinaPriceCny,
    exchangeRate: currency.cnyToBdtRate,
    shippingBdt: variant.shippingBdt,
    serviceChargeBdt: variant.serviceChargeBdt,
    quantity,
  });

  const originalUnitBdt =
    variant.originalCnyPrice && variant.originalCnyPrice > variant.chinaPriceCny
      ? Math.round(variant.originalCnyPrice * currency.cnyToBdtRate) +
        variant.shippingBdt +
        variant.serviceChargeBdt
      : null;

  const totalSavingsBdt =
    originalUnitBdt && originalUnitBdt > breakdown.unitTotalBdt
      ? (originalUnitBdt - breakdown.unitTotalBdt) * quantity
      : 0;

  const isOutOfStock = variant.availability === 'Out of Stock' || variant.stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, {
      size: variant.size,
      color: variant.color,
      quantity,
      image: variant.activeImage,
      chinaPriceCny: variant.chinaPriceCny,
      shippingBdt: variant.shippingBdt,
      serviceChargeBdt: variant.serviceChargeBdt,
      estimatedDelivery: variant.estimatedDelivery,
      sku: variant.sku,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
    showToast({
      title: 'Added to Cart',
      description: `${quantity} × ${product.name} (${variant.color}, ${variant.size}) — ${formatBdt(
        breakdown.grandTotalBdt
      )}`,
      type: 'success',
    });
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, {
      size: variant.size,
      color: variant.color,
      quantity,
      image: variant.activeImage,
      chinaPriceCny: variant.chinaPriceCny,
      shippingBdt: variant.shippingBdt,
      serviceChargeBdt: variant.serviceChargeBdt,
      estimatedDelivery: variant.estimatedDelivery,
      sku: variant.sku,
    });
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
          {/* Left: Dynamic Color-Synced Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <ProductGallery
              images={variant.galleryImages}
              galleryEntries={variant.galleryEntries}
              productName={product.name}
              activeColor={{ name: variant.color, hex: variant.colorHex }}
              variantBadge={`${variant.color} · ${variant.size}`}
              onSelectColor={(colorName) => setSelectedColor(colorName)}
            />
          </div>

          {/* Right: Dynamic Variant Selector, Pricing Breakdown & Details */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">{product.brand}</Badge>
                <Badge variant="ivory">{product.marketplace}</Badge>
                {variant.discountPercent > 0 && (
                  <Badge variant="tangerine">-{variant.discountPercent}% Offer</Badge>
                )}
              </div>

              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-forest leading-tight">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-charcoal/70">
                <span className="inline-flex items-center gap-1 font-semibold text-forest">
                  <Star className="h-4 w-4 fill-tangerine text-tangerine" />
                  {product.rating} ({product.reviewsCount} reviews)
                </span>
                <span className="font-mono text-xs font-semibold text-charcoal/75 bg-softGray px-2 py-0.5 rounded-md">
                  SKU: {variant.sku}
                </span>
                <span
                  className={cn(
                    'font-semibold',
                    isOutOfStock
                      ? 'text-red-600'
                      : variant.availability === 'Low Stock'
                      ? 'text-tangerine-600'
                      : 'text-emeraldBrand'
                  )}
                >
                  {variant.availability} ({variant.stock} left)
                </span>
              </div>

              {/* Dynamic Live Price Summary Strip */}
              <div className="flex flex-wrap items-baseline gap-2.5 pt-1 tabular-nums">
                <motion.span
                  key={breakdown.unitTotalBdt}
                  initial={{ scale: 0.94, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-2xl sm:text-3xl font-extrabold text-emeraldBrand"
                >
                  {formatBdt(breakdown.unitTotalBdt)}
                </motion.span>
                <span className="text-sm font-bold text-forest">
                  ({formatCny(variant.chinaPriceCny)})
                </span>
                {originalUnitBdt && originalUnitBdt > breakdown.unitTotalBdt && (
                  <>
                    <span className="text-sm text-charcoal/45 line-through">
                      {formatBdt(originalUnitBdt)}
                    </span>
                    <span className="rounded-full bg-tangerine/15 px-2.5 py-0.5 text-xs font-bold text-tangerine-700">
                      Save {formatBdt(originalUnitBdt - breakdown.unitTotalBdt)}
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm sm:text-base text-charcoal/75 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Variants: Colors with Live Photo Swatch Preview */}
            {product.colors?.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-charcoal/65">
                    Colorway: <span className="text-forest">{selectedColor}</span>
                  </label>
                  <span className="text-[11px] font-semibold text-emeraldBrand tabular-nums">
                    {variant.stock} units in {selectedColor}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((c) => {
                    const active = selectedColor === c.name;
                    const colorSummary = getColorOptionSummary(product, c.name, selectedSize);
                    const deltaCny = colorSummary.chinaPriceCny - getSizeOptionSummary(product, selectedSize, product.colors?.[0]?.name).chinaPriceCny;

                    return (
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={cn(
                          'inline-flex min-h-[46px] items-center gap-2.5 rounded-xl border p-1.5 pr-3.5 text-sm transition-all',
                          active
                            ? 'border-emeraldBrand bg-emeraldBrand-50 text-forest ring-2 ring-emeraldBrand/20 font-semibold shadow-sm'
                            : 'border-borderGray bg-white text-charcoal hover:border-emeraldBrand'
                        )}
                      >
                        <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-black/10 bg-ivory">
                          <img
                            src={colorSummary.activeImage}
                            alt={c.name}
                            className="h-full w-full object-cover"
                          />
                        </span>
                        <span
                          className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-black/20"
                          style={{ backgroundColor: c.hex }}
                        >
                          {active && <Check className="h-2 w-2 text-white drop-shadow" />}
                        </span>
                        <span className="text-xs sm:text-sm">{c.name}</span>
                        {deltaCny !== 0 && (
                          <span className="rounded-full bg-tangerine/15 px-1.5 py-0.5 text-[10px] font-bold text-tangerine-700 tabular-nums">
                            {deltaCny > 0 ? `+¥${deltaCny}` : `-¥${Math.abs(deltaCny)}`}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Variants: Sizes / Editions with Per-Size Live Pricing */}
            {product.sizes?.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-charcoal/65">
                    Size / Edition: <span className="text-forest">{selectedSize}</span>
                  </label>
                  {variant.sizeMeasurement && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-charcoal/65">
                      <Ruler className="h-3 w-3 text-emeraldBrand shrink-0" />
                      <span>{variant.sizeMeasurement}</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const optionSummary = getSizeOptionSummary(product, size, selectedColor);
                    const optionBreakdown = calculateImportBreakdown({
                      chinaPriceCny: optionSummary.chinaPriceCny,
                      exchangeRate: currency.cnyToBdtRate,
                      shippingBdt: optionSummary.shippingBdt,
                      serviceChargeBdt: optionSummary.serviceChargeBdt,
                      quantity: 1,
                    });
                    const sizeOut = optionSummary.stock <= 0;
                    const active = selectedSize === size;

                    return (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        key={size}
                        type="button"
                        disabled={sizeOut}
                        onClick={() => setSelectedSize(size)}
                        className={cn(
                          'flex flex-col items-start justify-center min-h-[46px] rounded-xl border px-3.5 py-1.5 text-left transition-all',
                          sizeOut
                            ? 'opacity-45 cursor-not-allowed border-borderGray bg-softGray text-charcoal/50 line-through'
                            : active
                            ? 'border-emeraldBrand bg-emeraldBrand text-white shadow-sm'
                            : 'border-borderGray bg-white text-charcoal hover:border-emeraldBrand'
                        )}
                      >
                        <span className="text-xs sm:text-sm font-bold leading-tight">{size}</span>
                        <span
                          className={cn(
                            'text-[10.5px] font-semibold tabular-nums leading-tight mt-0.5',
                            active ? 'text-white/85' : 'text-emeraldBrand'
                          )}
                        >
                          {formatCny(optionSummary.chinaPriceCny)} ·{' '}
                          {formatBdt(optionBreakdown.unitTotalBdt)}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dynamic China-to-Bangladesh Pricing Breakdown Box */}
            <div className="rounded-2xl border border-emeraldBrand/25 bg-ivory/80 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emeraldBrand">
                  China-to-Bangladesh Pricing Breakdown
                </span>
                <DeliveryBadge label={variant.estimatedDelivery} />
              </div>

              <div className="space-y-2 text-sm tabular-nums pt-1">
                <div className="flex justify-between text-charcoal/75">
                  <span>
                    China Price ({variant.size} · {variant.color}
                    {quantity > 1 ? ` ×${quantity}` : ''})
                  </span>
                  <span className="font-bold text-forest">
                    {variant.originalCnyPrice && variant.originalCnyPrice > variant.chinaPriceCny && (
                      <span className="mr-2 font-normal text-xs text-charcoal/45 line-through">
                        {formatCny(variant.originalCnyPrice * quantity)}
                      </span>
                    )}
                    {formatCny(breakdown.totalChinaCny)}
                  </span>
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
                  <div>
                    <span className="text-base font-bold text-forest">Total Landed</span>
                    {quantity > 1 && (
                      <span className="block text-[11px] font-medium text-charcoal/55">
                        {formatBdt(breakdown.unitTotalBdt)} per piece
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <motion.span
                      key={breakdown.grandTotalBdt}
                      initial={{ scale: 0.92, opacity: 0.7 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                      className="text-2xl sm:text-3xl font-bold text-emeraldBrand"
                    >
                      {formatBdt(breakdown.grandTotalBdt)}
                    </motion.span>
                    {totalSavingsBdt > 0 && (
                      <span className="block text-[11px] font-bold text-tangerine-600">
                        You save {formatBdt(totalSavingsBdt)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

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
                    disabled={variant.stock > 0 && quantity >= variant.stock}
                    onClick={() =>
                      setQuantity((q) => (variant.stock > 0 ? Math.min(variant.stock, q + 1) : q + 1))
                    }
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-charcoal hover:bg-softGray active:scale-90 transition-transform disabled:opacity-35 disabled:cursor-not-allowed"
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

            {/* Live Variant Specifications & Shipping Tabs */}
            <Tabs defaultValue="specs" className="pt-2">
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger value="specs">Specifications</TabsTrigger>
                <TabsTrigger value="shipping">Shipping Information</TabsTrigger>
              </TabsList>

              <TabsContent value="specs">
                <div className="rounded-2xl border border-borderGray bg-white divide-y divide-borderGray/70">
                  {variant.specifications.map((spec) => (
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
                      <p className="font-bold text-forest">{variant.estimatedDelivery}</p>
                      <p className="text-xs text-charcoal/65 mt-0.5">
                        Dispatched via Guangzhou Baiyun Export Terminal to Hazrat Shahjalal Int&apos;l
                        Airport, Dhaka ({variant.color} · {variant.size}).
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 text-tangerine shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-forest">QC Inspection & Customs Included</p>
                      <p className="text-xs text-charcoal/65 mt-0.5">
                        Your ৳{variant.shippingBdt} shipping + ৳{variant.serviceChargeBdt} service
                        charge covers China QC photography, export repacking, and Bangladesh customs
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
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-charcoal/60 truncate">
              {formatCny(breakdown.totalChinaCny)} · {variant.color} · {variant.size}
            </p>
            <p className="text-lg font-bold text-emeraldBrand tabular-nums leading-none">
              {formatBdt(breakdown.grandTotalBdt)}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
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
