import { cn } from '@/utils/cn';

export function Skeleton({ className, ...props }) {
  return <div className={cn('animate-pulse rounded-xl bg-softGray', className)} {...props} />;
}
