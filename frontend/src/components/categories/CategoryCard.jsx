import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Briefcase,
  Coffee,
  Headphones,
  Lamp,
  Shirt,
  ShoppingBag,
  Sparkles,
  Tag,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

const CATEGORY_THEMES = {
  'silk-and-apparel': {
    icon: Shirt,
    cardBg: 'bg-gradient-to-br from-emerald-50/90 via-white to-emerald-50/40',
    border: 'border-emerald-200/80 hover:border-emerald-500',
    iconBox: 'bg-gradient-to-br from-[#0F5C45] to-emerald-500 text-white shadow-sm shadow-emerald-600/25',
    badge: 'bg-emerald-100/80 text-emerald-800',
    bar: 'from-[#0F5C45] to-emerald-400',
    hub: 'Hangzhou',
  },
  'smart-electronics': {
    icon: Headphones,
    cardBg: 'bg-gradient-to-br from-sky-50/90 via-white to-cyan-50/40',
    border: 'border-sky-200/80 hover:border-sky-500',
    iconBox: 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm shadow-blue-600/25',
    badge: 'bg-sky-100/80 text-sky-800',
    bar: 'from-blue-600 to-cyan-400',
    hub: 'Shenzhen',
  },
  'handbags-and-leather': {
    icon: ShoppingBag,
    cardBg: 'bg-gradient-to-br from-orange-50/90 via-white to-amber-50/40',
    border: 'border-orange-200/80 hover:border-[#F28C28]',
    iconBox: 'bg-gradient-to-br from-[#F28C28] to-amber-500 text-white shadow-sm shadow-orange-500/25',
    badge: 'bg-orange-100/80 text-orange-800',
    bar: 'from-[#F28C28] to-amber-400',
    hub: 'Guangzhou',
  },
  'home-and-ceramics': {
    icon: Lamp,
    cardBg: 'bg-gradient-to-br from-teal-50/90 via-white to-emerald-50/40',
    border: 'border-teal-200/80 hover:border-teal-500',
    iconBox: 'bg-gradient-to-br from-teal-600 to-emerald-400 text-white shadow-sm shadow-teal-600/25',
    badge: 'bg-teal-100/80 text-teal-800',
    bar: 'from-teal-600 to-emerald-400',
    hub: 'Jingdezhen',
  },
  'kitchen-and-living': {
    icon: Coffee,
    cardBg: 'bg-gradient-to-br from-amber-50/90 via-white to-yellow-50/40',
    border: 'border-amber-200/80 hover:border-amber-500',
    iconBox: 'bg-gradient-to-br from-amber-600 to-yellow-500 text-white shadow-sm shadow-amber-600/25',
    badge: 'bg-amber-100/80 text-amber-800',
    bar: 'from-amber-600 to-yellow-400',
    hub: 'Ningbo',
  },
  'beauty-and-devices': {
    icon: Sparkles,
    cardBg: 'bg-gradient-to-br from-rose-50/90 via-white to-pink-50/40',
    border: 'border-rose-200/80 hover:border-rose-500',
    iconBox: 'bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-sm shadow-rose-500/25',
    badge: 'bg-rose-100/80 text-rose-800',
    bar: 'from-rose-500 to-pink-400',
    hub: 'Shanghai',
  },
  'travel-and-luggage': {
    icon: Briefcase,
    cardBg: 'bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/40',
    border: 'border-indigo-200/80 hover:border-indigo-500',
    iconBox: 'bg-gradient-to-br from-indigo-600 to-violet-500 text-white shadow-sm shadow-indigo-600/25',
    badge: 'bg-indigo-100/80 text-indigo-800',
    bar: 'from-indigo-600 to-violet-400',
    hub: 'Yiwu',
  },
};

const FALLBACK_THEMES = Object.values(CATEGORY_THEMES);

export function CategoryCard({ category, productCount, index = 0 }) {
  const theme =
    CATEGORY_THEMES[category.slug] ||
    FALLBACK_THEMES[index % FALLBACK_THEMES.length];
  const Icon = theme.icon || Tag;
  const countLabel =
    typeof productCount === 'number'
      ? `${productCount} ${productCount === 1 ? 'Item' : 'Items'}`
      : `${category.subcategories?.length || 3} Lines`;

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.015 }}
      whileTap={{ scale: 0.975 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
    >
      <Link
        to={`/categories/${category.slug}`}
        className={cn(
          'group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3 shadow-card hover:shadow-soft transition-all duration-300',
          theme.cardBg,
          theme.border
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <span
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3',
              theme.iconBox
            )}
          >
            <Icon className="h-4 w-4" />
          </span>

          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums',
              theme.badge
            )}
          >
            {countLabel}
          </span>
        </div>

        <div className="mt-2.5 flex items-end justify-between gap-1.5">
          <div className="min-w-0">
            <h3 className="truncate text-xs sm:text-[13px] font-extrabold text-forest leading-tight">
              {category.name}
            </h3>
            <p className="truncate text-[10px] font-medium text-charcoal/55 mt-0.5">
              {theme.hub} Hub
            </p>
          </div>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-charcoal/40 group-hover:text-forest group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </div>

        {/* Bottom Accent Reveal Line */}
        <span
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r opacity-40 group-hover:opacity-100 transition-opacity',
            theme.bar
          )}
        />
      </Link>
    </motion.div>
  );
}
