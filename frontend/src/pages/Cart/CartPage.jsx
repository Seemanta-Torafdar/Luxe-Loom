import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/hooks';
import { formatBdt, formatCny } from '@/utils/currency';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { CartSummary } from '@/components/cart/CartSummary';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';

export function CartPage() {
  const { items, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  return (
    <div className="container py-6 sm:py-10 space-y-6">
      <Breadcrumb items={[{ label: 'Shopping Cart' }]} />

      <div className="flex items-center justify-between gap-4 border-b border-borderGray pb-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest">Shopping Cart</h1>
          <p className="text-sm text-charcoal/65 mt-0.5">
            Review your China import items and transparent BDT delivery breakdown.
          </p>
        </div>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearCart} className="text-red-600 hover:bg-red-50">
            Clear Cart
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Cart is Empty"
          description="Explore curated silk, electronics, leather goods, and home ceramics from China."
          actionLabel="Explore Products"
          actionTo="/products"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <AnimatePresence mode="popLayout">
              {items.map((item) => (
                <motion.div
                  layout
                  key={item.key}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -24, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-borderGray bg-white p-4 sm:p-5 shadow-card"
                >
                  <Link to={`/products/${item.productId}`} className="shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-24 w-24 sm:h-28 sm:w-28 rounded-xl object-cover border border-borderGray"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          to={`/products/${item.productId}`}
                          className="text-base font-bold text-forest hover:text-emeraldBrand transition-colors"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs text-charcoal/65">
                          Variant: <strong className="text-charcoal">{item.size}</strong> ·{' '}
                          <strong className="text-charcoal">{item.color}</strong>
                        </p>
                        <p className="mt-1 text-xs text-emeraldBrand font-medium">
                          Unit Price: {formatBdt(item.unitTotalBdt)} ({formatCny(item.chinaPriceCny)})
                        </p>
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.88 }}
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-lg p-2 text-charcoal/45 hover:bg-red-50 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </motion.button>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-borderGray/60 pt-3">
                      <div className="inline-flex h-9 items-center rounded-xl border border-borderGray bg-ivory/60 px-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white active:scale-90 transition-transform"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white active:scale-90 transition-transform"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right tabular-nums">
                        <p className="text-xs text-charcoal/55">Line Total</p>
                        <motion.p
                          key={item.lineTotalBdt}
                          initial={{ scale: 0.94 }}
                          animate={{ scale: 1 }}
                          className="text-lg font-bold text-forest"
                        >
                          {formatBdt(item.lineTotalBdt)}
                        </motion.p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <CartSummary
              ctaLabel="Proceed to Checkout"
              onCtaClick={() => navigate('/checkout')}
            />
          </div>
        </div>
      )}
    </div>
  );
}
