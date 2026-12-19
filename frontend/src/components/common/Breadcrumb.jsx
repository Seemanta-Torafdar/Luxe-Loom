import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/utils/cn';

export function Breadcrumb({ items = [], className }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex items-center gap-1.5 text-xs sm:text-sm text-charcoal/60 overflow-x-auto no-scrollbar py-1', className)}
    >
      <Link
        to="/"
        className="inline-flex items-center gap-1 hover:text-emeraldBrand transition-colors shrink-0"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Home</span>
      </Link>
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-1.5 shrink-0">
          <ChevronRight className="h-3.5 w-3.5 text-charcoal/35" />
          {item.to ? (
            <Link to={item.to} className="hover:text-emeraldBrand transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-forest truncate max-w-[200px] sm:max-w-xs">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
