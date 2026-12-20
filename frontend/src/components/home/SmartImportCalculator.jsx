import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Minus,
  Plane,
  Plus,
  Ship,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useStore } from '@/hooks';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

const PRESET_CNY = [80, 120, 240, 480];

/**
 * Interactive CNY-to-BDT & Freight Estimator synchronized with live Admin FX & Shipping rates.
 */
export function SmartImportCalculator() {
  const { currency, shippingMethods } = useStore();
  const activeMethods = shippingMethods.filter((m) => m.status === 'Active');

  const [cnyInput, setCnyInput] = useState(120);
  const [quantity, setQuantity] = useState(1);
  const [methodId, setMethodId] = useState(activeMethods[0]?.id || 'air-express');

  const selectedMethod =
    activeMethods.find((m) => m.id === methodId) ||
    activeMethods[0] || {
      id: 'air-express',
      name: 'Air Express Priority',
      costBdt: 300,
      estimatedDays: '7–10 Days',
      description: 'Door-to-door air cargo with Dhaka customs clearance.',
    };

  const breakdown = calculateImportBreakdown({
    chinaPriceCny: Math.max(1, Number(cnyInput) || 0),
    exchangeRate: currency.cnyToBdtRate,
    shippingBdt: selectedMethod.costBdt,
    serviceChargeBdt: 200,
    quantity,
  });

  return (
    <div className="overflow-hidden rounded-3xl border border-borderGray bg-white shadow-elevated">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Interactive Controls */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emeraldBrand/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emeraldBrand">
                <Calculator className="h-3.5 w-3.5" />
                Smart Import Calculator
              </span>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-forest">
                Know Your Exact Dhaka Doorstep Price
              </h2>
            </div>

            <div className="rounded-2xl border border-borderGray bg-ivory px-3.5 py-2 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-charcoal/50">
                Today&apos;s Rate
              </p>
              <p className="text-sm font-extrabold text-forest tabular-nums">
                1 CNY = ৳{currency.cnyToBdtRate}
              </p>
            </div>
          </div>

          {/* CNY Amount Input + Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8 space-y-2">
              <label
                htmlFor="smart-calc-cny"
                className="block text-xs font-bold uppercase tracking-wider text-charcoal/65"
              >
                China Seller Price (CNY ¥)
              </label>
              <div className="relative flex items-center">
                <span className="pointer-events-none absolute left-4 font-serif text-lg font-bold text-emeraldBrand">
                  ¥
                </span>
                <input
                  id="smart-calc-cny"
                  type="number"
                  min={1}
                  max={50000}
                  value={cnyInput}
                  onChange={(e) => setCnyInput(e.target.value)}
                  className="h-12 w-full rounded-xl border border-borderGray bg-softGray/60 pl-9 pr-24 text-lg font-bold text-forest tabular-nums transition-all focus:border-emeraldBrand focus:bg-white focus:outline-none focus:ring-2 focus:ring-emeraldBrand/20"
                />
                <span className="pointer-events-none absolute right-3 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-charcoal/70 border border-borderGray tabular-nums">
                  {formatBdt(breakdown.unitConvertedBdt)} / pc
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {PRESET_CNY.map((preset) => {
                  const active = Number(cnyInput) === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCnyInput(preset)}
                      className={cn(
                        'rounded-full px-3 py-1 text-xs font-bold transition-all tabular-nums',
                        active
                          ? 'bg-forest text-white shadow-sm'
                          : 'bg-ivory text-forest hover:bg-emeraldBrand/10 border border-borderGray/80'
                      )}
                    >
                      Try {formatCny(preset)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="sm:col-span-4 space-y-2">
              <span className="block text-xs font-bold uppercase tracking-wider text-charcoal/65">
                Quantity
              </span>
              <div className="flex h-12 items-center justify-between rounded-xl border border-borderGray bg-softGray/60 px-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-forest shadow-sm hover:bg-emeraldBrand hover:text-white transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-base font-extrabold text-forest tabular-nums">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-forest shadow-sm hover:bg-emeraldBrand hover:text-white transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Shipping Mode Selector */}
          <div className="space-y-2.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-charcoal/65">
              Select Freight Corridor
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeMethods.slice(0, 4).map((m) => {
                const isSelected = selectedMethod.id === m.id;
                const Icon =
                  m.id === 'sea-economy' ? Ship : m.id === 'dhaka-same-day' ? Zap : Plane;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethodId(m.id)}
                    className={cn(
                      'relative flex items-center justify-between gap-2.5 rounded-2xl border p-3.5 text-left transition-all',
                      isSelected
                        ? 'border-emeraldBrand bg-emeraldBrand/[0.06] shadow-sm'
                        : 'border-borderGray bg-white hover:border-emeraldBrand/35 hover:bg-ivory/50'
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="calcShipPill"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-emeraldBrand/40"
                      />
                    )}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors',
                          isSelected
                            ? 'bg-emeraldBrand text-white'
                            : 'bg-ivory text-emeraldBrand'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs sm:text-sm font-bold text-forest">{m.name}</p>
                        <p className="text-[11px] font-medium text-charcoal/60">{m.estimatedDays}</p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-emeraldBrand tabular-nums shrink-0">
                      {formatBdt(m.costBdt)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Live Receipt Summary */}
        <div className="lg:col-span-5 bg-gradient-to-br from-forest via-emeraldBrand-800 to-forest text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-tangerine/20 blur-3xl" />

          <div className="relative space-y-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-tangerine">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Live Landed Estimate
              </span>
              <span className="text-xs text-white/70 font-mono">
                ETA: {selectedMethod.estimatedDays}
              </span>
            </div>

            <div className="space-y-3 rounded-2xl border border-white/15 bg-white/[0.06] p-4 sm:p-5 text-sm backdrop-blur-sm">
              <div className="flex items-center justify-between text-white/80">
                <span>
                  China Product ({formatCny(breakdown.totalChinaCny)} × ৳{breakdown.exchangeRate})
                </span>
                <span className="font-bold text-white tabular-nums">
                  {formatBdt(breakdown.totalConvertedBdt)}
                </span>
              </div>
              <div className="flex items-center justify-between text-white/80">
                <span>{selectedMethod.name}</span>
                <span className="font-bold text-white tabular-nums">
                  {formatBdt(breakdown.totalShippingBdt)}
                </span>
              </div>
              <div className="flex items-center justify-between text-white/80">
                <span>Sourcing, QC & Customs Service</span>
                <span className="font-bold text-white tabular-nums">
                  {formatBdt(breakdown.totalServiceChargeBdt)}
                </span>
              </div>
              <div className="border-t border-white/15 pt-3 flex items-baseline justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-tangerine">
                  All-Inclusive Dhaka Total
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={breakdown.grandTotalBdt}
                    initial={{ y: 6, opacity: 0.4 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -6, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="font-serif text-3xl sm:text-4xl font-bold text-white tabular-nums"
                  >
                    {formatBdt(breakdown.grandTotalBdt)}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <p className="text-xs text-white/75 leading-relaxed">
              {selectedMethod.description} Zero hidden airport taxes at Banani or nationwide delivery.
            </p>
          </div>

          <div className="relative flex flex-wrap gap-2.5 pt-6">
            <Button asChild variant="tangerine" className="flex-1 min-w-[160px]">
              <Link to="/request-product">
                <Sparkles className="h-4 w-4" />
                <span>Request Any URL</span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-forest"
            >
              <Link to="/products">
                <span>Browse Ready Catalog</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
