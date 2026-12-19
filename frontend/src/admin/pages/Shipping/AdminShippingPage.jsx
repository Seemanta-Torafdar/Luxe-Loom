import { useState } from 'react';
import { Plane, Edit, Save } from 'lucide-react';
import { useStore, useToast } from '@/hooks';
import { formatBdt } from '@/utils/currency';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

export function AdminShippingPage() {
  const { shippingMethods, updateShippingMethod, toggleShippingMethod } = useStore();
  const { showToast } = useToast();
  const [editingId, setEditingId] = useState(null);
  const [costDraft, setCostDraft] = useState(0);
  const [daysDraft, setDaysDraft] = useState('');

  const startEdit = (m) => {
    setEditingId(m.id);
    setCostDraft(m.costBdt);
    setDaysDraft(m.estimatedDays);
  };

  const saveEdit = (id) => {
    updateShippingMethod(id, { costBdt: Number(costDraft) || 0, estimatedDays: daysDraft });
    setEditingId(null);
    showToast({ title: 'Shipping Method Updated', type: 'success' });
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Freight Corridors
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Shipping Management
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {shippingMethods.map((m) => {
          const isEditing = editingId === m.id;
          return (
            <div
              key={m.id}
              className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emeraldBrand/10 text-emeraldBrand">
                    <Plane className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-forest">{m.name}</h3>
                    <p className="text-xs text-charcoal/60">{m.carrier}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={m.status === 'Active' ? 'success' : 'muted'}>{m.status}</Badge>
                  <Switch
                    checked={m.status === 'Active'}
                    onCheckedChange={() => {
                      toggleShippingMethod(m.id);
                      showToast({ title: `${m.name} status updated`, type: 'info' });
                    }}
                  />
                </div>
              </div>

              <p className="text-xs text-charcoal/75">{m.description}</p>

              {isEditing ? (
                <div className="grid grid-cols-2 gap-3 border-t border-borderGray pt-3">
                  <div>
                    <label className="text-xs font-semibold text-charcoal/60">Base Cost (৳)</label>
                    <Input
                      type="number"
                      value={costDraft}
                      onChange={(e) => setCostDraft(e.target.value)}
                      className="h-9 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-charcoal/60">Delivery Days</label>
                    <Input
                      value={daysDraft}
                      onChange={(e) => setDaysDraft(e.target.value)}
                      className="h-9 mt-1"
                    />
                  </div>
                  <Button size="sm" onClick={() => saveEdit(m.id)} className="col-span-2">
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Freight Rule</span>
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-between border-t border-borderGray pt-3 text-sm">
                  <div className="flex gap-4 tabular-nums">
                    <div>
                      <span className="text-xs text-charcoal/55 block">Base Cost</span>
                      <span className="font-bold text-emeraldBrand">{formatBdt(m.costBdt)}</span>
                    </div>
                    <div>
                      <span className="text-xs text-charcoal/55 block">Est. Transit</span>
                      <span className="font-bold text-forest">{m.estimatedDays}</span>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => startEdit(m)}>
                    <Edit className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
