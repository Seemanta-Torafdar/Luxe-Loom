import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export function StatCard({ title, value, subtitle, icon: Icon, trend, tone = 'emerald', className }) {
  const toneStyles = {
    emerald: 'bg-emeraldBrand-50 text-emeraldBrand',
    tangerine: 'bg-tangerine-50 text-tangerine-600',
    forest: 'bg-forest/10 text-forest',
    ivory: 'bg-ivory text-forest',
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={cn(
        'rounded-2xl border border-borderGray bg-white p-5 shadow-card transition-shadow hover:shadow-soft',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/55">{title}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-forest tabular-nums">{value}</p>
          {(subtitle || trend) && (
            <div className="mt-2 flex items-center gap-2 text-xs">
              {trend && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                  {trend}
                </span>
              )}
              {subtitle && <span className="text-charcoal/60">{subtitle}</span>}
            </div>
          )}
        </div>
        {Icon && (
          <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', toneStyles[tone])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
