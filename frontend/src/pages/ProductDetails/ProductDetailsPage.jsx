import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { useCart, useStore, useToast, useWishlist } from '@/hooks';
import { useShowcase } from '@/context/ShowcaseContext';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';
import {
  getColorOptionSummary,
  getShowcaseTint,
  resolveProductVariant,
} from '@/utils/variants';
import { SneakerProductHero } from '@/components/ui/sneaker-product-hero';
import { ProductGrid } from '@/components/products/ProductGrid';
import { Button } from '@/components/ui/button';

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, currency } = useStore();
  const { setAmbientTint } = useShowcase();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const product = products.find((p) => p.id === id || p.slug === id);

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || 'Standard');
      setSelectedColor(product.colors?.[0]?.name || 'Default');
    }
  }, [product?.id]);

  const variant = useMemo(
    () => resolveProductVariant(product, selectedSize, selectedColor),
    [product, selectedSize, selectedColor]
  );

  // Sync page header backdrop tint with the currently active colorway
  const resolvedTint = variant ? getShowcaseTint(variant.colorHex) : null;
  useEffect(() => {
    setAmbientTint(resolvedTint);
    return () => setAmbientTint(null);
  }, [resolvedTint, setAmbientTint]);

  // Build stable `variants` prop for SneakerProductHero so GSAP colorway transitions never reset mid-flight
  const heroVariants = useMemo(() => {
    if (!product) return [];
    const colorList =
      product.colors?.length > 0 ? product.colors : [{ name: 'Signature', hex: '#183D35' }];
    const sizeList = product.sizes?.length > 0 ? product.sizes : ['Standard'];

    return colorList.map((c) => {
      const summary = getColorOptionSummary(product, c.name, sizeList[0]);
      const stockMap = {};
      sizeList.forEach((s) => {
        stockMap[s] = resolveProductVariant(product, s, c.name).stock;
      });
      return {
        name: c.name,
        swatch: c.hex,
        tint: getShowcaseTint(c.hex),
        src: summary.activeImage,
        stock: stockMap,
      };
    });
  }, [product]);

  // Recomputes landed BDT price, review count & star rating per size for the selected colourway
  const heroSizes = useMemo(() => {
    if (!product) return [];
    const sizeList = product.sizes?.length > 0 ? product.sizes : ['Standard'];
    const baseRating = Number(product.rating) || 4.8;
    const baseReviews = Number(product.reviewsCount) || 40;

    return sizeList.map((label, idx) => {
      const v = resolveProductVariant(product, label, selectedColor);
      const b = calculateImportBreakdown({
        chinaPriceCny: v.chinaPriceCny,
        exchangeRate: currency.cnyToBdtRate,
        shippingBdt: v.shippingBdt,
        serviceChargeBdt: v.serviceChargeBdt,
        quantity: 1,
      });
      const stepDelta = idx === 0 ? 0 : idx === 1 ? 0.05 : idx === 2 ? 0.1 : -0.05;
      const rated = Math.min(5, Math.max(4.1, Number((baseRating + stepDelta).toFixed(1))));
      const sizeReviews = Math.max(8, Math.round(baseReviews * (1 - idx * 0.12)));

      return {
        label,
        price: b.unitTotalBdt,
        rating: rated,
        reviews: sizeReviews,
        stock: v.stock,
        soldOut: v.stock <= 0,
      };
    });
  }, [product, selectedColor, currency.cnyToBdtRate]);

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

  const breakdown = calculateImportBreakdown({
    chinaPriceCny: variant.chinaPriceCny,
    exchangeRate: currency.cnyToBdtRate,
    shippingBdt: variant.shippingBdt,
    serviceChargeBdt: variant.serviceChargeBdt,
    quantity: 1,
  });

  const isOutOfStock = variant.availability === 'Out of Stock' || variant.stock <= 0;

  const addVariantToCart = (qty = 1, notify = true) => {
    if (isOutOfStock) return;
    addToCart(product, {
      size: variant.size,
      color: variant.color,
      quantity: qty,
      image: variant.activeImage,
      chinaPriceCny: variant.chinaPriceCny,
      shippingBdt: variant.shippingBdt,
      serviceChargeBdt: variant.serviceChargeBdt,
      estimatedDelivery: variant.estimatedDelivery,
      sku: variant.sku,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
    if (notify) {
      showToast({
        title: 'Added to Cart',
        description: `${qty} × ${product.name} (${variant.color}, ${variant.size}) — ${formatBdt(
          breakdown.unitTotalBdt * qty
        )}`,
        type: 'success',
      });
    }
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addVariantToCart(1, false);
    navigate('/checkout');
  };

  const activeTint = getShowcaseTint(variant.colorHex);

  const related = products
    .filter((p) => p.isPublished && p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 4);

  return (
    <div
      className="pb-28 md:pb-14"
      style={{
        backgroundColor: `color-mix(in oklab, ${activeTint} 16%, color-mix(in oklab, #183d35 3%, #faf7f2))`,
        transition: 'background-color 0.8s ease',
      }}
    >
      {/* Interactive GSAP Colorway & Size Product Hero Showcase */}
      <SneakerProductHero
        key={product.id}
        resetKey={product.id}
        mediaMode="studio"
        variants={heroVariants}
        defaultVariant={0}
        defaultSize={variant.size}
        eyebrow={`${product.brand} · ${product.marketplace}`}
        title={product.name}
        description={product.description}
        sizes={heroSizes}
        price={breakdown.unitTotalBdt}
        rating={product.rating}
        reviews={product.reviewsCount}
        currency="৳"
        lowStock={6}
        toast="Shopping Cart Updated"
        likeColor="#F28C28"
        liked={isWishlisted(product.id)}
        metaBadge={variant.discountPercent > 0 ? `-${variant.discountPercent}% Offer` : undefined}
        skuText={variant.sku}
        height="clamp(480px, 58svh, 580px)"
        onVariantChange={(v) => setSelectedColor(v.name)}
        onSizeChange={(s) => setSelectedSize(s)}
        onAddToCart={() => addVariantToCart(1, false)}
        onLikeChange={() => toggleWishlist(product.id)}
        secondaryAction={
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="button"
              variant="tangerine"
              size="sm"
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="rounded-full px-4 h-8 text-[10px] font-extrabold uppercase tracking-wider"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Buy Now · Checkout</span>
            </Button>
          </div>
        }
      />

      {/* Related Products */}
      {related.length > 0 && (
        <section className="relative pt-2 pb-10 sm:pt-3 sm:pb-12">
          <div className="container">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest mb-5">
              Complementary China Finds
            </h2>
            <ProductGrid products={related} />
          </div>
        </section>
      )}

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
            <Button
              size="sm"
              disabled={isOutOfStock}
              onClick={() => addVariantToCart(1, true)}
              className="h-10 px-4"
            >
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
