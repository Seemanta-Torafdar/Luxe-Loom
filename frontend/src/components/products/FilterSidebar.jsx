import { useId } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { cn } from '@/utils/cn';

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  categories = [],
  brands = [],
  availableSizes = [],
  availableColors = [],
  className,
}) {
  const radioName = useId();
  const toggleArrayValue = (key, value) => {
    const current = filters[key] || [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange({ ...filters, [key]: next });
  };

  const availabilityOptions = ['In Stock', 'Pre-Order', 'Low Stock'];
  const deliveryOptions = [
    { id: 'all', label: 'Any Delivery Speed' },
    { id: 'express', label: 'Express (≤ 10 Days)' },
    { id: 'standard', label: 'Standard Air (≤ 14 Days)' },
    { id: 'sea', label: 'Sea Cargo (25–35 Days)' },
  ];

  return (
    <aside className={cn('space-y-6', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-forest">Filters</h3>
        <Button variant="ghost" size="sm" onClick={onReset} className="text-xs text-tangerine-600">
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </Button>
      </div>

      {/* Category */}
      <div className="space-y-2.5 border-t border-borderGray pt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-charcoal/60">Category</p>
        <div className="space-y-2">
          {categories.map((cat) => {
            const checked = filters.categories.includes(cat.id);
            return (
              <label
                key={cat.id}
                className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer hover:text-emeraldBrand"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => toggleArrayValue('categories', cat.id)}
                />
                <span className="truncate">{cat.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price BDT Range */}
      <div className="space-y-2.5 border-t border-borderGray pt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-charcoal/60">
          Price Range (BDT ৳)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            placeholder="Min ৳"
            value={filters.minPrice}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
            className="h-9 text-xs"
          />
          <Input
            type="number"
            placeholder="Max ৳"
            value={filters.maxPrice}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
            className="h-9 text-xs"
          />
        </div>
      </div>

      {/* Sizes */}
      {availableSizes.length > 0 && (
        <div className="space-y-2.5 border-t border-borderGray pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-charcoal/60">Size / Edition</p>
          <div className="flex flex-wrap gap-1.5">
            {availableSizes.map((size) => {
              const active = filters.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleArrayValue('sizes', size)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                    active
                      ? 'border-emeraldBrand bg-emeraldBrand text-white'
                      : 'border-borderGray bg-white text-charcoal hover:border-emeraldBrand'
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Colors */}
      {availableColors.length > 0 && (
        <div className="space-y-2.5 border-t border-borderGray pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-charcoal/60">Color</p>
          <div className="flex flex-wrap gap-2">
            {availableColors.map((c) => {
              const active = filters.colors.includes(c.name);
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => toggleArrayValue('colors', c.name)}
                  title={c.name}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all',
                    active
                      ? 'border-emeraldBrand bg-emeraldBrand-50 font-semibold text-forest'
                      : 'border-borderGray bg-white text-charcoal/80 hover:border-emeraldBrand'
                  )}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Brands */}
      <div className="space-y-2.5 border-t border-borderGray pt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-charcoal/60">Brand / Studio</p>
        <div className="space-y-2">
          {brands.map((b) => {
            const checked = filters.brands.includes(b.name);
            return (
              <label
                key={b.id}
                className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer hover:text-emeraldBrand"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => toggleArrayValue('brands', b.name)}
                />
                <span className="truncate">{b.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <div className="space-y-2.5 border-t border-borderGray pt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-charcoal/60">Availability</p>
        <div className="space-y-2">
          {availabilityOptions.map((status) => (
            <label key={status} className="flex items-center gap-2.5 text-sm cursor-pointer">
              <Checkbox
                checked={filters.availability.includes(status)}
                onCheckedChange={() => toggleArrayValue('availability', status)}
              />
              <span>{status}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Delivery Time */}
      <div className="space-y-2.5 border-t border-borderGray pt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-charcoal/60">Delivery Speed</p>
        <div className="space-y-1.5">
          {deliveryOptions.map((opt) => (
            <label key={opt.id} className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="radio"
                name={radioName}
                checked={filters.deliverySpeed === opt.id}
                onChange={() => onChange({ ...filters, deliverySpeed: opt.id })}
                className="accent-emeraldBrand h-4 w-4"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
}
