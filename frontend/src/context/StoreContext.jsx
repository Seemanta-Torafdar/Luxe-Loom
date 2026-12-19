import { createContext, useContext, useEffect, useState } from 'react';
import { storageService } from '@/services/storageService';
import { INITIAL_PRODUCTS } from '@/mock/products';
import { INITIAL_CATEGORIES } from '@/mock/categories';
import { INITIAL_BRANDS } from '@/mock/brands';
import { INITIAL_CURRENCY_STATE } from '@/mock/currency';
import { INITIAL_SHIPPING_METHODS } from '@/mock/shipping';
import { INITIAL_ORDERS } from '@/mock/orders';
import { INITIAL_CUSTOMERS } from '@/mock/customers';
import { INITIAL_PRODUCT_REQUESTS, INITIAL_BANNERS } from '@/mock/requests';
import { INITIAL_COUPONS } from '@/mock/coupons';
import { INITIAL_REVIEWS } from '@/mock/reviews';
import { INITIAL_NOTIFICATIONS } from '@/mock/notifications';
import { SHIPMENT_STAGES } from '@/constants/trackingSteps';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => storageService.get('products', INITIAL_PRODUCTS));
  const [categories, setCategories] = useState(() =>
    storageService.get('categories', INITIAL_CATEGORIES)
  );
  const [brands, setBrands] = useState(() => storageService.get('brands', INITIAL_BRANDS));
  const [currency, setCurrency] = useState(() =>
    storageService.get('currency', INITIAL_CURRENCY_STATE)
  );
  const [shippingMethods, setShippingMethods] = useState(() =>
    storageService.get('shipping_methods', INITIAL_SHIPPING_METHODS)
  );
  const [orders, setOrders] = useState(() => storageService.get('orders', INITIAL_ORDERS));
  const [customers, setCustomers] = useState(() =>
    storageService.get('customers', INITIAL_CUSTOMERS)
  );
  const [productRequests, setProductRequests] = useState(() =>
    storageService.get('product_requests', INITIAL_PRODUCT_REQUESTS)
  );
  const [coupons, setCoupons] = useState(() => storageService.get('coupons', INITIAL_COUPONS));
  const [banners, setBanners] = useState(() => storageService.get('banners', INITIAL_BANNERS));
  const [reviews, setReviews] = useState(() => storageService.get('reviews', INITIAL_REVIEWS));
  const [notifications, setNotifications] = useState(() =>
    storageService.get('notifications', INITIAL_NOTIFICATIONS)
  );

  useEffect(() => storageService.set('products', products), [products]);
  useEffect(() => storageService.set('categories', categories), [categories]);
  useEffect(() => storageService.set('brands', brands), [brands]);
  useEffect(() => storageService.set('currency', currency), [currency]);
  useEffect(() => storageService.set('shipping_methods', shippingMethods), [shippingMethods]);
  useEffect(() => storageService.set('orders', orders), [orders]);
  useEffect(() => storageService.set('customers', customers), [customers]);
  useEffect(() => storageService.set('product_requests', productRequests), [productRequests]);
  useEffect(() => storageService.set('coupons', coupons), [coupons]);
  useEffect(() => storageService.set('banners', banners), [banners]);
  useEffect(() => storageService.set('reviews', reviews), [reviews]);
  useEffect(() => storageService.set('notifications', notifications), [notifications]);

  // Product CRUD
  const addProduct = (productData) => {
    const id = productData.id || `ll-${Date.now().toString().slice(-4)}`;
    const slug =
      productData.slug ||
      productData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const newProduct = {
      ...productData,
      id,
      slug: `${slug}-${id}`,
      createdAt: new Date().toISOString().slice(0, 10),
      rating: productData.rating || 4.8,
      reviewsCount: productData.reviewsCount || 0,
      popularityScore: productData.popularityScore || 85,
      isPublished: productData.isPublished ?? true,
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id, updates) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const togglePublishProduct = (id) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isPublished: !p.isPublished } : p))
    );
  };

  // Category CRUD
  const addCategory = (catData) => {
    const id = `cat-${Date.now().toString().slice(-4)}`;
    const slug =
      catData.slug ||
      catData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const newCat = {
      ...catData,
      id,
      slug,
      subcategories: catData.subcategories || [],
      featured: catData.featured ?? true,
      productCount: 0,
    };
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  };

  const updateCategory = (id, updates) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  // Brand CRUD
  const addBrand = (brandData) => {
    const newBrand = {
      ...brandData,
      id: `brand-${Date.now().toString().slice(-4)}`,
      verified: true,
      rating: 4.8,
      productsCount: 0,
    };
    setBrands((prev) => [...prev, newBrand]);
    return newBrand;
  };

  const deleteBrand = (id) => {
    setBrands((prev) => prev.filter((b) => b.id !== id));
  };

  // Currency Management
  const updateExchangeRate = (newRate, note = 'Manual Exchange Rate Update') => {
    const numeric = Number(newRate);
    if (!numeric || numeric <= 0) return;
    const now = new Date();
    const entry = {
      id: `cur-${Date.now()}`,
      date: now.toISOString().slice(0, 10),
      rate: numeric,
      note,
      updatedBy: 'Admin Treasury',
    };
    setCurrency((prev) => ({
      ...prev,
      cnyToBdtRate: numeric,
      lastUpdated: now.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
      history: [entry, ...prev.history],
    }));
  };

  const toggleAutoSync = () => {
    setCurrency((prev) => ({ ...prev, autoSyncEnabled: !prev.autoSyncEnabled }));
  };

  // Shipping Management
  const updateShippingMethod = (id, updates) => {
    setShippingMethods((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  };

  const toggleShippingMethod = (id) => {
    setShippingMethods((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: m.status === 'Active' ? 'Inactive' : 'Active' } : m
      )
    );
  };

  // Orders & Tracking
  const createOrder = (orderPayload) => {
    const randomNum = Math.floor(8500 + Math.random() * 1400);
    const id = `LL-2026-${randomNum}`;
    const trackingId = `LL-TRK-${randomNum}BD`;
    const today = new Date().toISOString().slice(0, 10);
    const arrivalDate = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);

    const newOrder = {
      id,
      trackingId,
      date: today,
      ...orderPayload,
      paymentStatus: orderPayload.paymentMethod.includes('Cash on Delivery') ? 'COD Pending' : 'Paid',
      currentStage: 1,
      shipmentStatus: SHIPMENT_STAGES[0].status,
      estimatedArrival: arrivalDate,
      timelineOverrides: {
        1: new Date().toLocaleString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    };
    setOrders((prev) => [newOrder, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Order ${id} Confirmed`,
        message: `Tracking ${trackingId} has been created and queued for China sourcing.`,
        time: 'Just now',
        type: 'order',
        read: false,
      },
      ...prev,
    ]);
    return newOrder;
  };

  const updateOrderStage = (orderId, stageNumber) => {
    const clamped = Math.max(1, Math.min(10, Number(stageNumber)));
    const stageObj = SHIPMENT_STAGES.find((s) => s.step === clamped) || SHIPMENT_STAGES[0];
    const timestamp = new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              currentStage: clamped,
              shipmentStatus: stageObj.status,
              timelineOverrides: {
                ...o.timelineOverrides,
                [clamped]: o.timelineOverrides?.[clamped] || timestamp,
              },
            }
          : o
      )
    );
  };

  const updateOrderPaymentStatus = (orderId, paymentStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, paymentStatus } : o)));
  };

  // Product Requests
  const submitProductRequest = (requestData) => {
    const newReq = {
      id: `REQ-2026-${Math.floor(200 + Math.random() * 799)}`,
      ...requestData,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Reviewing',
      estimatedCny: requestData.estimatedCny || null,
    };
    setProductRequests((prev) => [newReq, ...prev]);
    return newReq;
  };

  const updateRequestStatus = (id, status, estimatedCny) => {
    setProductRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status, estimatedCny: estimatedCny !== undefined ? Number(estimatedCny) : r.estimatedCny }
          : r
      )
    );
  };

  // Coupons & Banners & Reviews & Notifications
  const addCoupon = (couponData) => {
    const newCoupon = {
      id: `cp-${Date.now()}`,
      ...couponData,
      code: couponData.code.toUpperCase().trim(),
      usageCount: 0,
      active: true,
    };
    setCoupons((prev) => [newCoupon, ...prev]);
    return newCoupon;
  };

  const toggleCoupon = (id) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  };

  const validateCoupon = (code, subtotalBdt) => {
    const clean = (code || '').trim().toUpperCase();
    const found = coupons.find((c) => c.code === clean && c.active);
    if (!found) return { valid: false, message: 'Invalid or expired promo code.' };
    if (subtotalBdt < found.minSpendBdt) {
      return {
        valid: false,
        message: `Minimum subtotal of ৳${found.minSpendBdt.toLocaleString()} required for ${found.code}.`,
      };
    }
    const discountBdt =
      found.type === 'percent' ? Math.round((subtotalBdt * found.value) / 100) : found.value;
    return { valid: true, coupon: found, discountBdt };
  };

  const addBanner = (banner) => {
    setBanners((prev) => [{ id: `ban-${Date.now()}`, active: true, ...banner }, ...prev]);
  };

  const toggleBanner = (id) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, active: !b.active } : b)));
  };

  const deleteBanner = (id) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
  };

  const toggleReviewStatus = (id) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: r.status === 'Published' ? 'Hidden' : 'Published' } : r
      )
    );
  };

  const markNotificationRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addCustomerNote = (customer) => {
    setCustomers((prev) => [customer, ...prev]);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        togglePublishProduct,
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        brands,
        addBrand,
        deleteBrand,
        currency,
        updateExchangeRate,
        toggleAutoSync,
        shippingMethods,
        updateShippingMethod,
        toggleShippingMethod,
        orders,
        createOrder,
        updateOrderStage,
        updateOrderPaymentStatus,
        customers,
        addCustomerNote,
        productRequests,
        submitProductRequest,
        updateRequestStatus,
        coupons,
        addCoupon,
        toggleCoupon,
        validateCoupon,
        banners,
        addBanner,
        toggleBanner,
        deleteBanner,
        reviews,
        toggleReviewStatus,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStoreContext() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStoreContext must be used inside StoreProvider');
  return ctx;
}
