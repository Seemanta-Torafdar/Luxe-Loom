import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  DownloadCloud,
  Link2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SUPPORTED_MARKETPLACES } from '@/constants/brand';
import { useStore, useToast } from '@/hooks';
import { calculateImportBreakdown, formatBdt } from '@/utils/currency';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const MOCK_IMPORT_TEMPLATES = {
  tmall: {
    name: 'Tmall Atelier Merino & Mulberry Knit Cardigan',
    brand: 'SilkHorizon Hangzhou',
    marketplace: 'Tmall Flagship',
    chinaPriceCny: 280,
    originalCnyPrice: 340,
    shippingBdt: 320,
    serviceChargeBdt: 200,
    estimatedDelivery: '7–10 Days (Air Express)',
    images: ['/images/trench-blazer.jpg', '/images/silk-scarf.jpg'],
    sizes: ['S', 'M', 'L'],
    colors: [
      { name: 'Deep Forest', hex: '#183D35' },
      { name: 'Warm Ivory', hex: '#F7F5EF' },
    ],
    description:
      'Fine-gauge Hangzhou mulberry silk & merino blend knit cardigan imported directly from verified Tmall flagship store.',
  },
  '1688': {
    name: '1688 Verified Brass & Emerald Architectural Desk Lamp',
    brand: 'LumenArc Guzhen',
    marketplace: '1688 Wholesale Direct',
    chinaPriceCny: 195,
    originalCnyPrice: 240,
    shippingBdt: 350,
    serviceChargeBdt: 200,
    estimatedDelivery: '10–14 Days (Air Cargo)',
    images: ['/images/table-lamp.jpg'],
    sizes: ['28 cm Cordless', '34 cm Studio'],
    colors: [
      { name: 'Emerald Brass', hex: '#0F5C45' },
      { name: 'Champagne Gold', hex: '#D4AF37' },
    ],
    description:
      'Direct Guzhen lighting factory batch featuring touch dimmer, 5200mAh USB-C cell, and weighted brass base.',
  },
  jd: {
    name: 'JD.com Flagship Acoustic ANC Travel Headphones',
    brand: 'Aether Audio Lab',
    marketplace: 'JD.com Official',
    chinaPriceCny: 390,
    originalCnyPrice: 460,
    shippingBdt: 360,
    serviceChargeBdt: 220,
    estimatedDelivery: '7–10 Days (Air Express)',
    images: ['/images/anc-headphones.jpg'],
    sizes: ['Global Edition'],
    colors: [
      { name: 'Deep Forest', hex: '#183D35' },
      { name: 'Matte Charcoal', hex: '#242A27' },
    ],
    description:
      'Official Shenzhen flagship acoustic ANC headphones with multipoint Bluetooth 5.4 and hard travel shell.',
  },
};

export function AdminImportPage() {
  const { categories, currency, addProduct } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [url, setUrl] = useState('https://detail.tmall.com/item.htm?id=784912304');
  const [importing, setImporting] = useState(false);
  const [importStep, setImportStep] = useState(0);
  const [draft, setDraft] = useState(null);

  const [newSizeInput, setNewSizeInput] = useState('');
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#0F5C45');
  const [newImageUrl, setNewImageUrl] = useState('');

  const handleSimulateImport = (e) => {
    e?.preventDefault();
    if (!url.trim()) return;
    setImporting(true);
    setImportStep(1);
    setDraft(null);

    const lower = url.toLowerCase();
    const template = lower.includes('1688')
      ? MOCK_IMPORT_TEMPLATES['1688']
      : lower.includes('jd')
      ? MOCK_IMPORT_TEMPLATES.jd
      : MOCK_IMPORT_TEMPLATES.tmall;

    window.setTimeout(() => setImportStep(2), 450);
    window.setTimeout(() => setImportStep(3), 900);
    window.setTimeout(() => {
      setImporting(false);
      setImportStep(0);
      setDraft({
        ...template,
        sourceUrl: url.trim(),
        categoryId: categories[0]?.id || 'cat-silk-apparel',
        categoryName: categories[0]?.name || 'Silk & Apparel',
        stock: 25,
      });
      showToast({
        title: 'Product Preview Ready',
        description: `Imported mock metadata from ${template.marketplace}.`,
        type: 'info',
      });
    }, 1350);
  };

  const handlePublish = () => {
    if (!draft) return;
    const cat = categories.find((c) => c.id === draft.categoryId) || categories[0];
    const discountPercent =
      draft.originalCnyPrice > draft.chinaPriceCny
        ? Math.round(((draft.originalCnyPrice - draft.chinaPriceCny) / draft.originalCnyPrice) * 100)
        : 0;

    const created = addProduct({
      ...draft,
      sku: `LL-IMP-${Math.floor(100 + Math.random() * 899)}`,
      categoryId: cat.id,
      categoryName: cat.name,
      subcategory: cat.subcategories?.[0] || 'Imported Finds',
      discountPercent,
      availability: 'In Stock',
      deliveryDaysMin: 7,
      deliveryDaysMax: 10,
      isTrending: true,
      isNewArrival: true,
      isBestSeller: false,
      isSpecialOffer: discountPercent > 10,
      isPublished: true,
      specifications: [
        { label: 'Source Marketplace', value: draft.marketplace },
        { label: 'Origin Inspection', value: 'Guangzhou QC Warehouse Verified' },
      ],
    });

    showToast({
      title: 'Imported Product Published!',
      description: `${created.name} is now live in the customer storefront.`,
      type: 'success',
    });
    navigate('/admin/products');
  };

  const previewBreakdown = draft
    ? calculateImportBreakdown({
        chinaPriceCny: draft.chinaPriceCny,
        exchangeRate: currency.cnyToBdtRate,
        shippingBdt: draft.shippingBdt,
        serviceChargeBdt: draft.serviceChargeBdt,
      })
    : null;

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Simulated China Link Parser
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Product Import Interface
        </h1>
        <p className="text-sm text-charcoal/65 mt-1">
          Paste a Taobao, 1688, Tmall, Alibaba, or JD.com link to simulate extracting product
          images, CNY pricing, and variants before publishing to Luxe & Loom.
        </p>
      </div>

      {/* URL Input & Marketplace Badges */}
      <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-charcoal/55 mr-1">
            Supported Marketplaces:
          </span>
          {SUPPORTED_MARKETPLACES.map((mp) => (
            <button
              key={mp.id}
              type="button"
              onClick={() => setUrl(`https://${mp.domain}/item-demo-${mp.id}.html`)}
              className="inline-flex items-center gap-1.5 rounded-full border border-borderGray bg-ivory/70 px-3 py-1 text-xs font-semibold text-forest hover:border-emeraldBrand transition-colors"
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: mp.color }} />
              <span>{mp.name}</span>
              <span className="text-[10px] text-charcoal/50 hidden sm:inline">· {mp.badge}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSimulateImport} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/45" />
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste Taobao / 1688 / Tmall / JD.com product URL..."
              className="pl-10 h-12"
            />
          </div>
          <Button type="submit" size="lg" variant="tangerine" disabled={importing} className="h-12">
            {importing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Importing...</span>
              </>
            ) : (
              <>
                <DownloadCloud className="h-4 w-4" />
                <span>Import Product</span>
              </>
            )}
          </Button>
        </form>

        {/* Loading Animation */}
        {importing && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-emeraldBrand/20 bg-ivory/80 p-5 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-forest">
              <Sparkles className="h-4 w-4 text-tangerine animate-pulse" />
              <span>Simulating Chinese Marketplace Extraction...</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {[
                { step: 1, label: 'Reading marketplace catalog metadata' },
                { step: 2, label: 'Extracting CNY pricing & variant swatches' },
                { step: 3, label: `Applying 1 CNY = ৳${currency.cnyToBdtRate} import formula` },
              ].map((s) => (
                <div
                  key={s.step}
                  className={`flex items-center gap-2 rounded-xl border p-3 ${
                    importStep >= s.step
                      ? 'border-emeraldBrand/30 bg-white text-forest font-semibold'
                      : 'border-borderGray bg-white/40 text-charcoal/45'
                  }`}
                >
                  {importStep > s.step ? (
                    <CheckCircle2 className="h-4 w-4 text-emeraldBrand shrink-0" />
                  ) : importStep === s.step ? (
                    <Loader2 className="h-4 w-4 text-tangerine animate-spin shrink-0" />
                  ) : (
                    <span className="h-4 w-4 rounded-full border border-borderGray shrink-0" />
                  )}
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Editable Product Preview */}
      {draft && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left: Images & Live Card Preview */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-borderGray bg-white p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-forest">Extracted Product Images</h2>
                <Badge variant="default">{draft.marketplace}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {draft.images.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square overflow-hidden rounded-xl border border-borderGray bg-ivory"
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                    {draft.images.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            images: d.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute right-2 top-2 rounded-lg bg-white/90 p-1.5 text-red-600 shadow-sm hover:bg-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="Add image path or URL (e.g. /images/leather-tote.jpg)"
                  className="h-9 text-xs"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!newImageUrl.trim()) return;
                    setDraft((d) => ({ ...d, images: [...d.images, newImageUrl.trim()] }));
                    setNewImageUrl('');
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {previewBreakdown && (
              <div className="rounded-2xl border border-emeraldBrand/25 bg-ivory/80 p-5 space-y-2 text-sm tabular-nums">
                <p className="text-xs font-bold uppercase tracking-wider text-emeraldBrand">
                  Calculated BDT Storefront Price
                </p>
                <div className="flex justify-between text-charcoal/70">
                  <span>China Price (¥{draft.chinaPriceCny})</span>
                  <span>{formatBdt(previewBreakdown.unitConvertedBdt)}</span>
                </div>
                <div className="flex justify-between text-charcoal/70">
                  <span>Shipping + Service</span>
                  <span>{formatBdt(Number(draft.shippingBdt) + Number(draft.serviceChargeBdt))}</span>
                </div>
                <div className="flex justify-between border-t border-borderGray pt-2 font-bold text-forest text-base">
                  <span>Storefront Landed Price</span>
                  <span className="text-emeraldBrand">{formatBdt(previewBreakdown.unitTotalBdt)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Right: Editable Information Form */}
          <div className="lg:col-span-7 rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-5">
            <h2 className="text-lg font-bold text-forest border-b border-borderGray pb-3">
              Edit Imported Product Details
            </h2>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Product Name</Label>
                <Input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select
                    value={draft.categoryId}
                    onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Brand / Studio</Label>
                  <Input
                    value={draft.brand}
                    onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label>China Price (CNY ¥)</Label>
                  <Input
                    type="number"
                    value={draft.chinaPriceCny}
                    onChange={(e) =>
                      setDraft({ ...draft, chinaPriceCny: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Shipping (BDT ৳)</Label>
                  <Input
                    type="number"
                    value={draft.shippingBdt}
                    onChange={(e) =>
                      setDraft({ ...draft, shippingBdt: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Service (BDT ৳)</Label>
                  <Input
                    type="number"
                    value={draft.serviceChargeBdt}
                    onChange={(e) =>
                      setDraft({ ...draft, serviceChargeBdt: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>

              {/* Editable Sizes */}
              <div className="space-y-2">
                <Label>Available Sizes</Label>
                <div className="flex flex-wrap gap-2">
                  {draft.sizes.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ivory border border-borderGray px-3 py-1 text-xs font-semibold text-forest"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({ ...draft, sizes: draft.sizes.filter((x) => x !== s) })
                        }
                        className="text-charcoal/45 hover:text-red-600"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newSizeInput}
                    onChange={(e) => setNewSizeInput(e.target.value)}
                    placeholder="Add size (e.g. XL)"
                    className="h-9 text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (!newSizeInput.trim()) return;
                      setDraft({ ...draft, sizes: [...draft.sizes, newSizeInput.trim()] });
                      setNewSizeInput('');
                    }}
                  >
                    Add Size
                  </Button>
                </div>
              </div>

              {/* Editable Colors */}
              <div className="space-y-2">
                <Label>Available Colors</Label>
                <div className="flex flex-wrap gap-2">
                  {draft.colors.map((c) => (
                    <span
                      key={c.name}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white border border-borderGray px-3 py-1 text-xs font-semibold text-forest"
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            colors: draft.colors.filter((x) => x.name !== c.name),
                          })
                        }
                        className="text-charcoal/45 hover:text-red-600"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="h-9 w-11 rounded-lg border border-borderGray p-0.5 bg-white cursor-pointer"
                  />
                  <Input
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder="Color name (e.g. Jade Olive)"
                    className="h-9 text-xs flex-1"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (!newColorName.trim()) return;
                      setDraft({
                        ...draft,
                        colors: [...draft.colors, { name: newColorName.trim(), hex: newColorHex }],
                      });
                      setNewColorName('');
                    }}
                  >
                    Add Color
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Button type="button" size="lg" onClick={handlePublish} className="flex-1">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Publish to Storefront</span>
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={() => setDraft(null)}
                >
                  Discard Draft
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
