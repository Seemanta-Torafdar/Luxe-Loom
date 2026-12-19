import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MapPin, Phone, Send, ShieldCheck } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LiquidFooterBanner } from '@/components/liquid/LiquidFooterBanner';

const newsletterSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export function Footer() {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(newsletterSchema) });

  const onSubscribe = (data) => {
    showToast({
      title: 'Welcome to Luxe & Loom Insider',
      description: `Daily China drops and FX alerts will be sent to ${data.email}.`,
      type: 'success',
    });
    reset();
  };

  return (
    <footer className="border-t border-borderGray bg-forest text-white pb-20 md:pb-0">
      {/* Newsletter Strip */}
      <div className="border-b border-white/10 bg-emeraldBrand-800/60">
        <div className="container py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-tangerine/20 px-3 py-1 text-xs font-semibold text-tangerine">
              <Mail className="h-3.5 w-3.5" />
              Weekly Curated Drops
            </span>
            <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-white">
              Receive China-to-Bangladesh Arrivals & FX Alerts
            </h3>
            <p className="mt-1 text-sm text-white/75">
              Early access to Hangzhou silk, Shenzhen audio, and seasonal freight discounts.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubscribe)}
            className="w-full max-w-md space-y-1.5"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Input
                type="email"
                placeholder="Enter your email address"
                {...register('email')}
                className="h-12 border-white/20 bg-white/10 text-white placeholder:text-white/55 focus-visible:ring-tangerine"
              />
              <Button type="submit" variant="tangerine" size="lg" className="h-12 shrink-0">
                <span>Subscribe</span>
                <Send className="h-4 w-4" />
              </Button>
            </div>
            {errors.email && <p className="text-xs text-tangerine">{errors.email.message}</p>}
          </form>
        </div>
      </div>

      {/* Main Columns */}
      <div className="container py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img src="/icons/logo-mark.svg" alt="Luxe & Loom" className="h-10 w-10 rounded-xl" />
            <div>
              <span className="block font-serif text-2xl font-bold text-white leading-none">
                Luxe & Loom
              </span>
              <span className="text-[11px] uppercase tracking-[0.2em] text-tangerine">
                Discover China. Shop in Bangladesh.
              </span>
            </div>
          </Link>
          <p className="text-sm text-white/75 leading-relaxed max-w-sm">
            Bangladesh&apos;s premier cross-border shopping & sourcing concierge. Every parcel is
            inspected at our Guangzhou warehouse and delivered straight to your doorstep with upfront
            BDT pricing.
          </p>
          <div className="space-y-2 text-xs text-white/75">
            <p className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-tangerine shrink-0 mt-0.5" />
              <span>Dhaka: {BRAND.dhakaAddress}</span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-emeraldBrand-300 shrink-0 mt-0.5" />
              <span>China Hub: {BRAND.guangzhouAddress}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-tangerine shrink-0" />
              <span>{BRAND.phone}</span>
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-tangerine">Shop</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li><Link to="/products" className="hover:text-white transition-colors">All Products</Link></li>
            <li><Link to="/categories" className="hover:text-white transition-colors">Categories</Link></li>
            <li><Link to="/request-product" className="hover:text-white transition-colors">Request a Product</Link></li>
            <li><Link to="/wishlist" className="hover:text-white transition-colors">Saved Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
            <li><Link to="/checkout" className="hover:text-white transition-colors">Checkout</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-tangerine">Customer Care</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li><Link to="/track" className="hover:text-white transition-colors">Shipment Tracking</Link></li>
            <li><Link to="/account" className="hover:text-white transition-colors">My Dashboard</Link></li>
            <li><Link to="/account/orders" className="hover:text-white transition-colors">My Orders</Link></li>
            <li><Link to="/login" className="hover:text-white transition-colors">Customer Login</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Create Account</Link></li>
            <li><Link to="/admin" className="hover:text-tangerine transition-colors font-semibold">Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-tangerine">Company & Legal</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
          </ul>
        </div>
      </div>

      {/* Molten Ink Interactive Sign-Off Band */}
      <LiquidFooterBanner />

      {/* Bottom Legal & Payment Badges */}
      <div className="border-t border-white/10 bg-emeraldBrand-900/50">
        <div className="container py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-tangerine" />
            <span>© {new Date().getFullYear()} Luxe & Loom Cross-Border Commerce Ltd. Dhaka & Guangzhou.</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {['bKash', 'Nagad', 'Rocket', 'Visa / MasterCard', 'Cash on Delivery'].map((pm) => (
              <span
                key={pm}
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/85"
              >
                {pm}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
