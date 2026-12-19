import * as React from 'react';
import { cn } from '@/utils/cn';

const Textarea = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        'flex min-h-[100px] w-full rounded-xl border border-borderGray bg-white px-3.5 py-2.5 text-sm text-charcoal shadow-sm transition-colors placeholder:text-charcoal/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emeraldBrand focus-visible:border-emeraldBrand disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';

export { Textarea };
