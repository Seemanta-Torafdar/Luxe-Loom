import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const forgotSchema = z.object({
  email: z.string().email('Enter a valid account email'),
});

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [sentTo, setSentTo] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotSchema) });

  const onSubmit = (data) => {
    setSentTo(data.email);
    showToast({
      title: 'Reset Instructions Sent',
      description: `Check ${data.email} for your password recovery link.`,
      type: 'success',
    });
  };

  return (
    <div className="container py-12 sm:py-16 flex justify-center">
      <div className="w-full max-w-md rounded-3xl border border-borderGray bg-white p-6 sm:p-8 shadow-elevated space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-tangerine-50 text-tangerine">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-forest">Forgot Password</h1>
          <p className="text-sm text-charcoal/65">
            Enter the email tied to your Luxe & Loom profile to receive a recovery link.
          </p>
        </div>

        {sentTo ? (
          <div className="rounded-2xl border border-emeraldBrand/25 bg-emeraldBrand-50/50 p-5 text-center space-y-3">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emeraldBrand" />
            <p className="text-sm font-semibold text-forest">
              Recovery link dispatched to <span className="underline">{sentTo}</span>
            </p>
            <Button asChild className="w-full">
              <Link to="/login">Return to Sign In</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Account Email</Label>
              <Input id="email" type="email" {...register('email')} placeholder="you@example.com" />
              {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
            </div>
            <Button type="submit" size="lg" className="w-full">
              Send Recovery Link
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-charcoal/70">
          Remembered your password?{' '}
          <Link to="/login" className="font-bold text-emeraldBrand hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
