import { Star } from 'lucide-react';
import { useStore, useToast } from '@/hooks';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';

export function AdminReviewsPage() {
  const { reviews, toggleReviewStatus } = useStore();
  const { showToast } = useToast();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Social Proof
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Customer Reviews ({reviews.length})
        </h1>
      </div>

      <div className="space-y-3">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="rounded-2xl border border-borderGray bg-white p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-forest">{rev.customerName}</span>
                <span className="text-xs text-charcoal/55">{rev.city}</span>
                <Badge variant={rev.status === 'Published' ? 'success' : 'muted'}>
                  {rev.status}
                </Badge>
              </div>
              <div className="flex items-center gap-1 text-tangerine">
                {Array.from({ length: rev.rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-tangerine" />
                ))}
                <span className="ml-2 text-xs font-semibold text-charcoal/70">{rev.productName}</span>
              </div>
              <p className="text-sm text-charcoal/80">&ldquo;{rev.comment}&rdquo;</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-charcoal/60">Show</span>
              <Switch
                checked={rev.status === 'Published'}
                onCheckedChange={() => {
                  toggleReviewStatus(rev.id);
                  showToast({ title: 'Review Visibility Updated', type: 'info' });
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
