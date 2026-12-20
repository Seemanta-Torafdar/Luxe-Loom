import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronRight,
  ClipboardCheck,
  MapPin,
  PackageCheck,
  Plane,
  Sparkles,
  Truck,
} from 'lucide-react';
import { SHIPMENT_STAGES } from '@/constants/trackingSteps';
import { RevealSection, StaggerGrid, StaggerItem } from '@/components/common/MotionPrimitives';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

const MACRO_STEPS = [
  {
    step: '01',
    title: 'Browse or Paste Any URL',
    desc: 'Shop our curated store or submit any Taobao, 1688, Tmall, or JD link.',
    icon: Sparkles,
  },
  {
    step: '02',
    title: 'Guangzhou Procurement & QC',
    desc: 'Our China team purchases, verifies color/size accuracy, and repacks safely.',
    icon: ClipboardCheck,
  },
  {
    step: '03',
    title: 'Air/Sea Freight & Customs',
    desc: 'Consolidated express air or sea shipping with full Bangladesh customs handling.',
    icon: Plane,
  },
  {
    step: '04',
    title: 'Doorstep Delivery in BD',
    desc: 'Track all 10 milestones live until our courier delivers to your door.',
    icon: Truck,
  },
];

/**
 * Combines the 4-step import workflow with an interactive 10-stage digital tracking explorer.
 */
export function LogisticsCorridorSection() {
  const [activeStage, setActiveStage] = useState(4);
  const current = SHIPMENT_STAGES.find((s) => s.step === activeStage) || SHIPMENT_STAGES[3];
  const progressPct = Math.round(((activeStage - 1) / (SHIPMENT_STAGES.length - 1)) * 100);

  return (
    <section className="bg-ivory border-y border-borderGray py-14 sm:py-20">
      <div className="container space-y-10">
        <RevealSection className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Seamless Logistics Corridor
          </span>
          <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-forest">
            How Luxe & Loom Works
          </h2>
          <p className="mt-2 text-sm sm:text-base text-charcoal/70">
            From verified Chinese factories straight to your Bangladesh address with full 10-stage
            milestone visibility.
          </p>
        </RevealSection>

        <StaggerGrid stagger={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {MACRO_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.step}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className="h-full rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card hover:shadow-soft hover:border-emeraldBrand/35 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emeraldBrand/10 text-emeraldBrand">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-sm font-bold text-tangerine">{item.step}</span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-forest">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-charcoal/70 leading-relaxed">{item.desc}</p>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* Interactive 10-Stage Digital Corridor Telemetry Explorer */}
        <RevealSection>
          <div className="rounded-3xl border border-borderGray bg-white p-5 sm:p-8 shadow-soft space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emeraldBrand">
                  <PackageCheck className="h-4 w-4 text-tangerine" />
                  <span>Interactive 10-Stage Shipment Preview</span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-charcoal/65">
                  Tap any checkpoint below to inspect how your parcel moves from China to Bangladesh.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStage((prev) => (prev >= 10 ? 1 : prev + 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emeraldBrand/25 bg-emeraldBrand/10 px-3.5 py-2 text-xs font-bold text-emeraldBrand hover:bg-emeraldBrand hover:text-white transition-colors"
                >
                  <span>Next Stage ({activeStage}/10)</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <Button asChild size="sm" variant="outline">
                  <Link to="/track">
                    <span>Open Live Tracker</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Progress Track + 10 Interactive Pills */}
            <div className="space-y-3">
              <div className="h-2 w-full overflow-hidden rounded-full bg-softGray">
                <motion.div
                  animate={{ width: `${Math.max(8, progressPct)}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                  className="h-full rounded-full bg-gradient-to-r from-emeraldBrand via-emeraldBrand-400 to-tangerine"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
                {SHIPMENT_STAGES.map((stage) => {
                  const isCurrent = stage.step === activeStage;
                  const isPast = stage.step < activeStage;
                  return (
                    <button
                      key={stage.step}
                      type="button"
                      onClick={() => setActiveStage(stage.step)}
                      className={cn(
                        'relative rounded-xl border px-2.5 py-2 text-left transition-all',
                        isCurrent
                          ? 'border-emeraldBrand bg-forest text-white shadow-sm'
                          : isPast
                          ? 'border-emeraldBrand/30 bg-emeraldBrand-50/70 text-forest hover:border-emeraldBrand'
                          : 'border-borderGray bg-softGray/55 text-charcoal/70 hover:bg-ivory'
                      )}
                    >
                      <span
                        className={cn(
                          'block font-mono text-[10px] font-bold',
                          isCurrent ? 'text-tangerine' : isPast ? 'text-emeraldBrand' : 'text-charcoal/45'
                        )}
                      >
                        {String(stage.step).padStart(2, '0')}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] font-bold leading-tight">
                        {stage.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Checkpoint Detail Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={current.step}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-emeraldBrand/15 bg-ivory/65 p-4 sm:p-5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-emeraldBrand px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                      Stage {current.step} of 10
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-tangerine-700">
                      <MapPin className="h-3.5 w-3.5" />
                      {current.location}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-forest">{current.status}</h3>
                  <p className="text-xs sm:text-sm text-charcoal/75">{current.description}</p>
                </div>

                <Link
                  to="/track"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emeraldBrand hover:text-tangerine transition-colors shrink-0"
                >
                  <span>Simulate Sample Tracking ID</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
