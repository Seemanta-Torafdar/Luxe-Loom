import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { cn } from '@/utils/cn';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'All Products' },
  { to: '/categories', label: 'Categories' },
  { to: '/request-product', label: 'Request a Product', highlight: true },
  { to: '/track', label: 'Track Shipment' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export function Navigation({ className }) {
  const { pathname } = useLocation();

  return (
    <nav aria-label="Primary Navigation" className={cn('hidden lg:flex items-center gap-1', className)}>
      {NAV_LINKS.map((item) => {
        const isActive = item.end
          ? pathname === item.to
          : pathname === item.to || pathname.startsWith(`${item.to}/`);

        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={cn(
              'relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap',
              isActive
                ? 'text-emeraldBrand'
                : item.highlight
                ? 'text-tangerine-600 hover:bg-tangerine-50'
                : 'text-charcoal/80 hover:bg-softGray/80 hover:text-forest'
            )}
          >
            {isActive && (
              <motion.span
                layoutId="desktop-nav-active"
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-emeraldBrand/10 border border-emeraldBrand/15 -z-0"
              />
            )}
            {item.highlight && <Sparkles className="relative z-10 h-3.5 w-3.5 text-tangerine" />}
            <span className="relative z-10">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
