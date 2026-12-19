import { useState } from 'react';
import { ArrowRightLeft, RefreshCw } from 'lucide-react';
import { useStore, useToast } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';

export function AdminCurrencyPage() {
  const { currency, updateExchangeRate, toggleAutoSync } = useStore();
  const { showToast } = useToast();
  const [rateInput, setRateInput] = useState(String(currency.cnyToBdtRate));
  const [noteInput, setNoteInput] = useState('RMB Import Settlement Update');

  const handleApplyRate = (e) => {
    e.preventDefault();
    const num = Number(rateInput);
    if (!num || num <= 0) {
      showToast({ title: 'Enter a valid exchange rate', type: 'warning' });
      return;
    }
    updateExchangeRate(num, noteInput);
    showToast({
      title: `Exchange Rate Updated: 1 CNY = ৳${num}`,
      description: 'All storefront BDT prices updated dynamically.',
      type: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Live FX Engine
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Currency Management (CNY → BDT)
        </h1>
        <p className="text-sm text-charcoal/65 mt-0.5">
          Adjusting the rate here updates every product, cart, and pricing breakdown across the
          storefront in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          {/* Current Rate Display */}
          <div className="rounded-2xl border border-emeraldBrand/25 bg-forest p-6 text-white shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-tangerine">
                Active Storefront Rate
              </span>
              <ArrowRightLeft className="h-5 w-5 text-tangerine" />
            </div>
            <p className="text-4xl font-bold tabular-nums">
              1 CNY = ৳{currency.cnyToBdtRate}
            </p>
            <p className="text-xs text-white/70">Last updated: {currency.lastUpdated}</p>
            <div className="border-t border-white/15 pt-3 text-xs text-white/85 flex justify-between tabular-nums">
              <span>Sample ¥120 Item Value:</span>
              <span className="font-bold text-tangerine">
                {formatBdt(120 * currency.cnyToBdtRate)} (+ ৳500 shipping/service)
              </span>
            </div>
          </div>

          {/* Manual Input + Auto Toggle */}
          <form
            onSubmit={handleApplyRate}
            className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-4"
          >
            <div className="flex items-center justify-between rounded-xl bg-ivory p-3.5 border border-borderGray">
              <div>
                <p className="text-sm font-bold text-forest">Automatic Conversion Sync</p>
                <p className="text-xs text-charcoal/60">UI simulation toggle for daily RMB feed</p>
              </div>
              <Switch
                checked={currency.autoSyncEnabled}
                onCheckedChange={() => {
                  toggleAutoSync();
                  showToast({
                    title: currency.autoSyncEnabled
                      ? 'Manual FX Control Active'
                      : 'Auto Conversion Mode Enabled (UI)',
                    type: 'info',
                  });
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rateInput">Manual CNY → BDT Exchange Rate (৳)</Label>
              <Input
                id="rateInput"
                type="number"
                step="0.05"
                value={rateInput}
                onChange={(e) => setRateInput(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="noteInput">Adjustment Note</Label>
              <Input
                id="noteInput"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full">
              <RefreshCw className="h-4 w-4" />
              <span>Update Exchange Rate</span>
            </Button>
          </form>
        </div>

        {/* History Table */}
        <div className="lg:col-span-7 rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="text-lg font-bold text-forest">Exchange Rate History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-borderGray text-xs uppercase text-charcoal/55">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Rate</th>
                  <th className="py-2.5 pr-4">Note</th>
                  <th className="py-2.5">Updated By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderGray/60">
                {currency.history.map((h) => (
                  <tr key={h.id}>
                    <td className="py-3 pr-4 font-mono text-xs">{h.date}</td>
                    <td className="py-3 pr-4 font-bold text-emeraldBrand tabular-nums">
                      1 CNY = ৳{h.rate}
                    </td>
                    <td className="py-3 pr-4 text-charcoal/80">{h.note}</td>
                    <td className="py-3">
                      <Badge variant="ivory">{h.updatedBy}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
