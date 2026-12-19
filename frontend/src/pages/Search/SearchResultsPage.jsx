import { useSearchParams, Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useStore } from '@/hooks';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { CatalogBrowser } from '@/components/products/CatalogBrowser';
import { Button } from '@/components/ui/button';

export function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const { products } = useStore();

  const matches = products.filter((p) => {
    if (!p.isPublished) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="container py-6 sm:py-10 space-y-6">
      <Breadcrumb items={[{ label: 'Search' }, { label: query || 'All' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-borderGray pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Catalog Search
          </span>
          <h1 className="mt-1 font-serif text-2xl sm:text-4xl font-bold text-forest">
            {query ? `Results for “${query}”` : 'Search Products'}
          </h1>
          <p className="mt-1 text-sm text-charcoal/70">
            Found {matches.length} curated items matching your query.
          </p>
        </div>

        <Button asChild variant="tangerine" size="sm">
          <Link to={`/request-product${query ? `?name=${encodeURIComponent(query)}` : ''}`}>
            <Sparkles className="h-4 w-4" />
            <span>Request Custom Import</span>
          </Link>
        </Button>
      </div>

      <CatalogBrowser
        baseProducts={matches}
        emptyTitle={`No matches found for “${query}”`}
        emptyDescription="Cannot find the exact item? Submit a Request a Product ticket and our China team will source it for you."
      />
    </div>
  );
}
