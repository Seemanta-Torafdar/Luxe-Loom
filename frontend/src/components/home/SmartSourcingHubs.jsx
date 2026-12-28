import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/hooks';
import {
  CategoryCard,
  getCategoryInsights,
} from '@/components/categories/CategoryCard';

/**
 * Clean Button-Sized Sourcing Hub Strip for the Homepage.
 */
export function SmartSourcingHubs() {
  const { categories, products, currency } = useStore();
  const published = useMemo(() => products.filter((p) => p.isPublished), [products]);

  const hubEntries = useMemo(() => {
    return categories.slice(0, 7).map((cat, idx) => ({
      category: cat,
      insights: getCategoryInsights(cat, published, currency.cnyToBdtRate, idx),
    }));
  }, [categories, published, currency.cnyToBdtRate]);

  return (
    <section className="sk-sec !py-7 sm:!py-10">
      <div className="container space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            className="text-lg sm:text-xl font-black uppercase tracking-tight text-forest"
            style={{ fontFamily: 'var(--sk-display)' }}
          >
            Shop by Hub
          </h2>

          <Link
            to="/categories"
            className="group inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest/70 hover:text-emeraldBrand transition-colors"
          >
            <span>All Categories</span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="flex flex-nowrap items-center gap-1.5 xl:gap-2 overflow-x-auto no-scrollbar py-1 -my-1 xl:justify-between">
          {hubEntries.map(({ category, insights }, idx) => (
            <CategoryCard
              key={category.id}
              category={category}
              insights={insights}
              index={idx}
              variant="pill"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
