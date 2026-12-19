import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';
import { BANGLADESH_DISTRICTS } from '@/constants/bangladeshDistricts';
import { useAuth, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Full name is required'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().min(10, 'Enter a valid Bangladesh phone number'),
    district: z.string().min(2, 'Select your district'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { district: 'Dhaka' },
  });

  const onSubmit = (data) => {
    const newUser = registerUser({
      name: data.name,
      email: data.email,
      phone: data.phone,
      district: data.district,
    });
    showToast({
      title: 'Account Created!',
      description: `Welcome to Luxe & Loom, ${newUser.name}.`,
      type: 'success',
    });
    navigate('/account');
  };

  return (
    <div className="container py-10 sm:py-14 flex justify-center">
      <div className="w-full max-w-lg rounded-3xl border border-borderGray bg-white p-6 sm:p-8 shadow-elevated space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emeraldBrand/10 text-emeraldBrand">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-forest">Create Your Account</h1>
          <p className="text-sm text-charcoal/65">
            Shop thousands of Chinese marketplace items with doorstep Bangladesh delivery.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" {...register('name')} placeholder="Amina Rahman" />
            {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" {...register('email')} placeholder="you@example.com" />
              {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" {...register('phone')} placeholder="+880 1712-XXXXXX" />
              {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="district">Primary Delivery District</Label>
            <Select id="district" {...register('district')}>
              {BANGLADESH_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register('password')} placeholder="••••••••" />
              {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                {...register('confirmPassword')}
                placeholder="••••••••"
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full">
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-charcoal/70">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-emeraldBrand hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
