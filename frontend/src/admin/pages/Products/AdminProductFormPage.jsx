import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Save, Trash2, UploadCloud } from 'lucide-react';
import { useStore, useToast } from '@/hooks';
import { calculateImportBreakdown, formatBdt } from '@/utils/currency';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

export function AdminProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, categories, brands, currency, addProduct, updateProduct } = useStore();
  const { showToast } = useToast();

  const existing = id ? products.find((p) => p.id === id) : null;

  const createEmptyForm = () => ({
    name: '',
    sku: `LL-NEW-${Math.floor(100 + Math.random() * 899)}`,
    categoryId: categories[0]?.id || '',
    brand: brands[0]?.name || 'SilkHorizon Hangzhou',
    marketplace: 'Tmall Flagship',
    sourceUrl: 'https://detail.tmall.com/item.htm?id=700001',
    chinaPriceCny: 120,
    originalCnyPrice: 150,
    shippingBdt: 300,
    serviceChargeBdt: 200,
    estimatedDelivery: '7–10 Days (Air Express)',
    deliveryDaysMin: 7,
    deliveryDaysMax: 10,
    availability: 'In Stock',
    stock: 20,
    isPublished: true,
    isTrending: true,
    isNewArrival: true,
    isBestSeller: false,
    isSpecialOffer: false,
    images: ['/images/silk-scarf.jpg'],
    sizes: ['Standard'],
    colors: [{ name: 'Primary Emerald', hex: '#0F5C45' }],
    description: '',
    specifications: [{ label: 'Origin Hub', value: 'Guangzhou QC Verified' }],
  });

  const [form, setForm] = useState(() => existing || createEmptyForm());

  useEffect(() => {
    setForm(existing || createEmptyForm());
  }, [id]);

  const [imageUrlInput, setImageUrlInput] = useState('');
  const [sizeInput, setSizeInput] = useState('');
  const [colorName, setColorName] = useState('');
  const [colorHex, setColorHex] = useState('#0F5C45');

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setForm((prev) => ({ ...prev, images: [...prev.images, reader.result] }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast({ title: 'Product Name Required', type: 'warning' });
      return;
    }

    const cat = categories.find((c) => c.id === form.categoryId) || categories[0];
    const discountPercent =
      form.originalCnyPrice > form.chinaPriceCny
        ? Math.round(((form.originalCnyPrice - form.chinaPriceCny) / form.originalCnyPrice) * 100)
        : 0;

    const payload = {
      ...form,
      categoryName: cat?.name || 'Curated Finds',
      subcategory: cat?.subcategories?.[0] || 'Featured',
      discountPercent,
    };

    if (existing) {
      updateProduct(existing.id, payload);
      showToast({ title: 'Product Updated', description: payload.name, type: 'success' });
    } else {
      addProduct(payload);
      showToast({ title: 'Product Created', description: payload.name, type: 'success' });
    }
    navigate('/admin/products');
  };

  const breakdown = calculateImportBreakdown({
    chinaPriceCny: form.chinaPriceCny,
    exchangeRate: currency.cnyToBdtRate,
    shippingBdt: form.shippingBdt,
    serviceChargeBdt: form.serviceChargeBdt,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emeraldBrand hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Products</span>
          </Link>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-forest">
            {existing ? `Edit: ${existing.name}` : 'Add New Product'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Basic Details */}
          <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-4">
            <h2 className="text-base font-bold text-forest border-b border-borderGray pb-2">
              Core Product Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Product Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Hangzhou Mulberry Silk Scarf"
                />
              </div>
              <div className="space-y-1.5">
                <Label>SKU</Label>
                <Input
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Brand</Label>
                <Select
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Availability</Label>
                <Select
                  value={form.availability}
                  onChange={(e) => setForm({ ...form, availability: e.target.value })}
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Pre-Order">Pre-Order</option>
                  <option value="Low Stock">Low Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Material, China factory origin, dimensions, and key highlights..."
              />
            </div>
          </div>

          {/* Multiple Images */}
          <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-4">
            <h2 className="text-base font-bold text-forest border-b border-borderGray pb-2">
              Multiple Image Upload
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {form.images.map((img, idx) => (
                <div
                  key={idx}
                  className="relative aspect-square rounded-xl overflow-hidden border border-borderGray bg-ivory"
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        images: prev.images.filter((_, i) => i !== idx),
                      }))
                    }
                    className="absolute right-1.5 top-1.5 rounded-lg bg-white/90 p-1 text-red-600 shadow-sm"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-borderGray bg-ivory/60 text-xs font-semibold text-emeraldBrand hover:border-emeraldBrand">
                <UploadCloud className="h-5 w-5 mb-1" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <div className="flex gap-2">
              <Input
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or append image URL (e.g. /images/table-lamp.jpg)"
                className="h-10 text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!imageUrlInput.trim()) return;
                  setForm((prev) => ({ ...prev, images: [...prev.images, imageUrlInput.trim()] }));
                  setImageUrlInput('');
                }}
              >
                Add Image
              </Button>
            </div>
          </div>

          {/* Variants */}
          <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-4">
            <h2 className="text-base font-bold text-forest border-b border-borderGray pb-2">
              Product Variants (Sizes & Colors)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Sizes / Editions</Label>
                <div className="flex flex-wrap gap-1.5">
                  {form.sizes.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded-full bg-ivory border border-borderGray px-2.5 py-1 text-xs font-semibold"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, sizes: prev.sizes.filter((x) => x !== s) }))
                        }
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={sizeInput}
                    onChange={(e) => setSizeInput(e.target.value)}
                    placeholder="Add size"
                    className="h-9 text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (!sizeInput.trim()) return;
                      setForm((prev) => ({ ...prev, sizes: [...prev.sizes, sizeInput.trim()] }));
                      setSizeInput('');
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Colors</Label>
                <div className="flex flex-wrap gap-1.5">
                  {form.colors.map((c) => (
                    <span
                      key={c.name}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white border border-borderGray px-2.5 py-1 text-xs font-semibold"
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            colors: prev.colors.filter((x) => x.name !== c.name),
                          }))
                        }
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={colorHex}
                    onChange={(e) => setColorHex(e.target.value)}
                    className="h-9 w-10 rounded-lg border border-borderGray p-0.5"
                  />
                  <Input
                    value={colorName}
                    onChange={(e) => setColorName(e.target.value)}
                    placeholder="Color name"
                    className="h-9 text-xs flex-1"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (!colorName.trim()) return;
                      setForm((prev) => ({
                        ...prev,
                        colors: [...prev.colors, { name: colorName.trim(), hex: colorHex }],
                      }));
                      setColorName('');
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Pricing, Stock & Publishing */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-borderGray bg-white p-5 shadow-card space-y-4">
            <h2 className="text-base font-bold text-forest border-b border-borderGray pb-2">
              Pricing & Stock
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>China Price (¥)</Label>
                <Input
                  type="number"
                  value={form.chinaPriceCny}
                  onChange={(e) => setForm({ ...form, chinaPriceCny: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-1">
                <Label>Original (¥)</Label>
                <Input
                  type="number"
                  value={form.originalCnyPrice}
                  onChange={(e) =>
                    setForm({ ...form, originalCnyPrice: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Shipping (৳)</Label>
                <Input
                  type="number"
                  value={form.shippingBdt}
                  onChange={(e) => setForm({ ...form, shippingBdt: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-1">
                <Label>Service Fee (৳)</Label>
                <Input
                  type="number"
                  value={form.serviceChargeBdt}
                  onChange={(e) =>
                    setForm({ ...form, serviceChargeBdt: Number(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <div className="rounded-xl bg-ivory p-3.5 text-sm tabular-nums space-y-1">
              <div className="flex justify-between text-xs text-charcoal/70">
                <span>Converted (×{currency.cnyToBdtRate})</span>
                <span>{formatBdt(breakdown.unitConvertedBdt)}</span>
              </div>
              <div className="flex justify-between font-bold text-forest">
                <span>Landed Price</span>
                <span className="text-emeraldBrand">{formatBdt(breakdown.unitTotalBdt)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Stock Count</Label>
                <Input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-1">
                <Label>Delivery Window</Label>
                <Input
                  value={form.estimatedDelivery}
                  onChange={(e) => setForm({ ...form, estimatedDelivery: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-borderGray pt-3">
              <div className="flex items-center justify-between">
                <Label>Published on Storefront</Label>
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(v) => setForm({ ...form, isPublished: v })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Mark as Trending</Label>
                <Switch
                  checked={form.isTrending}
                  onCheckedChange={(v) => setForm({ ...form, isTrending: v })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Special Offer Badge</Label>
                <Switch
                  checked={form.isSpecialOffer}
                  onCheckedChange={(v) => setForm({ ...form, isSpecialOffer: v })}
                />
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full">
              <Save className="h-4 w-4" />
              <span>{existing ? 'Save Product Changes' : 'Create Product'}</span>
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
