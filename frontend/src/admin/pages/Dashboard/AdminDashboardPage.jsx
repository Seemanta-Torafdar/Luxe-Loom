import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Clock,
  DollarSign,
  DownloadCloud,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useStore } from '@/hooks';
import { ANALYTICS_MONTHLY_REVENUE } from '@/mock/requests';
import { formatBdt } from '@/utils/currency';
import { StatCard } from '@/components/common/StatCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function AdminDashboardPage() {
  const { orders, customers, products, currency } = useStore();

  const totalOrderRevenue = orders.reduce((sum, o) => sum + (o.totalBdt || 0), 0);
  const historicalBase = 4615000;
  const totalRevenue = historicalBase + totalOrderRevenue;
  const pendingOrders = orders.filter((o) => o.currentStage < 10).length;

  const maxRev = Math.max(...ANALYTICS_MONTHLY_REVENUE.map((m) => m.revenueBdt));
  const bestSellers = [...products]
    .sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Executive Overview
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/admin/currency">FX Rate: ¥1 = ৳{currency.cnyToBdtRate}</Link>
          </Button>
          <Button asChild variant="tangerine" size="sm">
            <Link to="/admin/import">
              <DownloadCloud className="h-4 w-4" />
              <span>Import From China</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* 5 Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Revenue"
          value={formatBdt(totalRevenue)}
          trend="+18.4%"
          icon={DollarSign}
          tone="emerald"
        />
        <StatCard
          title="Total Orders"
          value={orders.length + 795}
          subtitle={`${orders.length} active sample`}
          icon={ShoppingBag}
          tone="tangerine"
        />
        <StatCard
          title="Pending Orders"
          value={pendingOrders}
          subtitle="In transit / processing"
          icon={Clock}
          tone="ivory"
        />
        <StatCard
          title="Total Customers"
          value={customers.length + 1240}
          trend="+12%"
          icon={Users}
          tone="forest"
        />
        <StatCard
          title="Total Products"
          value={products.length}
          subtitle={`${products.filter((p) => p.isPublished).length} published`}
          icon={Package}
          tone="emerald"
        />
      </div>

      {/* Monthly Revenue Chart + Best Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-forest">Monthly Revenue (BDT)</h2>
              <p className="text-xs text-charcoal/60">
                H2 2026 China-to-Bangladesh import volume growth
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <TrendingUp className="h-3.5 w-3.5" />
              +25.4% MoM
            </span>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-4 pt-4 items-end h-60 border-b border-borderGray pb-2">
            {ANALYTICS_MONTHLY_REVENUE.map((item, idx) => {
              const heightPct = Math.round((item.revenueBdt / maxRev) * 100);
              return (
                <div key={item.month} className="flex flex-col items-center justify-end h-full group">
                  <span className="text-[10px] font-bold text-forest opacity-0 group-hover:opacity-100 transition-opacity mb-1 tabular-nums">
                    ৳{(item.revenueBdt / 1000).toFixed(0)}k
                  </span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{ duration: 0.5, delay: idx * 0.06 }}
                    className="w-full max-w-[44px] rounded-t-xl bg-gradient-to-t from-emeraldBrand to-emeraldBrand-400 group-hover:from-tangerine group-hover:to-tangerine-500 transition-colors cursor-pointer relative"
                    title={`${item.month}: ${formatBdt(item.revenueBdt)} (${item.orders} orders)`}
                  />
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-6 gap-2 sm:gap-4 text-center text-xs font-semibold text-charcoal/70">
            {ANALYTICS_MONTHLY_REVENUE.map((item) => (
              <div key={item.month}>
                <span>{item.month}</span>
                <span className="block text-[10px] text-charcoal/45">{item.orders} ord</span>
              </div>
            ))}
          </div>
        </div>

        {/* Best-Selling Products */}
        <div className="lg:col-span-5 rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-forest">Best-Selling Products</h2>
            <Link to="/admin/products" className="text-xs font-semibold text-emeraldBrand hover:underline">
              Manage →
            </Link>
          </div>
          <div className="divide-y divide-borderGray/70">
            {bestSellers.map((p) => (
              <div key={p.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <img
                  src={p.images[0]}
                  alt={p.name}
                  className="h-12 w-12 rounded-xl object-cover border border-borderGray shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-forest">{p.name}</p>
                  <p className="text-xs text-charcoal/55">
                    {p.brand} · Stock {p.stock}
                  </p>
                </div>
                <div className="text-right tabular-nums shrink-0">
                  <p className="text-sm font-bold text-emeraldBrand">¥{p.chinaPriceCny}</p>
                  <p className="text-[11px] text-charcoal/55">{p.reviewsCount} sold</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-forest">Recent Import Orders</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-emeraldBrand hover:underline">
            All Orders →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-borderGray text-xs uppercase text-charcoal/55">
                <th className="py-2.5 pr-4">Order ID</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Destination</th>
                <th className="py-2.5 pr-4">Shipment Stage</th>
                <th className="py-2.5 pr-4">Payment</th>
                <th className="py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderGray/60">
              {orders.slice(0, 5).map((o) => (
                <tr key={o.id} className="hover:bg-ivory/40">
                  <td className="py-3 pr-4 font-mono font-bold text-forest">{o.id}</td>
                  <td className="py-3 pr-4 font-medium">{o.customerName}</td>
                  <td className="py-3 pr-4 text-charcoal/70">
                    {o.city}, {o.district}
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={o.currentStage === 10 ? 'success' : 'tangerineSoft'}>
                      {o.currentStage}/10 · {o.shipmentStatus}
                    </Badge>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={o.paymentStatus === 'Paid' ? 'success' : 'warning'}>
                      {o.paymentStatus}
                    </Badge>
                  </td>
                  <td className="py-3 text-right font-bold text-forest tabular-nums">
                    {formatBdt(o.totalBdt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
