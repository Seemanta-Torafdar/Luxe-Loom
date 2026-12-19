import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, CreditCard, Lock, MapPin, ShoppingBag, Truck } from 'lucide-react';
import { BANGLADESH_DISTRICTS, PAYMENT_METHODS } from '@/constants/bangladeshDistricts';
import { useAuth, useCart, useStore, useToast } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { OrderSummaryCard } from '@/components/checkout/OrderSummaryCard';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { cn } from '@/utils/cn';

const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Full name is required'),
  phone: z.string().min(10, 'Enter a valid Bangladesh phone number'),
  email: z.string().email('Enter a valid email address'),
  district: z.string().min(2, 'Please select a district'),
  city: z.string().min(2, 'City / Thana is required'),
  address: z.string().min(8, 'Enter your full delivery address'),
  paymentMethod: z.string().min(1, 'Select a payment method'),
});

export function CheckoutPage() {
  const { items, totals, clearCart } = useCart();
  const { createOrder } = useStore();
  const { user, addresses } = useAuth();
  const { showToast } = useToast();
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: user?.name || defaultAddr?.recipient || '',
      phone: user?.phone || defaultAddr?.phone || '+880 17',
      email: user?.email || '',
      district: defaultAddr?.district || 'Dhaka',
      city: defaultAddr?.city || 'Banani',
      address: defaultAddr?.fullAddress || '',
      paymentMethod: PAYMENT_METHODS[0].name,
    },
  });

  const selectedPayment = watch('paymentMethod');

  const onSubmit = (data) => {
    const order = createOrder({
      customerName: data.customerName,
      customerPhone: data.phone,
      customerEmail: data.email,
      district: data.district,
      city: data.city,
      address: data.address,
      paymentMethod: data.paymentMethod,
      shippingMethod: 'Air Express Priority',
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        image: item.image,
        variant: `${item.size} · ${item.color}`,
        quantity: item.quantity,
        chinaPriceCny: item.chinaPriceCny,
        unitBdt: item.unitTotalBdt,
        totalBdt: item.lineTotalBdt,
      })),
      subtotalBdt: totals.grossTotalBdt,
      discountBdt: totals.discountBdt,
      totalBdt: totals.grandTotalBdt,
    });

    clearCart();
    setConfirmedOrder(order);
    showToast({
      title: `Order ${order.id} Confirmed!`,
      description: `Tracking ID: ${order.trackingId}`,
      type: 'success',
    });
  };

  if (confirmedOrder) {
    return (
      <div className="container py-12 max-w-2xl">
        <div className="rounded-3xl border border-emeraldBrand/25 bg-ivory/70 p-6 sm:p-10 text-center space-y-5 shadow-elevated">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emeraldBrand text-white">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-tangerine-600">
              China Import Order Placed
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-forest">
              Thank You, {confirmedOrder.customerName}!
            </h1>
            <p className="mt-2 text-sm text-charcoal/70">
              Your order has been queued at our Guangzhou procurement desk. A confirmation receipt
              was sent to <strong>{confirmedOrder.customerEmail}</strong>.
            </p>
          </div>

          <div className="rounded-2xl border border-borderGray bg-white p-5 grid grid-cols-2 gap-4 text-left text-sm">
            <div>
              <p className="text-xs text-charcoal/55">Order ID</p>
              <p className="font-mono font-bold text-forest">{confirmedOrder.id}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal/55">Tracking ID</p>
              <p className="font-mono font-bold text-emeraldBrand">{confirmedOrder.trackingId}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal/55">Payment Method</p>
              <p className="font-semibold text-charcoal">{confirmedOrder.paymentMethod}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal/55">Total Paid</p>
              <p className="font-bold text-forest tabular-nums">{formatBdt(confirmedOrder.totalBdt)}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Button asChild size="lg">
              <Link to={`/track/${confirmedOrder.trackingId}`}>
                <Truck className="h-4 w-4" />
                <span>Track Live 10-Stage Shipment</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to={`/account/orders/${confirmedOrder.id}`}>View Order Details</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-10 space-y-6">
        <Breadcrumb items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
        <EmptyState
          icon={ShoppingBag}
          title="Your Cart is Empty"
          description="Add curated products from China before proceeding to checkout."
          actionLabel="Explore Catalog"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="container py-6 sm:py-10 space-y-6">
      <Breadcrumb items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />

      <div className="border-b border-borderGray pb-4">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest">
          Secure Bangladesh Checkout
        </h1>
        <p className="text-sm text-charcoal/65 mt-1">
          Doorstep delivery across all 64 districts of Bangladesh.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Delivery Details */}
          <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 space-y-5 shadow-card">
            <div className="flex items-center gap-2 border-b border-borderGray pb-3">
              <MapPin className="h-5 w-5 text-emeraldBrand" />
              <h2 className="text-lg font-bold text-forest">1. Recipient & Delivery Address</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="customerName">Customer Name</Label>
                <Input id="customerName" {...register('customerName')} placeholder="e.g. Amina Rahman" />
                {errors.customerName && (
                  <p className="text-xs text-red-600">{errors.customerName.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" {...register('phone')} placeholder="+880 1712-XXXXXX" />
                {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" {...register('email')} placeholder="you@example.com" />
                {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="district">District</Label>
                <Select id="district" {...register('district')}>
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
                {errors.district && <p className="text-xs text-red-600">{errors.district.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="city">City / Thana / Area</Label>
                <Input id="city" {...register('city')} placeholder="e.g. Banani, Dhanmondi, Uttara" />
                {errors.city && <p className="text-xs text-red-600">{errors.city.message}</p>}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="address">Full Street Address</Label>
                <Textarea
                  id="address"
                  rows={3}
                  {...register('address')}
                  placeholder="House, Road, Flat/Floor, Landmark"
                />
                {errors.address && <p className="text-xs text-red-600">{errors.address.message}</p>}
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 space-y-4 shadow-card">
            <div className="flex items-center gap-2 border-b border-borderGray pb-3">
              <CreditCard className="h-5 w-5 text-emeraldBrand" />
              <h2 className="text-lg font-bold text-forest">2. Payment Method</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((pm) => {
                const active = selectedPayment === pm.name;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setValue('paymentMethod', pm.name, { shouldValidate: true })}
                    className={cn(
                      'flex flex-col justify-between rounded-xl border p-4 text-left transition-all',
                      active
                        ? 'border-emeraldBrand bg-emeraldBrand-50/60 ring-2 ring-emeraldBrand/20'
                        : 'border-borderGray bg-white hover:border-emeraldBrand/50'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-forest">{pm.name}</span>
                      {pm.badge && (
                        <span className="rounded-full bg-tangerine/15 px-2 py-0.5 text-[10px] font-bold text-tangerine-700">
                          {pm.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-charcoal/65">{pm.subtitle}</p>
                  </button>
                );
              })}
            </div>
            {errors.paymentMethod && (
              <p className="text-xs text-red-600">{errors.paymentMethod.message}</p>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="w-full h-12 text-base"
              >
                <Lock className="h-4 w-4" />
                <span>Confirm Order · {formatBdt(totals.grandTotalBdt)}</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <OrderSummaryCard />
        </div>
      </form>
    </div>
  );
}
