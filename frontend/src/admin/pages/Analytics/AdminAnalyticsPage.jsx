import { BarChart3, Globe, TrendingUp } from 'lucide-react';
import { ANALYTICS_MONTHLY_REVENUE } from '@/mock/requests';
import { useStore } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { StatCard } from '@/components/common/StatCard';

export function AdminAnalyticsPage() {
  const { products, categories, orders } = useStore();
  const maxRev = Math.max(...ANALYTICS_MONTHLY_REVENUE.map((m) => m.revenueBdt));

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Performance Intelligence
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Corridor Analytics
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Avg. Order Value"
          value={formatBdt(
            orders.reduce((s, o) => s + o.totalBdt, 0) / Math.max(1, orders.length)
          )}
          trend="+9.2%"
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          title="Air Express Share"
          value="78%"
          subtitle="vs 22% Sea / Ready Stock"
          icon={Globe}
          tone="tangerine"
        />
        <StatCard
          title="Active Categories"
          value={categories.length}
          subtitle={`${products.length} total SKUs`}
          icon={BarChart3}
          tone="forest"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-borderGray bg-white p-6 shadow-card space-y-4">
          <h2 className="text-lg font-bold text-forest">Revenue Growth Trajectory</h2>
          <div className="space-y-3">
            {ANALYTICS_MONTHLY_REVENUE.map((row) => (
              <div key={row.month} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{row.month} 2026</span>
                  <span className="text-emeraldBrand tabular-nums">
                    {formatBdt(row.revenueBdt)} ({row.orders} orders)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-softGray overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emeraldBrand"
                    style={{ width: `${Math.round((row.revenueBdt / maxRev) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-borderGray bg-white p-6 shadow-card space-y-4">
          <h2 className="text-lg font-bold text-forest">Top Bangladesh Delivery Districts</h2>
          <div className="space-y-3 text-sm">
            {[
              { district: 'Dhaka Metro (Banani, Gulshan, Dhanmondi, Uttara)', pct: 62 },
              { district: 'Chattogram Metro', pct: 18 },
              { district: 'Sylhet & Gazipur', pct: 11 },
              { district: 'Rajshahi, Khulna & Nationwide', pct: 9 },
            ].map((d) => (
              <div key={d.district} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{d.district}</span>
                  <span className="tabular-nums text-tangerine-600">{d.pct}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-softGray overflow-hidden">
                  <div className="h-full rounded-full bg-tangerine" style={{ width: `${d.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
