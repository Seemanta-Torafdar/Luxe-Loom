import { Breadcrumb } from '@/components/common/Breadcrumb';

export function TermsPage() {
  return (
    <div className="container py-6 sm:py-10 max-w-4xl space-y-6">
      <Breadcrumb items={[{ label: 'Terms & Conditions' }]} />
      <div className="rounded-3xl border border-borderGray bg-white p-6 sm:p-10 shadow-card space-y-6">
        <div className="border-b border-borderGray pb-4">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest">
            Terms & Conditions
          </h1>
          <p className="text-xs text-charcoal/55 mt-1">Effective: December 19, 2026</p>
        </div>

        <div className="space-y-4 text-sm sm:text-base text-charcoal/80 leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="text-lg font-bold text-forest">1. Cross-Border Sourcing & Pricing</h2>
            <p>
              All prices displayed in Bangladeshi Taka (৳) reflect the supplier CNY rate multiplied
              by Luxe & Loom&apos;s published daily exchange rate, plus stated international cargo
              and QC service charges.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="text-lg font-bold text-forest">2. Delivery Windows</h2>
            <p>
              Air Express orders typically arrive within 7–10 business days, Standard Air Cargo
              within 10–14 days, and Sea Freight within 25–35 days. Weather or customs inspections
              may occasionally adjust schedules, which are reflected in our 10-stage tracker.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="text-lg font-bold text-forest">3. Inspection & Damage Protection</h2>
            <p>
              Items failing Guangzhou warehouse quality inspection are replaced before export
              dispatch. Claims for transit damage inside Bangladesh must be submitted within 48 hours
              of doorstep delivery with unboxing photos.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="text-lg font-bold text-forest">4. Restricted Goods</h2>
            <p>
              Custom Product Requests must comply with Bangladesh Customs import regulations.
              Restricted or hazardous items will be declined during sourcing review.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
