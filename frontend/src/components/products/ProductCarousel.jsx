import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCard } from '@/components/products/ProductCard';

export function ProductCarousel({ products = [] }) {
  const scrollRef = useRef(null);

  const scrollByAmount = (direction) => {
    if (!scrollRef.current) return;
    const width = scrollRef.current.clientWidth * 0.75;
    scrollRef.current.scrollBy({ left: direction * width, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div className="hidden md:flex items-center gap-2 absolute -top-14 right-0">
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          aria-label="Scroll products left"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-borderGray bg-white text-charcoal hover:border-emeraldBrand hover:text-emeraldBrand transition-colors shadow-sm"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          aria-label="Scroll products right"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-borderGray bg-white text-charcoal hover:border-emeraldBrand hover:text-emeraldBrand transition-colors shadow-sm"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 sm:gap-5 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[47%] sm:w-[31%] lg:w-[23.5%] shrink-0 snap-start"
          >
            <ProductCard product={product} className="h-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
