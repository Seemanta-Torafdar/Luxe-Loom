import { BRAND } from '@/constants/brand';
import { useStore } from '@/hooks';
import { DaylightRevealHero } from '@/components/ui/daylight-reveal-hero';

export function HeroBanner() {
  const { currency } = useStore();

  return (
    <section className="relative w-full border-b border-borderGray">
      <DaylightRevealHero
        headline={['Discover China.', 'Shop in', 'Bangladesh.']}
        badgeText={`Direct China Import · 1 CNY = ৳${currency.cnyToBdtRate}`}
        description={BRAND.heroDescription}
        highlights={[
          '7–10 Day Dhaka Air Express',
          'Guangzhou Hub QC Verified',
          'Transparent BDT Breakdown',
        ]}
        ctaLabel="Explore Products"
        ctaHref="/products"
        secondaryCtaLabel="Request a Product"
        secondaryCtaHref="/request-product"
      />
    </section>
  );
}
