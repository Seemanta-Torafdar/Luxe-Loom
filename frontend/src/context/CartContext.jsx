import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { storageService } from '@/services/storageService';
import { useStoreContext } from '@/context/StoreContext';
import { calculateImportBreakdown } from '@/utils/currency';
import { resolveProductVariant } from '@/utils/variants';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { currency, validateCoupon } = useStoreContext();
  const [items, setItems] = useState(() => storageService.get('cart_items', []));
  const [appliedCouponCode, setAppliedCouponCode] = useState(() =>
    storageService.get('cart_coupon', '')
  );

  useEffect(() => {
    storageService.set('cart_items', items);
  }, [items]);

  useEffect(() => {
    storageService.set('cart_coupon', appliedCouponCode);
  }, [appliedCouponCode]);

  const addToCart = (product, options = {}) => {
    const size = options.size || product.sizes?.[0] || 'Standard';
    const color = options.color || product.colors?.[0]?.name || 'Default';
    const quantity = Math.max(1, Number(options.quantity) || 1);
    const key = `${product.id}__${size}__${color}`;
    const resolved = resolveProductVariant(product, size, color);

    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          sku: options.sku || resolved?.sku || product.sku,
          name: product.name,
          image: options.image || resolved?.activeImage || product.images?.[0] || '/images/silk-scarf.jpg',
          chinaPriceCny: options.chinaPriceCny ?? resolved?.chinaPriceCny ?? product.chinaPriceCny,
          shippingBdt: options.shippingBdt ?? resolved?.shippingBdt ?? product.shippingBdt ?? 300,
          serviceChargeBdt:
            options.serviceChargeBdt ?? resolved?.serviceChargeBdt ?? product.serviceChargeBdt ?? 200,
          estimatedDelivery:
            options.estimatedDelivery ||
            resolved?.estimatedDelivery ||
            product.estimatedDelivery ||
            '10–14 Days',
          size,
          color,
          quantity,
        },
      ];
    });
  };

  const removeFromCart = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const updateQuantity = (key, quantity) => {
    const nextQty = Number(quantity);
    if (nextQty <= 0) {
      removeFromCart(key);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: nextQty } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCouponCode('');
  };

  const computedItems = useMemo(() => {
    return items.map((item) => {
      const breakdown = calculateImportBreakdown({
        chinaPriceCny: item.chinaPriceCny,
        exchangeRate: currency.cnyToBdtRate,
        shippingBdt: item.shippingBdt,
        serviceChargeBdt: item.serviceChargeBdt,
        quantity: item.quantity,
      });
      return {
        ...item,
        unitConvertedBdt: breakdown.unitConvertedBdt,
        unitTotalBdt: breakdown.unitTotalBdt,
        totalConvertedBdt: breakdown.totalConvertedBdt,
        totalShippingBdt: breakdown.totalShippingBdt,
        totalServiceChargeBdt: breakdown.totalServiceChargeBdt,
        lineTotalBdt: breakdown.grandTotalBdt,
      };
    });
  }, [items, currency.cnyToBdtRate]);

  const totals = useMemo(() => {
    const itemCount = computedItems.reduce((sum, i) => sum + i.quantity, 0);
    const totalChinaCny = computedItems.reduce((sum, i) => sum + i.chinaPriceCny * i.quantity, 0);
    const convertedSubtotalBdt = computedItems.reduce((sum, i) => sum + i.totalConvertedBdt, 0);
    const shippingTotalBdt = computedItems.reduce((sum, i) => sum + i.totalShippingBdt, 0);
    const serviceTotalBdt = computedItems.reduce((sum, i) => sum + i.totalServiceChargeBdt, 0);
    const grossTotalBdt = convertedSubtotalBdt + shippingTotalBdt + serviceTotalBdt;

    let discountBdt = 0;
    let activeCoupon = null;
    if (appliedCouponCode && grossTotalBdt > 0) {
      const result = validateCoupon(appliedCouponCode, grossTotalBdt);
      if (result.valid) {
        discountBdt = result.discountBdt;
        activeCoupon = result.coupon;
      }
    }

    const grandTotalBdt = Math.max(0, grossTotalBdt - discountBdt);

    return {
      itemCount,
      totalChinaCny,
      convertedSubtotalBdt,
      shippingTotalBdt,
      serviceTotalBdt,
      grossTotalBdt,
      discountBdt,
      activeCoupon,
      grandTotalBdt,
    };
  }, [computedItems, appliedCouponCode, validateCoupon]);

  const applyCoupon = (code) => {
    const res = validateCoupon(code, totals.grossTotalBdt);
    if (res.valid) {
      setAppliedCouponCode(res.coupon.code);
    }
    return res;
  };

  const removeCoupon = () => setAppliedCouponCode('');

  return (
    <CartContext.Provider
      value={{
        items: computedItems,
        totals,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCartContext must be used inside CartProvider');
  return ctx;
}
