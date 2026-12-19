import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, ImagePlus, Link2, Sparkles, UploadCloud } from 'lucide-react';
import { SUPPORTED_MARKETPLACES } from '@/constants/brand';
import { useAuth, useStore, useToast } from '@/hooks';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

const requestSchema = z.object({
  productUrl: z.string().url('Please paste a valid product URL (https://...)'),
  productName: z.string().min(3, 'Enter the product name'),
  productImage: z.string().optional(),
  description: z.string().min(10, 'Describe color, model, or specs'),
  quantity: z.coerce.number().min(1, 'Minimum quantity is 1'),
  instructions: z.string().optional(),
});

export function RequestProductPage() {
  const [searchParams] = useSearchParams();
  const { submitProductRequest } = useStore();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [uploadedPreview, setUploadedPreview] = useState('/images/table-lamp.jpg');
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      productUrl: searchParams.get('url') || '',
      productName: searchParams.get('name') || '',
      productImage: '/images/table-lamp.jpg',
      quantity: 1,
      description: '',
      instructions: '',
    },
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreview(reader.result);
        setValue('productImage', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (data) => {
    const detectedMarketplace =
      SUPPORTED_MARKETPLACES.find((m) => data.productUrl.toLowerCase().includes(m.id))?.name ||
      'China Direct';

    const created = submitProductRequest({
      productUrl: data.productUrl,
      productName: data.productName,
      image: uploadedPreview || data.productImage || '/images/hero-collection.jpg',
      description: data.description,
      quantity: data.quantity,
      instructions: data.instructions || 'Standard Guangzhou QC inspection.',
      marketplace: detectedMarketplace,
      customerName: user?.name || 'Guest Shopper',
      customerEmail: user?.email || 'guest@luxeandloom.bd',
    });

    setSubmittedRequest(created);
    showToast({
      title: 'Product Request Submitted',
      description: `Reference ${created.id} sent to Guangzhou Sourcing Desk.`,
      type: 'success',
    });
  };

  return (
    <div className="container py-6 sm:py-10 space-y-8">
      <Breadcrumb items={[{ label: 'Request a Product' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <Badge variant="tangerineSoft">Custom China Concierge</Badge>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest leading-tight">
            Request Any Product From China
          </h1>
          <p className="text-sm sm:text-base text-charcoal/75 leading-relaxed">
            Paste a link from Taobao, 1688, Tmall, Alibaba, or JD.com. Our bilingual buyers in
            Guangzhou verify merchant reliability, inspect specs, and deliver an exact Taka quote
            within 4 business hours.
          </p>

          <div className="rounded-2xl border border-borderGray bg-ivory/75 p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-forest">
              Supported Chinese Marketplaces
            </p>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_MARKETPLACES.map((m) => (
                <span
                  key={m.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-borderGray bg-white px-3 py-1 text-xs font-semibold text-charcoal"
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.color }} />
                  {m.name}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-borderGray bg-white p-5 space-y-2 text-xs text-charcoal/70 shadow-card">
            <p className="font-bold text-forest text-sm">Quick Demo Link Presets</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                {
                  name: 'Tmall Espresso Brewer',
                  url: 'https://detail.tmall.com/item.htm?id=792014451',
                },
                {
                  name: '1688 Brass Table Lamp',
                  url: 'https://detail.1688.com/offer/728190441.html',
                },
              ].map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => {
                    setValue('productUrl', preset.url);
                    setValue('productName', preset.name);
                  }}
                  className="rounded-lg border border-emeraldBrand/25 bg-emeraldBrand-50/50 px-3 py-1.5 font-semibold text-emeraldBrand hover:bg-emeraldBrand hover:text-white transition-colors"
                >
                  Fill {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submittedRequest ? (
            <div className="rounded-3xl border border-emeraldBrand/25 bg-ivory/75 p-6 sm:p-10 text-center space-y-5 shadow-elevated">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emeraldBrand text-white">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-tangerine-600">
                  Request Logged · {submittedRequest.id}
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-forest">
                  Sourcing Quote Requested!
                </h2>
                <p className="mt-2 text-sm text-charcoal/70 max-w-md mx-auto">
                  We received your request for <strong>{submittedRequest.productName}</strong> (Qty:{' '}
                  {submittedRequest.quantity}). Our Guangzhou team is verifying the supplier now.
                </p>
              </div>

              <div className="rounded-2xl border border-borderGray bg-white p-4 text-left flex items-center gap-4">
                <img
                  src={submittedRequest.image}
                  alt={submittedRequest.productName}
                  className="h-16 w-16 rounded-xl object-cover border border-borderGray"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-forest truncate">{submittedRequest.productName}</p>
                  <p className="text-xs text-charcoal/60 truncate">{submittedRequest.productUrl}</p>
                  <Badge variant="tangerineSoft" className="mt-1.5">
                    Status: {submittedRequest.status}
                  </Badge>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                <Button
                  type="button"
                  onClick={() => {
                    setSubmittedRequest(null);
                    reset();
                  }}
                >
                  Submit Another Request
                </Button>
                <Button asChild variant="outline">
                  <Link to="/products">Continue Shopping</Link>
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="rounded-3xl border border-borderGray bg-white p-6 sm:p-8 shadow-card space-y-5"
            >
              <div className="space-y-1.5">
                <Label htmlFor="productUrl">Product URL (Taobao / 1688 / Tmall / JD / Alibaba)</Label>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/45" />
                  <Input
                    id="productUrl"
                    {...register('productUrl')}
                    placeholder="https://detail.1688.com/offer/..."
                    className="pl-10"
                  />
                </div>
                {errors.productUrl && (
                  <p className="text-xs text-red-600">{errors.productUrl.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="productName">Product Name</Label>
                  <Input
                    id="productName"
                    {...register('productName')}
                    placeholder="e.g. Minimalist Brass Cordless Desk Lamp"
                  />
                  {errors.productName && (
                    <p className="text-xs text-red-600">{errors.productName.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input id="quantity" type="number" min="1" {...register('quantity')} />
                  {errors.quantity && (
                    <p className="text-xs text-red-600">{errors.quantity.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Product Reference Image</Label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-dashed border-borderGray bg-ivory/60 p-4">
                  <img
                    src={uploadedPreview}
                    alt="Preview"
                    className="h-20 w-20 rounded-xl object-cover border border-borderGray bg-white shrink-0"
                  />
                  <div className="flex-1 space-y-2 w-full">
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white border border-borderGray px-3 py-2 text-xs font-semibold text-forest hover:border-emeraldBrand">
                        <UploadCloud className="h-4 w-4 text-emeraldBrand" />
                        <span>Upload Screenshot</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <div className="relative">
                      <ImagePlus className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-charcoal/45" />
                      <Input
                        {...register('productImage')}
                        onChange={(e) => {
                          setValue('productImage', e.target.value);
                          if (e.target.value) setUploadedPreview(e.target.value);
                        }}
                        placeholder="Or paste image URL..."
                        className="h-9 pl-8 text-xs bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Product Description / Variant Details</Label>
                <Textarea
                  id="description"
                  rows={3}
                  {...register('description')}
                  placeholder="Specify desired size, color swatch, plug type (220V BD/UK/EU), or edition..."
                />
                {errors.description && (
                  <p className="text-xs text-red-600">{errors.description.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="instructions">Additional Instructions (Optional)</Label>
                <Textarea
                  id="instructions"
                  rows={2}
                  {...register('instructions')}
                  placeholder="e.g. Request gift box, prioritize air express, verify warranty seal..."
                />
              </div>

              <Button type="submit" size="lg" variant="tangerine" className="w-full">
                <Sparkles className="h-4 w-4" />
                <span>Submit Product Request</span>
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
