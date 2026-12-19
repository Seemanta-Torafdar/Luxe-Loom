import { useStore } from '@/hooks';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { CatalogBrowser } from '@/components/products/CatalogBrowser';

export function AllProductsPage() {
  const { products } = useStore();
  const published = products.filter((p) => p.isPublished);

  return (
    <div className="container py-6 sm:py-10 space-y-6">
      <Breadcrumb items={[{ label: 'All Products' }]} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-borderGray pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            China Direct Catalog
          </span>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-forest">
            All Curated Products
          </h1>
          <p className="mt-1 text-sm text-charcoal/70 max-w-2xl">
            Browse verified imports from Hangzhou, Shenzhen, Guangzhou, and Jingdezhen with live
            CNY-to-BDT transparent pricing.
          </p>
        </div>
      </div>

      <CatalogBrowser baseProducts={published} />
    </div>
  );
}
