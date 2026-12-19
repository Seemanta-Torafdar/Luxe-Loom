import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emeraldBrand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: 'bg-emeraldBrand text-white hover:bg-forest shadow-sm',
        tangerine: 'bg-tangerine text-white hover:bg-tangerine-600 shadow-sm',
        forest: 'bg-forest text-white hover:bg-emeraldBrand-800 shadow-sm',
        outline:
          'border border-borderGray bg-white text-charcoal hover:border-emeraldBrand hover:text-emeraldBrand hover:bg-emeraldBrand-50/40',
        secondary: 'bg-ivory text-forest hover:bg-emeraldBrand-50 border border-borderGray/70',
        ghost: 'text-charcoal hover:bg-softGray hover:text-emeraldBrand',
        destructive: 'bg-red-600 text-white hover:bg-red-700 shadow-sm',
        link: 'text-emeraldBrand underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        default: 'h-11 px-5 py-2.5',
        sm: 'h-9 rounded-lg px-3.5 text-xs',
        lg: 'h-12 rounded-xl px-7 text-base',
        icon: 'h-10 w-10 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  );
});
Button.displayName = 'Button';

export { Button, buttonVariants };
