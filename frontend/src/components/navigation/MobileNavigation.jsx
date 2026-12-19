import { AnimatePresence, motion } from 'framer-motion';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Grid2x2,
  Heart,
  Home,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useAuth, useCart, useStore, useWishlist } from '@/hooks';
import { CurrencyBadge } from '@/components/common/CurrencyBadge';
import { cn } from '@/utils/cn';

export function MobileDrawer({ open, onClose }) {
  const { categories } = useStore();
  const { isAuthenticated, user } = useAuth();
  const { wishlistIds } = useWishlist();

  const drawerLinks = [
    { to: '/', label: 'Homepage', icon: Home },
    { to: '/products', label: 'All Products', icon: Package },
    { to: '/categories', label: 'Browse Categories', icon: Grid2x2 },
    { to: '/request-product', label: 'Request a Product', icon: Sparkles },
    { to: '/track', label: 'Shipment Tracking', icon: Truck },
    { to: '/wishlist', label: `Wishlist (${wishlistIds.length})`, icon: Heart },
    { to: '/account', label: isAuthenticated ? `Account (${user?.name?.split(' ')[0]})` : 'Sign In / Account', icon: User },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] bg-forest/50 backdrop-blur-sm lg:hidden"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed inset-y-0 left-0 z-[80] flex w-[84vw] max-w-xs flex-col bg-white shadow-elevated lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-borderGray px-5 py-4 bg-ivory/70">
              <Link to="/" onClick={onClose} className="flex items-center gap-2.5">
                <img src="/icons/logo-mark.svg" alt="Luxe & Loom" className="h-8 w-8 rounded-lg" />
                <div>
                  <span className="block font-serif text-lg font-bold leading-none text-forest">
                    Luxe & Loom
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-emeraldBrand">
                    China → Bangladesh
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="rounded-xl p-2 text-charcoal/70 hover:bg-softGray"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
              <div className="flex items-center justify-between rounded-xl bg-ivory p-3 border border-borderGray/70">
                <span className="text-xs font-medium text-charcoal/70">Live Import Rate</span>
                <CurrencyBadge compact />
              </div>

              <div className="space-y-1">
                {drawerLinks.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.to}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 + idx * 0.025 }}
                    >
                      <NavLink
                        to={item.to}
                        onClick={onClose}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                            isActive
                              ? 'bg-emeraldBrand text-white'
                              : 'text-charcoal hover:bg-softGray'
                          )
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </NavLink>
                    </motion.div>
                  );
                })}
              </div>

              <div>
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-charcoal/45">
                  Shop by Category
                </p>
                <div className="mt-2 space-y-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/categories/${cat.slug}`}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-charcoal/80 hover:bg-ivory hover:text-emeraldBrand"
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs text-charcoal/45">→</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="border-t border-borderGray pt-4 space-y-1">
                <Link
                  to="/about"
                  onClick={onClose}
                  className="block rounded-xl px-3 py-2 text-sm text-charcoal/75 hover:bg-softGray"
                >
                  About Us
                </Link>
                <Link
                  to="/faq"
                  onClick={onClose}
                  className="block rounded-xl px-3 py-2 text-sm text-charcoal/75 hover:bg-softGray"
                >
                  Help & FAQ
                </Link>
                <Link
                  to="/contact"
                  onClick={onClose}
                  className="block rounded-xl px-3 py-2 text-sm text-charcoal/75 hover:bg-softGray"
                >
                  Contact Support
                </Link>
              </div>
            </div>

            <div className="border-t border-borderGray p-4 bg-ivory/60">
              <Link
                to="/admin"
                onClick={onClose}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-emeraldBrand transition-colors"
              >
                <LayoutDashboard className="h-4 w-4 text-tangerine" />
                <span>Open Admin Dashboard</span>
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function MobileBottomNavigation() {
  const { totals } = useCart();
  const { pathname } = useLocation();

  const items = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/products', label: 'Shop', icon: Grid2x2 },
    { to: '/request-product', label: 'Import', icon: Sparkles },
    { to: '/cart', label: 'Cart', icon: ShoppingBag, badge: totals.itemCount },
    { to: '/account', label: 'Account', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-borderGray bg-white/95 backdrop-blur-md safe-bottom md:hidden shadow-[0_-4px_20px_rgba(24,61,53,0.06)]"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.end
            ? pathname === item.to
            : pathname === item.to || pathname.startsWith(`${item.to}/`);

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={cn(
                'relative flex min-h-[58px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors active:scale-95',
                isActive ? 'text-emeraldBrand' : 'text-charcoal/60 hover:text-forest'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-bottom-active"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute top-0 h-[2.5px] w-8 rounded-b-full bg-emeraldBrand"
                />
              )}
              <div className="relative">
                <Icon className="h-5 w-5" />
                <AnimatePresence>
                  {item.badge > 0 && (
                    <motion.span
                      key={item.badge}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                      className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-tangerine px-1 text-[10px] font-bold text-white tabular-nums"
                    >
                      {item.badge}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
