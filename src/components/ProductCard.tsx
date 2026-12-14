import { useState } from 'react';
import { Product } from '../types/ecommerce';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
  onAddToCart: (product: Product) => void;
  onOrderNow: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductCard({
  product,
  compact = false,
  onAddToCart,
  onOrderNow,
  onSelectProduct,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);

  const formatTaka = (amount: number) => `${amount.toLocaleString('en-US')}৳`;

  return (
    <article className="bg-white border border-neutral-200/90 p-2.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        {/* Product Image Frame */}
        <div
          onClick={() => onSelectProduct(product)}
          className="relative aspect-square w-full overflow-hidden bg-neutral-100 cursor-pointer group"
        >
          {!imgError ? (
            <img
              src={product.image}
              alt={product.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                product.imageCropClass || ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-amber-100 p-4 text-center">
              <span className="font-brand text-xs font-bold text-amber-900">Al-Asnallah</span>
              <span className="text-xs font-bengali text-amber-800 mt-1 line-clamp-2">
                {product.title}
              </span>
            </div>
          )}

          {/* Top-Left Discount / Sold Out / HOT Stack matching screenshot */}
          <div className="absolute top-1.5 left-1.5 flex flex-col items-start gap-1 z-10 pointer-events-none">
            {product.discountPercent && (
              <span className="bg-[#E5A91A] text-white text-[10px] font-bold px-1.5 py-0.5 leading-none tabular-nums shadow-xs">
                -{product.discountPercent}%
              </span>
            )}
            {product.isSoldOut && (
              <span className="bg-white text-neutral-900 text-[9px] font-extrabold px-1.5 py-0.5 leading-none uppercase tracking-tight shadow-xs">
                SOLD OUT
              </span>
            )}
            {product.isHot && (
              <span className="bg-[#D92027] text-white text-[9px] font-extrabold px-1.5 py-0.5 leading-none uppercase tracking-wide shadow-xs">
                HOT
              </span>
            )}
          </div>

          {/* Authentic In-Image Label Overlays matching screenshot */}
          {product.overlayStyle === 'ajwa' && (
            <div className="absolute inset-x-3 bottom-2 bg-neutral-950/90 border border-amber-400/50 text-white text-center py-1 px-2 shadow-sm pointer-events-none">
              <span className="font-bengali font-bold text-sm sm:text-base tracking-wide">
                আজওয়া
              </span>
            </div>
          )}

          {product.overlayStyle === 'kalmi' && (
            <div className="absolute inset-x-3 bottom-2 bg-white/95 border border-neutral-800 text-neutral-950 text-center py-0.5 px-1.5 shadow-sm pointer-events-none">
              <span className="font-bengali font-bold text-xs sm:text-sm leading-tight block">
                কালমি/সাফাঊই
              </span>
            </div>
          )}

          {product.overlayStyle === 'gur' && (
            <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/75 via-black/45 to-transparent pt-2 pb-5 px-2 pl-12 text-right pointer-events-none">
              <p className="font-bengali font-bold text-[11px] sm:text-xs text-[#FFD24C] leading-tight drop-shadow">
                সব ধরনের গুড় নিন
                <span className="block text-white">সেরা প্রাইসে..!</span>
              </p>
            </div>
          )}

          {(product.overlayStyle === 'mango-10' || product.overlayStyle === 'mango-20') && (
            <div
              className={`absolute bottom-2 left-2 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex flex-col items-center justify-center text-center p-1 shadow-md border-2 border-white/80 pointer-events-none ${
                product.overlayStyle === 'mango-10' ? 'bg-emerald-700/95' : 'bg-orange-600/95'
              }`}
            >
              <span className="text-[7px] font-bengali text-amber-200 leading-none">
                নওগাঁর
              </span>
              <span className="text-[9px] font-bengali font-bold text-white leading-tight mt-0.5">
                আম্রপালি
              </span>
              <span className="text-[11px] font-bengali font-extrabold text-amber-300 leading-none mt-0.5">
                {product.overlayStyle === 'mango-10' ? '১০' : '২০'}
              </span>
            </div>
          )}

          {(product.overlayStyle === 'lychee-200' || product.overlayStyle === 'lychee-400') && (
            <div className="absolute bottom-2 right-2 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#F7CA18]/95 border-2 border-white flex flex-col items-center justify-center text-center p-1 shadow-md pointer-events-none">
              <span className="text-[8px] font-bengali font-bold text-red-700 leading-none">
                বোম্বাই লিচু
              </span>
              <span className="text-xs sm:text-sm font-bengali font-extrabold text-neutral-950 leading-none mt-0.5">
                {product.overlayStyle === 'lychee-200' ? '২০০' : '৪০০'}
              </span>
              <span className="text-[7px] font-bengali font-semibold text-neutral-800 leading-none">
                পিস
              </span>
            </div>
          )}

          {/* Product card overlays complete */}
        </div>

        {/* Title */}
        <h3
          onClick={() => onSelectProduct(product)}
          className={`text-center font-bengali font-medium text-neutral-800 leading-snug mt-2.5 line-clamp-2 cursor-pointer hover:text-[#b88209] transition-colors ${
            compact ? 'text-[11.5px] min-h-[2.2rem]' : 'text-[12.5px] sm:text-[13px] min-h-[2.4rem]'
          }`}
          title={product.title}
        >
          {product.title}
        </h3>

        {/* Pricing */}
        <div className="text-center mt-1 mb-2.5 tabular-nums flex items-center justify-center gap-1.5 flex-wrap">
          {product.maxPrice ? (
            <span className="text-[#D49610] font-bold text-xs sm:text-[13px]">
              {formatTaka(product.price)} – {formatTaka(product.maxPrice)}
            </span>
          ) : (
            <>
              {product.oldPrice && (
                <span className="text-neutral-400 line-through text-[11px]">
                  {formatTaka(product.oldPrice)}
                </span>
              )}
              <span className="text-[#D49610] font-bold text-xs sm:text-[13px]">
                {formatTaka(product.price)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Stacked Action Buttons matching screenshot */}
      <div className="flex flex-col gap-1.5 mt-auto">
        <button
          type="button"
          onClick={() => onAddToCart(product)}
          className={`w-full py-2 px-2 rounded-[2px] font-bengali font-bold text-[11.5px] sm:text-xs transition-colors cursor-pointer whitespace-nowrap ${
            product.isSoldOut
              ? 'bg-[#E5A91A]/85 hover:bg-[#E5A91A] text-neutral-950'
              : 'bg-[#E5A91A] hover:bg-[#cf9612] text-neutral-950'
          }`}
        >
          কার্টে যোগ করুন
        </button>
        <button
          type="button"
          onClick={() => onOrderNow(product)}
          className="w-full py-2 px-2 rounded-[2px] bg-[#0A0A0A] hover:bg-neutral-800 text-white font-bengali font-bold text-[11.5px] sm:text-xs transition-colors cursor-pointer whitespace-nowrap"
        >
          অর্ডার করুন
        </button>
      </div>
    </article>
  );
}
