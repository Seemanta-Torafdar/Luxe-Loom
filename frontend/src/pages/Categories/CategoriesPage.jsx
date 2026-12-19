import { useParams, Link } from 'react-router-dom';
import { useStore } from '@/hooks';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { CategoryCard } from '@/components/categories/CategoryCard';
import { CatalogBrowser } from '@/components/products/CatalogBrowser';
import { Badge } from '@/components/ui/badge';

export function CategoriesPage() {
  const { slug } = useParams();
  const { categories, products } = useStore();
  const published = products.filter((p) => p.isPublished);

  if (!slug) {
    return (
      <div className="container py-6 sm:py-10 space-y-8">
        <Breadcrumb items={[{ label: 'Categories' }]} />

        <div className="border-b border-borderGray pb-5">
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Department Directory
          </span>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-forest">
            Shop by Category
          </h1>
          <p className="mt-1 text-sm text-charcoal/70">
            Explore curated Chinese sourcing hubs tailored for Bangladesh shoppers.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {categories.map((cat, idx) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              index={idx}
              productCount={published.filter((p) => p.categoryId === cat.id).length}
            />
          ))}
        </div>
      </div>
    );
  }

  const activeCategory = categories.find((c) => c.slug === slug);

  if (!activeCategory) {
    return (
      <div className="container py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-forest">Category Not Found</h1>
        <p className="text-sm text-charcoal/70">
          The requested department could not be located.
        </p>
        <Link to="/categories" className="inline-block text-sm font-semibold text-emeraldBrand underline">
          Return to All Categories
        </Link>
      </div>
    );
  }

  const categoryProducts = published.filter((p) => p.categoryId === activeCategory.id);

  return (
    <div className="container py-6 sm:py-10 space-y-6">
      <Breadcrumb
        items={[{ label: 'Categories', to: '/categories' }, { label: activeCategory.name }]}
      />

      <div className="rounded-3xl border border-borderGray bg-ivory/75 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <Badge variant="default">Verified Category</Badge>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest">
            {activeCategory.name}
          </h1>
          <p className="text-sm sm:text-base text-charcoal/75">{activeCategory.description}</p>
          {activeCategory.subcategories?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {activeCategory.subcategories.map((sub) => (
                <span
                  key={sub}
                  className="rounded-full bg-white border border-borderGray px-3 py-1 text-xs font-medium text-charcoal/80"
                >
                  {sub}
                </span>
              ))}
            </div>
          )}
        </div>
        <img
          src={activeCategory.image}
          alt={activeCategory.name}
          className="h-28 w-28 sm:h-36 sm:w-36 rounded-2xl object-cover border border-borderGray shadow-sm shrink-0"
        />
      </div>

      <CatalogBrowser
        baseProducts={categoryProducts}
        lockedCategoryId={activeCategory.id}
        emptyTitle={`No items available in ${activeCategory.name} yet`}
      />
    </div>
  );
}
