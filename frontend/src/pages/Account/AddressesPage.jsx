import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Plus, Trash2, Check } from 'lucide-react';
import { BANGLADESH_DISTRICTS } from '@/constants/bangladeshDistricts';
import { useAuth, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Modal } from '@/components/common/Modal';

const addressSchema = z.object({
  label: z.string().min(2, 'Label required (e.g. Home)'),
  recipient: z.string().min(2, 'Recipient name required'),
  phone: z.string().min(10, 'Phone number required'),
  district: z.string().min(2),
  city: z.string().min(2),
  fullAddress: z.string().min(6, 'Street address required'),
});

export function AddressesPage() {
  const { addresses, addAddress, setDefaultAddress, deleteAddress } = useAuth();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: { district: 'Dhaka' },
  });

  const onSubmit = (data) => {
    addAddress(data);
    showToast({ title: 'Address Saved', description: `${data.label} added to address book.`, type: 'success' });
    reset();
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-borderGray bg-white p-5 shadow-card">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">My Addresses</h1>
          <p className="text-sm text-charcoal/65">Saved Bangladesh delivery locations.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>Add Address</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className="rounded-2xl border border-borderGray bg-white p-5 shadow-card flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-forest">
                  <MapPin className="h-4 w-4 text-emeraldBrand" />
                  {addr.label}
                </span>
                {addr.isDefault && (
                  <span className="rounded-full bg-emeraldBrand/10 px-2.5 py-0.5 text-[11px] font-bold text-emeraldBrand">
                    Default
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-charcoal">{addr.recipient}</p>
              <p className="text-xs text-charcoal/70">{addr.fullAddress}</p>
              <p className="text-xs text-charcoal/60">
                {addr.city}, {addr.district} · {addr.phone}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-borderGray pt-3">
              {!addr.isDefault ? (
                <Button size="sm" variant="outline" onClick={() => setDefaultAddress(addr.id)}>
                  <Check className="h-3.5 w-3.5" />
                  <span>Set Default</span>
                </Button>
              ) : (
                <span className="text-xs text-emeraldBrand font-medium">Primary Delivery Hub</span>
              )}
              <button
                type="button"
                onClick={() => deleteAddress(addr.id)}
                className="rounded-lg p-2 text-charcoal/45 hover:bg-red-50 hover:text-red-600"
                aria-label="Delete address"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onOpenChange={setModalOpen} title="Add Delivery Address">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Label</Label>
              <Input {...register('label')} placeholder="Home / Office" />
              {errors.label && <p className="text-xs text-red-600">{errors.label.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Recipient</Label>
              <Input {...register('recipient')} placeholder="Full Name" />
              {errors.recipient && <p className="text-xs text-red-600">{errors.recipient.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input {...register('phone')} placeholder="+880 17..." />
              {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>District</Label>
              <Select {...register('district')}>
                {BANGLADESH_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>City / Thana</Label>
            <Input {...register('city')} placeholder="e.g. Banani, Uttara" />
          </div>
          <div className="space-y-1">
            <Label>Full Address</Label>
            <Input {...register('fullAddress')} placeholder="Apartment, House, Road" />
            {errors.fullAddress && <p className="text-xs text-red-600">{errors.fullAddress.message}</p>}
          </div>
          <Button type="submit" className="w-full">
            Save Address
          </Button>
        </form>
      </Modal>
    </div>
  );
}
