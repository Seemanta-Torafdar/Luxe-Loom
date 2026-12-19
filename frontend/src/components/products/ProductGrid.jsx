import { ProductCard } from '@/components/products/ProductCard';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { StaggerGrid, StaggerItem } from '@/components/common/MotionPrimitives';
import { cn } from '@/utils/cn';

export function ProductGrid({
  products = [],
  loading = false,
  emptyTitle = 'No products match your criteria',
  emptyDescription = 'Try clearing some filters or request a custom product directly from China.',
  onResetFilters,
  className,
}) {
  if (loading) return <LoadingSkeleton count={8} />;

  if (!products || products.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={onResetFilters ? 'Reset Filters' : 'Request a Product'}
        onAction={onResetFilters}
        actionTo={onResetFilters ? undefined : '/request-product'}
      />
    );
  }

  return (
    <StaggerGrid
      className={cn(
        'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5',
        className
      )}
    >
      {products.map((product) => (
        <StaggerItem key={product.id}>
          <ProductCard product={product} className="h-full" />
        </StaggerItem>
      ))}
    </StaggerGrid>
  );
}
