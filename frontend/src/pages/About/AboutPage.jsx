import { Link } from 'react-router-dom';
import { Globe2, ShieldCheck, Plane, Users } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Button } from '@/components/ui/button';

export function AboutPage() {
  return (
    <div className="container py-6 sm:py-10 space-y-12">
      <Breadcrumb items={[{ label: 'About Us' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Our Cross-Border Craft
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-forest leading-tight">
            Bridging China&apos;s Finest Makers & Bangladesh&apos;s Homes
          </h1>
          <p className="text-base text-charcoal/75 leading-relaxed">
            Founded with dual hubs in Banani, Dhaka and Yuexiu, Guangzhou, Luxe & Loom makes
            international shopping effortless, transparent, and trustworthy. We eliminate language
            barriers, forex headaches, and surprise customs duties.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <Link to="/products">Explore Catalog</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/request-product">Custom Import Desk</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6 overflow-hidden rounded-3xl border border-borderGray shadow-elevated">
          <img
            src="/images/logistics-banner.jpg"
            alt="Luxe & Loom Guangzhou Export Studio"
            className="w-full h-72 sm:h-96 object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            icon: Globe2,
            title: 'Dual Sourcing Hubs',
            desc: `Operations across ${BRAND.guangzhouAddress} and ${BRAND.dhakaAddress}.`,
          },
          {
            icon: ShieldCheck,
            title: 'Upfront BDT Pricing',
            desc: 'Live daily CNY-to-BDT conversion with clear cargo and service breakdowns.',
          },
          {
            icon: Plane,
            title: '10-Stage Visibility',
            desc: 'Every parcel is scanned from Chinese supplier pickup to Dhaka doorstep rider.',
          },
          {
            icon: Users,
            title: '18,000+ Parcels Delivered',
            desc: 'Trusted by boutique buyers, families, and professionals across 64 districts.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-2xl border border-borderGray bg-ivory/70 p-6 space-y-2">
              <Icon className="h-6 w-6 text-emeraldBrand" />
              <h3 className="text-base font-bold text-forest">{card.title}</h3>
              <p className="text-sm text-charcoal/70">{card.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
