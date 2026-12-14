import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../types/ecommerce';
import { ProductCard } from './ProductCard';

interface ProductCarouselSectionProps {
  id?: string;
  title: string;
  products: Product[];
  columns: 4 | 5 | 6;
  background?: 'white' | 'gray';
  totalDots?: number;
  initialDot?: number;
  onAddToCart: (product: Product) => void;
  onOrderNow: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductCarouselSection({
  id,
  title,
  products,
  columns,
  background = 'white',
  totalDots = 2,
  initialDot = 0,
  onAddToCart,
  onOrderNow,
  onSelectProduct,
}: ProductCarouselSectionProps) {
  const [page, setPage] = useState(initialDot);

  const gridColsClass =
    columns === 4
      ? 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'
      : columns === 5
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4'
      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3';

  // Rotate products cleanly when paging so carousel arrows & dots work naturally
  const visibleProducts = (() => {
    if (products.length <= columns) return products;
    const offset = (page * 1) % products.length;
    const rotated = [...products.slice(offset), ...products.slice(0, offset)];
    return rotated.slice(0, columns);
  })();

  const handlePrev = () => {
    setPage((prev) => (prev - 1 + totalDots) % totalDots);
  };

  const handleNext = () => {
    setPage((prev) => (prev + 1) % totalDots);
  };

  return (
    <section
      id={id}
      className={`w-full py-10 sm:py-12 ${
        background === 'gray' ? 'bg-[#F4F4F4]' : 'bg-white'
      }`}
    >
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
        {/* Centered Heading + Right Carousel Arrows matching screenshot */}
        <div className="relative flex items-center justify-center mb-6 sm:mb-7">
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight text-center">
            {title}
          </h2>
          <div className="absolute right-0 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={`Previous ${title}`}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Next ${title}`}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Product Grid */}
        <div className={`grid ${gridColsClass}`}>
          {visibleProducts.map((product) => (
            <ProductCard
              key={`${id || title}-${product.id}`}
              product={product}
              compact={columns === 6}
              onAddToCart={onAddToCart}
              onOrderNow={onOrderNow}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>

        {/* Pagination Dots matching screenshot */}
        <div className="flex items-center justify-center gap-1.5 mt-6">
          {Array.from({ length: totalDots }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPage(idx)}
              aria-label={`${title} page ${idx + 1}`}
              className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                idx === page ? 'bg-neutral-900' : 'bg-neutral-300 hover:bg-neutral-500'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
