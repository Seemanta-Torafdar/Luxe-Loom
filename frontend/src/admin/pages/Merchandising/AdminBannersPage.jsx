import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useStore, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';

export function AdminBannersPage() {
  const { banners, addBanner, toggleBanner, deleteBanner } = useStore();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addBanner({
      title,
      subtitle: subtitle || 'Curated Guangzhou & Hangzhou Showcase',
      ctaText: 'Explore Products',
      ctaLink: '/products',
      image: '/images/hero-collection.jpg',
      placement: 'Promotional Strip',
    });
    showToast({ title: 'Banner Created', type: 'success' });
    setTitle('');
    setSubtitle('');
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Storefront Merchandising
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">Banners</h1>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-borderGray bg-white p-5 shadow-card grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Banner Headline" />
        <Input
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="Subtitle / Offer text"
        />
        <Button type="submit">
          <Plus className="h-4 w-4" />
          <span>Add Banner</span>
        </Button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {banners.map((b) => (
          <div
            key={b.id}
            className="overflow-hidden rounded-2xl border border-borderGray bg-white shadow-card"
          >
            <img src={b.image} alt={b.title} className="h-40 w-full object-cover" />
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="ivory">{b.placement}</Badge>
                <div className="flex items-center gap-2">
                  <Switch checked={b.active} onCheckedChange={() => toggleBanner(b.id)} />
                  <button
                    type="button"
                    onClick={() => deleteBanner(b.id)}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <h3 className="font-bold text-forest">{b.title}</h3>
              <p className="text-xs text-charcoal/70">{b.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
