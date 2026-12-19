import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Box,
  CheckCircle2,
  ClipboardCheck,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { useStore } from '@/hooks';
import { HeroBanner } from '@/components/layout/HeroBanner';
import { LiquidShowreel } from '@/components/liquid/LiquidShowreel';
import { LiquidShowcaseGrid } from '@/components/liquid/LiquidShowcaseGrid';
import { CategoryCard } from '@/components/categories/CategoryCard';
import { ProductCarousel } from '@/components/products/ProductCarousel';
import { ProductGrid } from '@/components/products/ProductGrid';
import { RevealSection, StaggerGrid, StaggerItem } from '@/components/common/MotionPrimitives';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export function HomePage() {
  const { products, categories, reviews } = useStore();
  const [quickUrl, setQuickUrl] = useState('');
  const navigate = useNavigate();

  const published = products.filter((p) => p.isPublished);
  const trending = published.filter((p) => p.isTrending);
  const newArrivals = published.filter((p) => p.isNewArrival);
  const bestSellers = published.filter((p) => p.isBestSeller);
  const specialOffers = published.filter((p) => p.isSpecialOffer);

  const handleQuickRequest = (e) => {
    e.preventDefault();
    navigate(
      quickUrl.trim()
        ? `/request-product?url=${encodeURIComponent(quickUrl.trim())}`
        : '/request-product'
    );
  };

  return (
    <div className="space-y-14 sm:space-y-20 pb-14">
      {/* 1. Hero Banner (Molten Ink Interactive Wordmark & Liquid Trail) */}
      <HeroBanner />

      {/* 2. Featured Categories (Smart Colorful Icon Tiles) */}
      <RevealSection className="container">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-4 sm:mb-5">
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
                Curated China Hubs
              </span>
              <span className="rounded-full bg-tangerine/15 px-2 py-0.5 text-[10px] font-bold text-tangerine-700">
                {categories.length} Departments
              </span>
            </div>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-forest">
              Featured Categories
            </h2>
          </div>
          <Link
            to="/categories"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-emeraldBrand hover:text-tangerine transition-colors shrink-0"
          >
            <span>All Categories</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3">
          {categories.slice(0, 7).map((cat, idx) => (
            <StaggerItem key={cat.id}>
              <CategoryCard
                category={cat}
                index={idx}
                productCount={published.filter((p) => p.categoryId === cat.id).length}
              />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </RevealSection>

      {/* Scroll-Expanding Showreel & Bulging Curved Manifesto */}
      <LiquidShowreel />

      {/* Interactive Liquid Blob Tile Reveal Grid */}
      <LiquidShowcaseGrid />

      {/* 3. Trending Products */}
      <RevealSection className="container">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-tangerine-600">
              Most Requested in Dhaka
            </span>
            <h2 className="mt-1 font-serif text-2xl sm:text-4xl font-bold text-forest">
              Trending Now
            </h2>
          </div>
          <Link
            to="/products"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-emeraldBrand hover:text-tangerine md:mr-24"
          >
            <span>View All</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <ProductCarousel products={trending.length ? trending : published.slice(0, 6)} />
      </RevealSection>

      {/* 4. Special Offers Showcase Banner + Grid */}
      <section className="bg-ivory/80 border-y border-borderGray py-12 sm:py-16">
        <div className="container space-y-10">
          <RevealSection>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center overflow-hidden rounded-3xl border border-borderGray bg-forest text-white shadow-elevated">
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-4">
                <Badge variant="tangerine" className="text-xs">
                  Limited Freight Privilege
                </Badge>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
                  Special Import Offers — Up to 20% Off China Factory Rates
                </h2>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                  Consolidated Guangzhou air cargo lets us pass direct wholesale savings to shoppers
                  across Dhaka, Chattogram, and Sylhet. Apply <strong className="text-tangerine">LUXE10</strong> at checkout.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button asChild variant="tangerine">
                    <Link to="/products">Shop Special Offers</Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-forest"
                  >
                    <Link to="/track">Track Active Parcel</Link>
                  </Button>
                </div>
              </div>
              <div className="lg:col-span-6 h-56 sm:h-72 lg:h-full overflow-hidden">
                <motion.img
                  whileHover={{ scale: 1.04 }}
                  transition={{ duration: 0.7 }}
                  src="/images/logistics-banner.jpg"
                  alt="Curated China to Bangladesh Export Packaging"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </RevealSection>

          <RevealSection>
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
                  Featured Special Offers
                </h3>
                <p className="text-sm text-charcoal/65 mt-1">
                  Transparent CNY to BDT pricing with seasonal supplier markdowns.
                </p>
              </div>
              <Link
                to="/products"
                className="text-sm font-semibold text-emeraldBrand hover:underline shrink-0"
              >
                Explore All →
              </Link>
            </div>
            <ProductGrid products={(specialOffers.length ? specialOffers : published).slice(0, 4)} />
          </RevealSection>
        </div>
      </section>

      {/* 5. New Arrivals */}
      <RevealSection className="container">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
              Fresh from Hangzhou & Shenzhen
            </span>
            <h2 className="mt-1 font-serif text-2xl sm:text-4xl font-bold text-forest">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/products"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-emeraldBrand hover:text-tangerine shrink-0"
          >
            <span>Browse All</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <ProductGrid products={(newArrivals.length ? newArrivals : published).slice(0, 4)} />
      </RevealSection>

      {/* 6. Best Sellers */}
      <RevealSection className="container">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-tangerine-600">
              Top Rated by Bangladesh Buyers
            </span>
            <h2 className="mt-1 font-serif text-2xl sm:text-4xl font-bold text-forest">
              Best Sellers
            </h2>
          </div>
          <Link
            to="/products"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-emeraldBrand hover:text-tangerine md:mr-24"
          >
            <span>Shop Best Sellers</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <ProductCarousel products={bestSellers.length ? bestSellers : published.slice(0, 6)} />
      </RevealSection>

      {/* 7. How It Works */}
      <section className="bg-ivory border-y border-borderGray py-14 sm:py-20">
        <div className="container">
          <RevealSection className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
              Seamless Logistics Corridor
            </span>
            <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-forest">
              How Luxe & Loom Works
            </h2>
            <p className="mt-2 text-sm sm:text-base text-charcoal/70">
              From verified Chinese factories straight to your Bangladesh address in 4 clear steps.
            </p>
          </RevealSection>

          <StaggerGrid stagger={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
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
            ].map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.step}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                    className="h-full rounded-2xl border border-borderGray bg-white p-6 shadow-card hover:shadow-soft hover:border-emeraldBrand/35 transition-all"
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
        </div>
      </section>

      {/* 8. Why Choose Us */}
      <RevealSection className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-tangerine-600">
              The Luxe & Loom Standard
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest">
              Why Bangladesh Shoppers Trust Us
            </h2>
            <p className="text-sm sm:text-base text-charcoal/70 leading-relaxed">
              No foreign currency cards required, no confusing Chinese agent chats, and zero surprise
              airport surcharges.
            </p>
            <Button asChild variant="outline">
              <Link to="/about">Read Our Story</Link>
            </Button>
          </div>

          <StaggerGrid className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: '100% Transparent Landed BDT',
                desc: 'See exact CNY cost, daily exchange rate, shipping, and service charge before checkout.',
                icon: ShieldCheck,
              },
              {
                title: 'Verified Supplier Sourcing',
                desc: 'Direct procurement from Hangzhou silk mills, Shenzhen audio labs, and Tmall flagships.',
                icon: BadgeCheck,
              },
              {
                title: 'Protective Export Repacking',
                desc: 'Fragile ceramics and electronics receive double-foam armor at our Guangzhou hub.',
                icon: Box,
              },
              {
                title: 'Local BD Payment Flexibility',
                desc: 'Checkout seamlessly via bKash, Nagad, Rocket, SSLCommerz cards, or Dhaka COD.',
                icon: CheckCircle2,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <StaggerItem key={card.title}>
                  <motion.div
                    whileHover={{ y: -3 }}
                    className="h-full rounded-2xl border border-borderGray bg-white p-5 shadow-card hover:shadow-soft transition-all"
                  >
                    <Icon className="h-6 w-6 text-emeraldBrand" />
                    <h3 className="mt-3 text-base font-bold text-forest">{card.title}</h3>
                    <p className="mt-1 text-sm text-charcoal/65 leading-relaxed">{card.desc}</p>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </RevealSection>

      {/* 9. Request a Product Section */}
      <RevealSection className="container">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emeraldBrand to-forest p-6 sm:p-10 lg:p-12 text-white shadow-elevated">
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.28, 0.15] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -right-12 -bottom-12 h-64 w-64 rounded-full bg-tangerine blur-3xl"
          />
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-tangerine">
                <Sparkles className="h-3.5 w-3.5" />
                Custom Sourcing Desk
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold">
                Found Something on Taobao, 1688, or Tmall?
              </h2>
              <p className="text-sm sm:text-base text-white/80 max-w-xl">
                Paste any Chinese marketplace link below and our Guangzhou sourcing specialists will
                verify the seller and quote an all-inclusive Taka price within hours.
              </p>
            </div>

            <form onSubmit={handleQuickRequest} className="lg:col-span-5 space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Input
                  value={quickUrl}
                  onChange={(e) => setQuickUrl(e.target.value)}
                  placeholder="https://item.taobao.com/item.htm?id=..."
                  className="h-12 border-white/20 bg-white text-charcoal placeholder:text-charcoal/45"
                />
                <Button type="submit" variant="tangerine" size="lg" className="h-12 shrink-0">
                  Request Quote
                </Button>
              </div>
              <p className="text-xs text-white/70">
                Supports 1688 · Taobao · Tmall · Alibaba · JD.com · Pinduoduo
              </p>
            </form>
          </div>
        </div>
      </RevealSection>

      {/* 10. Customer Reviews */}
      <RevealSection className="container">
        <div className="text-center max-w-xl mx-auto mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Verified Deliveries
          </span>
          <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-forest">
            Loved Across Bangladesh
          </h2>
        </div>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {reviews
            .filter((r) => r.status === 'Published')
            .slice(0, 4)
            .map((rev) => (
              <StaggerItem key={rev.id}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className="h-full flex flex-col justify-between rounded-2xl border border-borderGray bg-ivory/55 p-5 shadow-card hover:shadow-soft transition-all"
                >
                  <div>
                    <div className="flex items-center gap-1 text-tangerine mb-3">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-tangerine" />
                      ))}
                    </div>
                    <p className="text-sm text-charcoal/80 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                  </div>
                  <div className="mt-4 border-t border-borderGray/70 pt-3">
                    <p className="text-sm font-bold text-forest">{rev.customerName}</p>
                    <p className="text-xs text-charcoal/55">
                      {rev.city} · {rev.productName}
                    </p>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
        </StaggerGrid>
      </RevealSection>
    </div>
  );
}
