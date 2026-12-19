import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { BANGLADESH_DISTRICTS } from '@/constants/bangladeshDistricts';
import { useAuth, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

const profileSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, 'Valid phone number required'),
  district: z.string().min(2),
  city: z.string().min(2),
});

export function UserProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      district: user?.district || 'Dhaka',
      city: user?.city || 'Banani',
    },
  });

  const onSubmit = (data) => {
    updateProfile(data);
    showToast({
      title: 'Profile Updated',
      description: 'Your personal and delivery details have been saved.',
      type: 'success',
    });
  };

  return (
    <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-6">
      <div className="border-b border-borderGray pb-4">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">My Profile</h1>
        <p className="text-sm text-charcoal/65 mt-0.5">
          Update your contact information for customs & courier notifications.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email Address</Label>
          <Input id="email" type="email" {...register('email')} />
          {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone Number</Label>
          <Input id="phone" {...register('phone')} />
          {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="district">District</Label>
          <Select id="district" {...register('district')}>
            {BANGLADESH_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="city">City / Area</Label>
          <Input id="city" {...register('city')} />
        </div>

        <div className="sm:col-span-2 pt-2">
          <Button type="submit">
            <Save className="h-4 w-4" />
            <span>Save Changes</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
