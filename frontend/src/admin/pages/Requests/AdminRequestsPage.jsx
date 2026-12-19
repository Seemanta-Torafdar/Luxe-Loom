import { ExternalLink } from 'lucide-react';
import { useStore, useToast } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

export function AdminRequestsPage() {
  const { productRequests, updateRequestStatus, currency } = useStore();
  const { showToast } = useToast();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Custom China Sourcing
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Product Requests ({productRequests.length})
        </h1>
      </div>

      <div className="space-y-4">
        {productRequests.map((req) => (
          <div
            key={req.id}
            className="rounded-2xl border border-borderGray bg-white p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4">
              <img
                src={req.image}
                alt={req.productName}
                className="h-16 w-16 rounded-xl object-cover border border-borderGray shrink-0"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-forest">{req.id}</span>
                  <Badge variant="ivory">{req.marketplace}</Badge>
                  <Badge variant={req.status === 'Quoted' ? 'success' : 'tangerineSoft'}>
                    {req.status}
                  </Badge>
                </div>
                <h3 className="text-base font-bold text-forest">{req.productName}</h3>
                <p className="text-xs text-charcoal/70">{req.description}</p>
                <p className="text-xs text-charcoal/55">
                  Requested by <strong>{req.customerName}</strong> · Qty: {req.quantity} ·{' '}
                  <a
                    href={req.productUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-emeraldBrand hover:underline"
                  >
                    Source URL <ExternalLink className="h-3 w-3" />
                  </a>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="w-32">
                <label className="text-[11px] font-semibold text-charcoal/55 block">Quote (CNY ¥)</label>
                <Input
                  type="number"
                  defaultValue={req.estimatedCny || ''}
                  placeholder="¥ Price"
                  onBlur={(e) => {
                    if (!e.target.value) return;
                    updateRequestStatus(req.id, 'Quoted', Number(e.target.value));
                    showToast({ title: `Quote Updated for ${req.id}`, type: 'success' });
                  }}
                  className="h-9 text-xs"
                />
                {req.estimatedCny && (
                  <span className="text-[10px] text-emeraldBrand font-semibold tabular-nums">
                    ≈ {formatBdt(req.estimatedCny * currency.cnyToBdtRate)}
                  </span>
                )}
              </div>

              <div>
                <label className="text-[11px] font-semibold text-charcoal/55 block">Status</label>
                <Select
                  value={req.status}
                  onChange={(e) => {
                    updateRequestStatus(req.id, e.target.value);
                    showToast({ title: 'Request Status Updated', type: 'info' });
                  }}
                  className="h-9 text-xs w-36"
                >
                  <option value="Reviewing">Reviewing</option>
                  <option value="Quoted">Quoted</option>
                  <option value="Approved">Approved</option>
                  <option value="Declined">Declined</option>
                </Select>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
