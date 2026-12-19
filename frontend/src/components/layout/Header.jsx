import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Heart,
  LayoutDashboard,
  Menu,
  Plane,
  Search,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useAuth, useWishlist } from '@/hooks';
import { CurrencyBadge } from '@/components/common/CurrencyBadge';
import { CartButton } from '@/components/common/CartButton';
import { SearchBar } from '@/components/common/SearchBar';
import { Navigation } from '@/components/navigation/Navigation';
import { MobileDrawer } from '@/components/navigation/MobileNavigation';

export function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { wishlistIds } = useWishlist();
  const { isAuthenticated, user } = useAuth();

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-forest text-white text-xs">
        <div className="container flex items-center justify-between gap-3 py-2">
          <div className="flex items-center gap-2 sm:gap-3 truncate">
            <span className="inline-flex items-center gap-1.5 font-semibold text-tangerine shrink-0">
              <motion.span
                animate={{ x: [0, 3, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Plane className="h-3.5 w-3.5" />
              </motion.span>
              China → Bangladesh Direct
            </span>
            <span className="hidden sm:inline text-white/70">·</span>
            <span className="hidden sm:inline truncate text-white/90">
              Air Express 7–10 Days · Zero Hidden Customs · Use code{' '}
              <strong className="text-tangerine">LUXE10</strong>
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/track"
              className="inline-flex items-center gap-1 text-white/85 hover:text-tangerine transition-colors"
            >
              <Truck className="h-3.5 w-3.5" />
              <span className="hidden xs:inline">Track Order</span>
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-tangerine transition-colors"
            >
              <LayoutDashboard className="h-3 w-3" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-borderGray bg-white/95 backdrop-blur-md">
        <div className="container flex h-16 sm:h-[72px] items-center justify-between gap-3">
          {/* Left: Mobile menu + Logo */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-borderGray text-charcoal hover:border-emeraldBrand lg:hidden active:scale-95 transition-transform"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to="/" className="group flex items-center gap-2.5 shrink-0">
              <motion.img
                whileHover={{ rotate: -4, scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                src="/icons/logo-mark.svg"
                alt="Luxe & Loom Logo"
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl shadow-sm"
              />
              <div>
                <span className="block font-serif text-xl sm:text-2xl font-bold tracking-tight text-forest leading-none group-hover:text-emeraldBrand transition-colors">
                  Luxe & Loom
                </span>
                <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.18em] text-emeraldBrand mt-0.5">
                  China to Bangladesh
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Search Bar */}
          <div className="hidden md:block flex-1 max-w-md lg:max-w-lg mx-2">
            <SearchBar />
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <CurrencyBadge className="hidden xl:inline-flex" />

            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle mobile search"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-borderGray text-charcoal hover:border-emeraldBrand md:hidden active:scale-95 transition-transform"
            >
              {mobileSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-xl border border-borderGray bg-white text-charcoal hover:border-emeraldBrand hover:text-emeraldBrand transition-colors"
            >
              <Heart className="h-5 w-5" />
              <AnimatePresence>
                {wishlistIds.length > 0 && (
                  <motion.span
                    key={wishlistIds.length}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                    className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emeraldBrand px-1 text-[11px] font-bold text-white tabular-nums"
                  >
                    {wishlistIds.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <CartButton />

            <Link
              to={isAuthenticated ? '/account' : '/login'}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-borderGray bg-ivory/70 px-3 text-sm font-semibold text-forest hover:border-emeraldBrand hover:bg-ivory transition-colors"
            >
              <User className="h-4 w-4 text-emeraldBrand" />
              <span className="hidden sm:inline max-w-[96px] truncate">
                {isAuthenticated ? user?.name?.split(' ')[0] : 'Sign In'}
              </span>
            </Link>
          </div>
        </div>

        {/* Desktop Sub-bar Navigation */}
        <div className="hidden lg:block border-t border-borderGray/70 bg-ivory/50">
          <div className="container flex items-center justify-between py-1.5">
            <Navigation />
            <div className="flex items-center gap-3 text-xs text-charcoal/65">
              <span>Guangzhou QC Hub · Banani Dhaka Showroom</span>
            </div>
          </div>
        </div>

        {/* Expandable Mobile Search Drawer */}
        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-borderGray bg-white md:hidden"
            >
              <div className="p-3">
                <SearchBar onSubmitted={() => setMobileSearchOpen(false)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
