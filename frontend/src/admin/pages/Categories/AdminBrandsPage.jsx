import { useState } from 'react';
import { Award, Plus, Trash2 } from 'lucide-react';
import { useStore, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export function AdminBrandsPage() {
  const { brands, addBrand, deleteBrand } = useStore();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [origin, setOrigin] = useState('');
  const [specialty, setSpecialty] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addBrand({
      name: name.trim(),
      origin: origin.trim() || 'Guangzhou, China',
      specialty: specialty.trim() || 'Curated Direct Import',
    });
    showToast({ title: 'Brand Added', description: name, type: 'success' });
    setName('');
    setOrigin('');
    setSpecialty('');
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Supplier Partners
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Brands & Studios ({brands.length})
        </h1>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-borderGray bg-white p-5 shadow-card grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Brand Name" />
        <Input
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          placeholder="Origin Hub (e.g. Shenzhen)"
        />
        <Input
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          placeholder="Specialty"
        />
        <Button type="submit">
          <Plus className="h-4 w-4" />
          <span>Add Brand</span>
        </Button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {brands.map((b) => (
          <div
            key={b.id}
            className="rounded-2xl border border-borderGray bg-white p-5 shadow-card flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emeraldBrand/10 text-emeraldBrand">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-forest">{b.name}</h3>
                  <p className="text-xs text-charcoal/60">{b.origin}</p>
                </div>
              </div>
              <Badge variant="success">Verified</Badge>
            </div>
            <p className="text-xs text-charcoal/75">{b.specialty}</p>
            <div className="flex items-center justify-between border-t border-borderGray pt-3 text-xs">
              <span className="font-semibold text-forest">Rating {b.rating} ★</span>
              <button
                type="button"
                onClick={() => deleteBrand(b.id)}
                className="text-red-600 hover:underline inline-flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
