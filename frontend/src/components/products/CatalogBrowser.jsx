import { useMemo, useState } from 'react';
import { SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { useStore } from '@/hooks';
import { calculateImportBreakdown } from '@/utils/currency';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { ProductGrid } from '@/components/products/ProductGrid';
import { FilterSidebar } from '@/components/products/FilterSidebar';
import { FilterDrawer } from '@/components/products/FilterDrawer';
import { Pagination } from '@/components/common/Pagination';

const INITIAL_FILTERS = {
  categories: [],
  minPrice: '',
  maxPrice: '',
  sizes: [],
  colors: [],
  brands: [],
  availability: [],
  deliverySpeed: 'all',
};

export function CatalogBrowser({
  baseProducts,
  lockedCategoryId = null,
  pageSize = 8,
  emptyTitle,
  emptyDescription,
}) {
  const { categories, brands, currency } = useStore();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('popularity');
  const [currentPage, setCurrentPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const visibleCategories = useMemo(
    () => (lockedCategoryId ? categories.filter((c) => c.id === lockedCategoryId) : categories),
    [categories, lockedCategoryId]
  );

  const availableSizes = useMemo(() => {
    const set = new Set();
    baseProducts.forEach((p) => p.sizes?.forEach((s) => set.add(s)));
    return Array.from(set).slice(0, 10);
  }, [baseProducts]);

  const availableColors = useMemo(() => {
    const map = new Map();
    baseProducts.forEach((p) =>
      p.colors?.forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c);
      })
    );
    return Array.from(map.values()).slice(0, 8);
  }, [baseProducts]);

  const getProductTotalBdt = (p) =>
    calculateImportBreakdown({
      chinaPriceCny: p.chinaPriceCny,
      exchangeRate: currency.cnyToBdtRate,
      shippingBdt: p.shippingBdt,
      serviceChargeBdt: p.serviceChargeBdt,
    }).unitTotalBdt;

  const filteredProducts = useMemo(() => {
    const list = baseProducts.filter((p) => {
      if (filters.categories.length > 0 && !filters.categories.includes(p.categoryId)) return false;

      const totalBdt = getProductTotalBdt(p);
      if (filters.minPrice !== '' && totalBdt < Number(filters.minPrice)) return false;
      if (filters.maxPrice !== '' && totalBdt > Number(filters.maxPrice)) return false;

      if (filters.sizes.length > 0 && !p.sizes?.some((s) => filters.sizes.includes(s))) return false;
      if (filters.colors.length > 0 && !p.colors?.some((c) => filters.colors.includes(c.name)))
        return false;
      if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false;
      if (filters.availability.length > 0 && !filters.availability.includes(p.availability))
        return false;

      if (filters.deliverySpeed === 'express' && p.deliveryDaysMax > 10) return false;
      if (filters.deliverySpeed === 'standard' && p.deliveryDaysMax > 14) return false;
      if (filters.deliverySpeed === 'sea' && p.deliveryDaysMin < 20) return false;

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'popularity') {
      sorted.sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => getProductTotalBdt(a) - getProductTotalBdt(b));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => getProductTotalBdt(b) - getProductTotalBdt(a));
    }
    return sorted;
  }, [baseProducts, filters, sortBy, currency.cnyToBdtRate]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleFilterChange = (next) => {
    setFilters(next);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const activeFilterCount =
    filters.categories.length +
    filters.sizes.length +
    filters.colors.length +
    filters.brands.length +
    filters.availability.length +
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0) +
    (filters.deliverySpeed !== 'all' ? 1 : 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block lg:col-span-3 rounded-2xl border border-borderGray bg-white p-5 shadow-card sticky top-28">
        <FilterSidebar
          filters={filters}
          onChange={handleFilterChange}
          onReset={resetFilters}
          categories={visibleCategories}
          brands={brands}
          availableSizes={availableSizes}
          availableColors={availableColors}
        />
      </div>

      {/* Main Content */}
      <div className="lg:col-span-9 space-y-5">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-borderGray bg-ivory/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden h-10 bg-white"
            >
              <SlidersHorizontal className="h-4 w-4 text-emeraldBrand" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </Button>
            <p className="text-xs sm:text-sm text-charcoal/70">
              Showing <strong className="text-forest">{filteredProducts.length}</strong> curated items
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-charcoal/50 hidden sm:block" />
            <Select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Sort products"
              className="h-10 w-auto min-w-[170px] text-xs sm:text-sm"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </Select>
          </div>
        </div>

        {/* Grid */}
        <ProductGrid
          products={paginatedProducts}
          onResetFilters={activeFilterCount > 0 ? resetFilters : undefined}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          className="lg:grid-cols-3"
        />

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          onPageChange={(page) => {
            setCurrentPage(page);
            window.scrollTo({ top: 180, behavior: 'smooth' });
          }}
        />
      </div>

      {/* Mobile Drawer */}
      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        resultCount={filteredProducts.length}
        filters={filters}
        onChange={handleFilterChange}
        onReset={resetFilters}
        categories={visibleCategories}
        brands={brands}
        availableSizes={availableSizes}
        availableColors={availableColors}
      />
    </div>
  );
}
