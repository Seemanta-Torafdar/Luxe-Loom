import { Check, Clock, MapPin, PackageCheck, Plane, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { SHIPMENT_STAGES } from '@/constants/trackingSteps';
import { cn } from '@/utils/cn';

export function OrderTimeline({ currentStage = 1, timelineOverrides = {} }) {
  return (
    <div className="space-y-0">
      {SHIPMENT_STAGES.map((stage, index) => {
        const isCompleted = stage.step < currentStage;
        const isCurrent = stage.step === currentStage;
        const isUpcoming = stage.step > currentStage;
        const isLast = index === SHIPMENT_STAGES.length - 1;
        const timestamp = timelineOverrides[stage.step];

        const Icon =
          stage.step === 10
            ? PackageCheck
            : stage.step === 7
            ? ShieldCheck
            : stage.step === 5 || stage.step === 6
            ? Plane
            : isCompleted
            ? Check
            : Clock;

        return (
          <motion.div
            key={stage.step}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: index * 0.035, duration: 0.35 }}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            {!isLast && (
              <div
                className={cn(
                  'absolute left-[17px] top-9 bottom-0 w-0.5 transition-colors duration-500',
                  isCompleted ? 'bg-emeraldBrand' : 'bg-borderGray'
                )}
              />
            )}

            <div className="relative z-10 shrink-0">
              {isCurrent && (
                <motion.span
                  animate={{ scale: [1, 1.45, 1], opacity: [0.55, 0, 0.55] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full bg-tangerine"
                />
              )}
              <div
                className={cn(
                  'relative flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all',
                  isCompleted && 'border-emeraldBrand bg-emeraldBrand text-white',
                  isCurrent &&
                    'border-tangerine bg-tangerine text-white ring-4 ring-tangerine/20 shadow-sm',
                  isUpcoming && 'border-borderGray bg-white text-charcoal/35'
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div
              className={cn(
                'flex-1 rounded-xl border p-3.5 transition-all',
                isCurrent
                  ? 'border-tangerine/40 bg-tangerine-50/50 shadow-sm'
                  : isCompleted
                  ? 'border-emeraldBrand/20 bg-emeraldBrand-50/30'
                  : 'border-borderGray/70 bg-softGray/40 opacity-70'
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold text-charcoal/50">
                    {String(stage.step).padStart(2, '0')}/10
                  </span>
                  <h4
                    className={cn(
                      'text-sm font-bold',
                      isCurrent ? 'text-tangerine-700' : isCompleted ? 'text-forest' : 'text-charcoal/70'
                    )}
                  >
                    {stage.title}
                  </h4>
                  {isCurrent && (
                    <span className="rounded-full bg-tangerine px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      Active Stage
                    </span>
                  )}
                </div>
                {timestamp && (
                  <span className="text-xs font-mono text-charcoal/55">{timestamp}</span>
                )}
              </div>

              <p className="mt-1 text-xs sm:text-sm text-charcoal/75 leading-relaxed">
                {stage.description}
              </p>

              <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-charcoal/55">
                <MapPin className="h-3 w-3 text-emeraldBrand" />
                <span>{stage.location}</span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
