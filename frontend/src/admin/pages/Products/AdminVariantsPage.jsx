import { Link } from 'react-router-dom';
import { Edit } from 'lucide-react';
import { useStore } from '@/hooks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function AdminVariantsPage() {
  const { products } = useStore();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          SKU Configuration
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">Product Variants</h1>
        <p className="text-sm text-charcoal/65 mt-0.5">
          Review active size and color matrix across all imported products.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-borderGray bg-white p-5 shadow-card space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={p.images[0]}
                  alt={p.name}
                  className="h-12 w-12 rounded-xl object-cover border border-borderGray shrink-0"
                />
                <div className="min-w-0">
                  <p className="truncate font-bold text-forest">{p.name}</p>
                  <p className="font-mono text-xs text-charcoal/55">{p.sku}</p>
                </div>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link to={`/admin/products/edit/${p.id}`}>
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-borderGray pt-3 text-xs">
              <div>
                <p className="font-bold text-charcoal/60 uppercase mb-1.5">Sizes</p>
                <div className="flex flex-wrap gap-1">
                  {p.sizes.map((s) => (
                    <Badge key={s} variant="ivory">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-bold text-charcoal/60 uppercase mb-1.5">Colors</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.colors.map((c) => (
                    <span
                      key={c.name}
                      className="inline-flex items-center gap-1 rounded-full border border-borderGray px-2 py-0.5"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
