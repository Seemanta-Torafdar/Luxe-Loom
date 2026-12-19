import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, LogIn, Sparkles } from 'lucide-react';
import { useAuth, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export function LoginPage() {
  const { login, loginDemoUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = (data) => {
    const user = login({ email: data.email });
    showToast({
      title: `Welcome back, ${user.name}`,
      description: 'Signed in to your Luxe & Loom account.',
      type: 'success',
    });
    navigate('/account');
  };

  const handleDemo = () => {
    const user = loginDemoUser();
    showToast({
      title: `Demo Account Active`,
      description: `Signed in as ${user.name} (${user.email}).`,
      type: 'success',
    });
    navigate('/account');
  };

  return (
    <div className="container py-10 sm:py-16 flex justify-center">
      <div className="w-full max-w-md rounded-3xl border border-borderGray bg-white p-6 sm:p-8 shadow-elevated space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emeraldBrand/10 text-emeraldBrand">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-forest">Welcome Back</h1>
          <p className="text-sm text-charcoal/65">
            Sign in to track shipments, manage addresses, and view your China import orders.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email Address</Label>
            <Input id="email" type="email" {...register('email')} placeholder="amina.rahman@example.com" />
            {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link to="/forgot-password" className="text-xs font-semibold text-emeraldBrand hover:underline">
                Forgot Password?
              </Link>
            </div>
            <Input id="password" type="password" {...register('password')} placeholder="••••••••" />
            {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <Button type="submit" size="lg" className="w-full">
            <LogIn className="h-4 w-4" />
            <span>Sign In</span>
          </Button>
        </form>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-borderGray w-full" />
          <span className="bg-white px-3 text-xs font-medium text-charcoal/50">or</span>
        </div>

        <Button type="button" variant="secondary" onClick={handleDemo} className="w-full">
          <Sparkles className="h-4 w-4 text-tangerine" />
          <span>1-Click Demo Customer Login</span>
        </Button>

        <p className="text-center text-sm text-charcoal/70">
          New to Luxe & Loom?{' '}
          <Link to="/register" className="font-bold text-emeraldBrand hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}
