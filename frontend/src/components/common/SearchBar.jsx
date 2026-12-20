import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { useStore } from '@/hooks';
import { formatBdt, calculateImportBreakdown } from '@/utils/currency';
import { cn } from '@/utils/cn';

export function SearchBar({
  className,
  inputClassName,
  placeholder = 'Search China products, silk, electronics, 1688 URL...',
  onSubmitted,
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const { products, currency } = useStore();
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const suggestions =
    query.trim().length >= 2
      ? products
          .filter(
            (p) =>
              p.isPublished &&
              (p.name.toLowerCase().includes(query.toLowerCase()) ||
                p.categoryName.toLowerCase().includes(query.toLowerCase()) ||
                p.brand.toLowerCase().includes(query.toLowerCase()))
          )
          .slice(0, 5)
      : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      navigate(`/request-product?url=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
    onSubmitted?.();
  };

  return (
    <div ref={wrapperRef} className={cn('relative w-full', className)}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-charcoal/45" />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className={cn(
            'h-11 w-full rounded-xl border border-borderGray/80 bg-white/75 backdrop-blur-sm pl-10 pr-20 text-sm text-charcoal transition-all placeholder:text-charcoal/50 focus:border-emeraldBrand focus:bg-white focus:outline-none focus:ring-2 focus:ring-emeraldBrand/20',
            inputClassName
          )}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-14 rounded-md p-1 text-charcoal/45 hover:text-charcoal"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-1.5 rounded-lg bg-emeraldBrand px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest transition-colors"
        >
          Search
        </button>
      </form>

      <AnimatePresence>
        {open && query.trim().length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-2xl border border-borderGray bg-white shadow-elevated"
          >
            {suggestions.length > 0 ? (
              <div className="divide-y divide-borderGray/60">
                {suggestions.map((item) => {
                  const b = calculateImportBreakdown({
                    chinaPriceCny: item.chinaPriceCny,
                    exchangeRate: currency.cnyToBdtRate,
                    shippingBdt: item.shippingBdt,
                    serviceChargeBdt: item.serviceChargeBdt,
                  });
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(`/products/${item.id}`);
                        onSubmitted?.();
                      }}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-ivory/70 transition-colors"
                    >
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        className="h-11 w-11 rounded-lg object-cover border border-borderGray shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-charcoal">{item.name}</p>
                        <p className="text-xs text-charcoal/55">
                          {item.categoryName} · {item.brand}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-emeraldBrand tabular-nums shrink-0">
                        {formatBdt(b.unitTotalBdt)}
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex w-full items-center justify-between bg-ivory/60 px-4 py-2.5 text-xs font-semibold text-emeraldBrand hover:bg-ivory"
                >
                  <span>View all results for &ldquo;{query}&rdquo;</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="p-4 text-center">
                <p className="text-sm text-charcoal/70">No catalog matches for &ldquo;{query}&rdquo;.</p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate(`/request-product?name=${encodeURIComponent(query)}`);
                    onSubmitted?.();
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-tangerine hover:underline"
                >
                  Request this product directly from China
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
