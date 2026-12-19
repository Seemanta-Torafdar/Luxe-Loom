import { Skeleton } from '@/components/ui/skeleton';

export function LoadingSkeleton({ count = 4, type = 'product' }) {
  if (type === 'table') {
    return (
      <div className="space-y-3 rounded-2xl border border-borderGray bg-white p-5">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="rounded-2xl border border-borderGray bg-white p-3 space-y-3">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}
