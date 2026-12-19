import { Breadcrumb } from '@/components/common/Breadcrumb';

export function PrivacyPolicyPage() {
  return (
    <div className="container py-6 sm:py-10 max-w-4xl space-y-6">
      <Breadcrumb items={[{ label: 'Privacy Policy' }]} />
      <div className="rounded-3xl border border-borderGray bg-white p-6 sm:p-10 shadow-card space-y-6">
        <div className="border-b border-borderGray pb-4">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest">Privacy Policy</h1>
          <p className="text-xs text-charcoal/55 mt-1">Last updated: December 19, 2026</p>
        </div>

        <div className="space-y-4 text-sm sm:text-base text-charcoal/80 leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="text-lg font-bold text-forest">1. Information We Collect</h2>
            <p>
              When you browse Luxe & Loom or place a China-to-Bangladesh import order, we collect
              your name, phone number, email address, and Bangladesh shipping address solely to
              fulfill sourcing, customs documentation, and courier delivery.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="text-lg font-bold text-forest">2. Local Session Storage</h2>
            <p>
              Your shopping cart, wishlist, saved addresses, and demo preferences are persisted in
              your browser&apos;s local storage so your selections stay intact across visits.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="text-lg font-bold text-forest">3. Payment Security</h2>
            <p>
              Mobile wallet transactions (bKash, Nagad, Rocket) and card gateways operate over
              encrypted channels. Luxe & Loom never stores raw card credentials or wallet PINs.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="text-lg font-bold text-forest">4. Contact Privacy Desk</h2>
            <p>
              To request deletion or export of your account data, reach out to{' '}
              <strong>concierge@luxeandloom.bd</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
