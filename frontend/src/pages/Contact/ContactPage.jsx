import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MapPin, Phone, Send, Clock } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { useToast } from '@/hooks';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const contactSchema = z.object({
  name: z.string().min(2, 'Your name is required'),
  email: z.string().email('Enter a valid email address'),
  subject: z.string().min(3, 'Enter a subject'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export function ContactPage() {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(contactSchema) });

  const onSubmit = (data) => {
    showToast({
      title: 'Message Received',
      description: `Thank you ${data.name}, our Dhaka concierge will reply within 2 hours.`,
      type: 'success',
    });
    reset();
  };

  return (
    <div className="container py-6 sm:py-10 space-y-8">
      <Breadcrumb items={[{ label: 'Contact Us' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Dhaka & Guangzhou Support
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest">Contact Us</h1>
          <p className="text-sm sm:text-base text-charcoal/70">
            Have questions about bulk 1688 sourcing, customs rules, or an active shipment? Reach
            our cross-border specialists directly.
          </p>

          <div className="space-y-4 rounded-2xl border border-borderGray bg-ivory/75 p-5 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-emeraldBrand shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-forest">Dhaka Showroom & Hub</p>
                <p className="text-charcoal/70">{BRAND.dhakaAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-tangerine shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-forest">Guangzhou Sourcing Office</p>
                <p className="text-charcoal/70">{BRAND.guangzhouAddress}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-emeraldBrand shrink-0" />
              <span className="font-semibold text-charcoal">{BRAND.phone}</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-emeraldBrand shrink-0" />
              <span className="font-semibold text-charcoal">{BRAND.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-emeraldBrand shrink-0" />
              <span className="text-charcoal/75">{BRAND.hours}</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-7 rounded-3xl border border-borderGray bg-white p-6 sm:p-8 shadow-card space-y-4"
        >
          <h2 className="text-xl font-bold text-forest">Send a Direct Inquiry</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Your Name</Label>
              <Input id="name" {...register('name')} placeholder="Amina Rahman" />
              {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" {...register('email')} placeholder="you@example.com" />
              {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="subject">Subject</Label>
            <Input id="subject" {...register('subject')} placeholder="Order inquiry, wholesale request..." />
            {errors.subject && <p className="text-xs text-red-600">{errors.subject.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="message">Message</Label>
            <Textarea id="message" rows={5} {...register('message')} placeholder="How can we assist you?" />
            {errors.message && <p className="text-xs text-red-600">{errors.message.message}</p>}
          </div>
          <Button type="submit" size="lg" className="w-full sm:w-auto">
            <Send className="h-4 w-4" />
            <span>Send Message</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
