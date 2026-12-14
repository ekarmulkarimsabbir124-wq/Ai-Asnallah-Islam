import { useMemo, useState } from 'react';
import { ArrowLeft, Search, SlidersHorizontal } from 'lucide-react';
import { Product, ProductCategory } from '../types/ecommerce';
import { ProductCard } from './ProductCard';

interface ShopViewProps {
  products: Product[];
  categories: string[];
  selectedCategory: ProductCategory;
  onChangeCategory: (cat: ProductCategory) => void;
  onBackHome: () => void;
  onAddToCart: (product: Product) => void;
  onOrderNow: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export function ShopView({
  products,
  categories,
  selectedCategory,
  onChangeCategory,
  onBackHome,
  onAddToCart,
  onOrderNow,
  onSelectProduct,
}: ShopViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');

  const allCategories = useMemo(
    () => ['সব পণ্য', ...Array.from(new Set(categories))],
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch = selectedCategory === 'সব পণ্য' || p.category === selectedCategory;
      const textMatch =
        !query ||
        p.title.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.origin.toLowerCase().includes(query);
      return catMatch && textMatch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <section className="w-full bg-[#F4F4F4] min-h-[70vh] py-8 sm:py-10">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-neutral-200">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-bengali font-medium text-neutral-600 hover:text-black mb-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>হোমপেজে ফিরে যান</span>
            </button>
            <h1 className="text-2xl font-bold text-neutral-900 font-bengali">
              শপ কালেকশন — {selectedCategory}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="পণ্য খুঁজুন..."
                className="pl-9 pr-3 py-2 bg-white border border-neutral-300 rounded-sm text-xs sm:text-sm font-bengali focus:outline-none focus:border-[#E5A91A] w-48 sm:w-56"
              />
            </div>

            <div className="inline-flex items-center gap-2 bg-white border border-neutral-300 rounded-sm px-3 py-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-500" />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'default' | 'price-asc' | 'price-desc')
                }
                aria-label="Sort products"
                className="text-xs sm:text-sm font-bengali bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="default">জনপ্রিয়তা অনুযায়ী</option>
                <option value="price-asc">কম দাম থেকে বেশি</option>
                <option value="price-desc">বেশি দাম থেকে কম</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
          {allCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeCategory(cat)}
                className={`px-3.5 py-1.5 rounded-sm text-xs sm:text-sm font-bengali font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0A0A0A] text-[#E5A91A]'
                    : 'bg-white text-neutral-700 border border-neutral-200 hover:border-[#E5A91A]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onOrderNow={onOrderNow}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-neutral-200 p-10 text-center">
            <p className="font-bengali text-neutral-600 text-sm">
              এই ক্যাটাগরি বা অনুসন্ধানে কোনো পণ্য পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => {
                onChangeCategory('সব পণ্য');
                setSearchQuery('');
              }}
              className="mt-4 px-5 py-2 bg-[#E5A91A] text-black font-bengali font-bold text-xs rounded-sm cursor-pointer"
            >
              সব পণ্য দেখুন
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
