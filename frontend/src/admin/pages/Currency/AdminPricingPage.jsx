import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { useStore } from '@/hooks';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function AdminPricingPage() {
  const { products, currency } = useStore();
  const [simCny, setSimCny] = useState(120);
  const [simShipping, setSimShipping] = useState(300);
  const [simService, setSimService] = useState(200);

  const sim = calculateImportBreakdown({
    chinaPriceCny: simCny,
    exchangeRate: currency.cnyToBdtRate,
    shippingBdt: simShipping,
    serviceChargeBdt: simService,
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Margin & Landed Cost Matrix
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Pricing Management
        </h1>
      </div>

      {/* Interactive Landed Cost Simulator */}
      <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-emeraldBrand" />
            <h2 className="text-lg font-bold text-forest">Landed BDT Price Simulator</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <Label>China Price (¥)</Label>
              <Input
                type="number"
                value={simCny}
                onChange={(e) => setSimCny(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1">
              <Label>Shipping Fee (৳)</Label>
              <Input
                type="number"
                value={simShipping}
                onChange={(e) => setSimShipping(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1">
              <Label>Service Charge (৳)</Label>
              <Input
                type="number"
                value={simService}
                onChange={(e) => setSimService(Number(e.target.value) || 0)}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-ivory p-5 border border-borderGray space-y-2 text-sm tabular-nums">
          <div className="flex justify-between">
            <span>China Price:</span>
            <span className="font-bold text-forest">{formatCny(sim.chinaPriceCny)}</span>
          </div>
          <div className="flex justify-between">
            <span>Exchange Rate:</span>
            <span>1 CNY = ৳{sim.exchangeRate}</span>
          </div>
          <div className="flex justify-between">
            <span>Converted Price:</span>
            <span>{formatBdt(sim.unitConvertedBdt)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping + Service:</span>
            <span>{formatBdt(sim.unitShippingBdt + sim.unitServiceChargeBdt)}</span>
          </div>
          <div className="flex justify-between border-t border-borderGray pt-2 font-bold text-lg text-emeraldBrand">
            <span>Final Total:</span>
            <span>{formatBdt(sim.unitTotalBdt)}</span>
          </div>
        </div>
      </div>

      {/* Catalog Pricing Matrix */}
      <div className="overflow-hidden rounded-2xl border border-borderGray bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="border-b border-borderGray bg-ivory/80 text-xs uppercase text-forest/80">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">China (¥)</th>
                <th className="px-4 py-3.5">Converted (৳)</th>
                <th className="px-4 py-3.5">Shipping</th>
                <th className="px-4 py-3.5">Service</th>
                <th className="px-4 py-3.5 text-right">Final BDT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderGray/60 tabular-nums">
              {products.map((p) => {
                const b = calculateImportBreakdown({
                  chinaPriceCny: p.chinaPriceCny,
                  exchangeRate: currency.cnyToBdtRate,
                  shippingBdt: p.shippingBdt,
                  serviceChargeBdt: p.serviceChargeBdt,
                });
                return (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-semibold text-forest">{p.name}</td>
                    <td className="px-4 py-3">{formatCny(b.chinaPriceCny)}</td>
                    <td className="px-4 py-3">{formatBdt(b.unitConvertedBdt)}</td>
                    <td className="px-4 py-3">{formatBdt(b.unitShippingBdt)}</td>
                    <td className="px-4 py-3">{formatBdt(b.unitServiceChargeBdt)}</td>
                    <td className="px-4 py-3 text-right font-bold text-emeraldBrand">
                      {formatBdt(b.unitTotalBdt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
