import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, User, X } from 'lucide-react';
import { useAuth, useCart, useStore, useWishlist } from '@/hooks';
import { useShowcase } from '@/context/ShowcaseContext';
import { getShowcaseTint } from '@/utils/variants';
import { SearchBar } from '@/components/common/SearchBar';
import { MobileDrawer } from '@/components/navigation/MobileNavigation';

export function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { products } = useStore();
  const { wishlistIds } = useWishlist();
  const { totals } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { view, ambientTint, openCounter, closeCounter } = useShowcase();
  const isHome = pathname === '/';

  // Match active product colorway tint immediately (works cleanly on SSR & during swatch switches)
  const productMatch = !isHome ? pathname.match(/^\/products\/([^/]+)$/) : null;
  const matchedProduct = productMatch
    ? products.find((p) => p.id === productMatch[1] || p.slug === productMatch[1])
    : null;
  const headerTint = matchedProduct
    ? ambientTint || getShowcaseTint(matchedProduct.colors?.[0]?.hex || '#183D35')
    : null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isHome
            ? '-mb-[60px] sm:-mb-[66px] pt-2.5 sm:pt-3'
            : headerTint
            ? 'py-2 backdrop-blur-md'
            : 'py-2 bg-[#FAF7F2]/90 border-b border-forest/10 backdrop-blur-md'
        }`}
        style={
          headerTint
            ? {
                backgroundColor: `color-mix(in oklab, color-mix(in oklab, ${headerTint} 16%, color-mix(in oklab, #183d35 3%, #faf7f2)) ${scrolled ? '92%' : '100%'}, transparent)`,
                transition: 'background-color 0.8s ease',
              }
            : undefined
        }
      >
        <div className={isHome ? 'sk-header-shell sk-header-shell--home' : 'sk-header-shell'}>
          <div
            className={`flex h-12 sm:h-[52px] items-center justify-between gap-2 rounded-full px-1.5 sm:px-2 border transition-all duration-300 ${
              scrolled || (isHome && view === 'counter') || searchOpen
                ? 'border-forest/15 bg-white/92 backdrop-blur-xl shadow-[0_14px_34px_-16px_rgba(24,61,53,0.28)]'
                : 'border-forest/14 bg-white/82 backdrop-blur-md shadow-[0_12px_28px_-14px_rgba(24,61,53,0.22)]'
            }`}
            style={
              headerTint
                ? {
                    backgroundColor: `color-mix(in oklab, ${headerTint} 10%, rgba(255,255,255,${scrolled || searchOpen ? '0.92' : '0.84'}))`,
                    borderColor: `color-mix(in oklab, ${headerTint} 26%, rgba(24,61,53,0.12))`,
                    transition: 'background-color 0.8s ease, border-color 0.8s ease',
                  }
                : undefined
            }
          >
            {/* Left: Menu + Aligned Brand Lockup */}
            <div className="flex items-center gap-2 shrink-0 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ivory/80 border border-forest/12 text-forest hover:bg-forest hover:text-white active:scale-95 transition-colors shrink-0"
              >
                <Menu className="h-4 w-4" />
              </button>

              <Link to="/" className="group flex items-center gap-2 shrink-0 min-w-0 pr-1">
                <img
                  src="/icons/logo-mark.svg"
                  alt="Luxe & Loom"
                  className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border border-forest/10 shadow-sm shrink-0"
                />
                <div className="min-w-0">
                  <span
                    className="block text-[11px] sm:text-[12.5px] font-black uppercase tracking-[0.12em] text-forest leading-none group-hover:text-emeraldBrand transition-colors truncate"
                    style={{ fontFamily: 'var(--sk-display)' }}
                  >
                    Luxe &amp; Loom
                  </span>
                  <span className="hidden md:block text-[8.5px] font-extrabold uppercase tracking-[0.2em] text-emeraldBrand mt-0.5 leading-none">
                    China → BD
                  </span>
                </div>
              </Link>
            </div>

            {/* Center: Crisp Tracked Uppercase Section / Store Links */}
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-0.5 lg:gap-1"
            >
              {(isHome
                ? [
                    ['#sk-lineup', 'Lineup', false],
                    ['#sk-workflow', 'Workflow', false],
                    ['#sk-lookbook', 'Lookbook', false],
                    ['/products', 'Catalog', true],
                  ]
                : [
                    ['/', 'Home', true],
                    ['/products', 'Catalog', true],
                    ['/request-product', 'Request', true],
                    ['/track', 'Track', true],
                  ]
              ).map(([target, label, isRoute]) =>
                isRoute ? (
                  <Link
                    key={target}
                    to={target}
                    className="inline-flex h-8 items-center rounded-full px-3 text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest/80 hover:bg-forest hover:text-white transition-colors whitespace-nowrap"
                  >
                    {label}
                  </Link>
                ) : (
                  <a
                    key={target}
                    href={target}
                    className="inline-flex h-8 items-center rounded-full px-3 text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest/80 hover:bg-forest hover:text-white transition-colors whitespace-nowrap"
                  >
                    {label}
                  </a>
                )
              )}
            </nav>

            {/* Right: Search, Wishlist, Rolling Cart Pill, Account */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Toggle search"
                aria-expanded={searchOpen}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full border text-[10px] font-extrabold uppercase tracking-[0.15em] transition-colors ${
                  searchOpen
                    ? 'bg-forest text-white border-forest px-3'
                    : 'bg-ivory/80 border-forest/12 text-forest hover:bg-forest hover:text-white w-9 sm:w-auto sm:px-3'
                }`}
              >
                {searchOpen ? <X className="h-3.5 w-3.5" /> : <Search className="h-3.5 w-3.5" />}
                <span className="hidden xl:inline">Search</span>
              </button>

              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-forest/12 bg-ivory/80 text-forest hover:bg-forest hover:text-white transition-colors"
              >
                <Heart className="h-3.5 w-3.5" />
                <AnimatePresence>
                  {wishlistIds.length > 0 && (
                    <motion.span
                      key={wishlistIds.length}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-tangerine px-1 text-[9.5px] font-extrabold text-white tabular-nums"
                    >
                      {wishlistIds.length}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>

              {isHome ? (
                <button
                  type="button"
                  onClick={() => (view === 'counter' ? closeCounter() : openCounter())}
                  aria-label={
                    view === 'counter'
                      ? 'Back to display wall'
                      : `Open 3D counter, ${totals.itemCount} items`
                  }
                  className={`ll-cart-target inline-flex items-center gap-1.5 sm:gap-2 h-9 pl-3 pr-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.16em] text-white transition-all ${
                    totals.itemCount > 0
                      ? 'bg-emeraldBrand shadow-[0_0_0_3px_rgba(242,140,40,0.22)]'
                      : 'bg-forest hover:bg-emeraldBrand'
                  }`}
                >
                  <span>{view === 'counter' ? 'Wall' : 'Cart'}</span>
                  <span
                    className={`sk-count !h-7 !min-w-[26px] text-[10.5px] ${
                      totals.itemCount > 0
                        ? '!bg-tangerine !text-white'
                        : '!bg-white !text-forest'
                    }`}
                  >
                    <span key={totals.itemCount}>{totals.itemCount}</span>
                  </span>
                </button>
              ) : (
                <Link
                  to="/cart"
                  aria-label={`Shopping cart with ${totals.itemCount} items`}
                  className={`ll-cart-target inline-flex items-center gap-1.5 sm:gap-2 h-9 pl-3 pr-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.16em] text-white transition-all ${
                    totals.itemCount > 0 ? 'bg-emeraldBrand' : 'bg-forest hover:bg-emeraldBrand'
                  }`}
                >
                  <span>Cart</span>
                  <span
                    className={`sk-count !h-7 !min-w-[26px] text-[10.5px] ${
                      totals.itemCount > 0
                        ? '!bg-tangerine !text-white'
                        : '!bg-white !text-forest'
                    }`}
                  >
                    <span key={totals.itemCount}>{totals.itemCount}</span>
                  </span>
                </Link>
              )}

              <Link
                to={isAuthenticated ? '/account' : '/login'}
                className="inline-flex h-9 w-9 sm:w-auto items-center justify-center sm:justify-start gap-1.5 rounded-full border border-forest/12 bg-ivory/80 sm:px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-forest hover:bg-forest hover:text-white transition-colors"
                aria-label={isAuthenticated ? `Account: ${user?.name}` : 'Sign In'}
              >
                <User className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline max-w-[74px] truncate">
                  {isAuthenticated ? user?.name?.split(' ')[0] : 'Sign In'}
                </span>
              </Link>
            </div>
          </div>

          {/* Expandable Unified Frosted Pill Search */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="mt-2 rounded-2xl border border-forest/15 bg-white/95 p-2.5 shadow-[0_20px_40px_-16px_rgba(24,61,53,0.28)] backdrop-blur-xl"
              >
                <SearchBar
                  inputClassName="rounded-xl border-forest/15 bg-ivory/75 text-forest placeholder:text-forest/45"
                  onSubmitted={() => setSearchOpen(false)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
