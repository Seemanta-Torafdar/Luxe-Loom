import { useState } from 'react';
import { Plus, TicketPercent } from 'lucide-react';
import { useStore, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';

export function AdminCouponsPage() {
  const { coupons, addCoupon, toggleCoupon } = useStore();
  const { showToast } = useToast();
  const [code, setCode] = useState('');
  const [type, setType] = useState('percent');
  const [value, setValue] = useState(10);
  const [minSpendBdt, setMinSpendBdt] = useState(2000);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    addCoupon({
      code,
      type,
      value: Number(value) || 10,
      minSpendBdt: Number(minSpendBdt) || 0,
      description: `${type === 'percent' ? `${value}%` : `৳${value}`} promotional privilege`,
      expiry: '2027-06-30',
    });
    showToast({ title: `Coupon ${code.toUpperCase()} Created`, type: 'success' });
    setCode('');
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Promotions
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">Coupons & Promos</h1>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-borderGray bg-white p-5 shadow-card grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
      >
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Code (e.g. EID20)"
          className="uppercase"
        />
        <Select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="percent">Percent (%)</option>
          <option value="fixed">Fixed (BDT ৳)</option>
        </Select>
        <Input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Value"
        />
        <Input
          type="number"
          value={minSpendBdt}
          onChange={(e) => setMinSpendBdt(e.target.value)}
          placeholder="Min Spend ৳"
        />
        <Button type="submit">
          <Plus className="h-4 w-4" />
          <span>Add Coupon</span>
        </Button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl border border-borderGray bg-white p-5 shadow-card space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-base font-bold text-forest">
                <TicketPercent className="h-4 w-4 text-tangerine" />
                {c.code}
              </span>
              <Switch checked={c.active} onCheckedChange={() => toggleCoupon(c.id)} />
            </div>
            <p className="text-xs text-charcoal/70">{c.description}</p>
            <div className="flex items-center justify-between text-xs border-t border-borderGray pt-3">
              <Badge variant={c.active ? 'success' : 'muted'}>
                {c.active ? 'Active' : 'Paused'}
              </Badge>
              <span className="text-charcoal/60">Min ৳{c.minSpendBdt.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
