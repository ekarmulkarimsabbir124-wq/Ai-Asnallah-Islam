import { useState, useEffect } from 'react';
import { X, Plus, Minus, ShieldCheck, Truck } from 'lucide-react';
import { Product } from '../types/ecommerce';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variantLabel?: string, unitPrice?: number, qty?: number) => void;
  onOrderNow: (product: Product, variantLabel?: string, unitPrice?: number, qty?: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onOrderNow,
}: ProductDetailModalProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;

  const activeVariant = product.variants?.[selectedVariantIdx];
  const currentPrice = activeVariant ? activeVariant.price : product.price;
  const oldPrice = activeVariant?.oldPrice ?? product.oldPrice;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-3xl bg-white rounded-sm shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 z-20 p-2 bg-white/90 hover:bg-neutral-100 rounded-full text-neutral-700 cursor-pointer shadow-xs"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Product Image */}
          <div className="relative bg-neutral-100 aspect-square">
            <img
              src={product.image}
              alt={product.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${product.imageCropClass || ''}`}
            />
            <div className="absolute top-3 left-3 flex flex-col gap-1">
              {product.discountPercent && (
                <span className="bg-[#E5A91A] text-white text-xs font-bold px-2 py-0.5">
                  -{product.discountPercent}%
                </span>
              )}
              {product.isSoldOut && (
                <span className="bg-white text-black text-[10px] font-extrabold px-2 py-0.5 uppercase">
                  SOLD OUT
                </span>
              )}
              {product.isHot && (
                <span className="bg-[#D92027] text-white text-[10px] font-extrabold px-2 py-0.5 uppercase">
                  HOT
                </span>
              )}
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="p-6 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bengali text-neutral-500 mb-1.5">
                {product.category} · {product.origin}
              </div>
              <h2 className="text-lg sm:text-xl font-bold font-bengali text-neutral-900 leading-snug">
                {product.title}
              </h2>

              <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
                <span className="text-2xl font-extrabold text-[#D49610]">
                  {currentPrice.toLocaleString('en-US')}৳
                </span>
                {oldPrice && (
                  <span className="text-sm text-neutral-400 line-through">
                    {oldPrice.toLocaleString('en-US')}৳
                  </span>
                )}
              </div>

              <p className="mt-4 text-xs sm:text-sm font-bengali text-neutral-600 leading-relaxed">
                {product.description}
              </p>

              {/* Variant Selector */}
              {product.variants && product.variants.length > 0 && (
                <div className="mt-5">
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-2">
                    ধরন নির্বাচন করুন:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant, idx) => (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={`px-3 py-1.5 text-xs font-bengali rounded-sm border transition-colors cursor-pointer ${
                          selectedVariantIdx === idx
                            ? 'bg-[#0A0A0A] text-[#E5A91A] border-[#0A0A0A] font-semibold'
                            : 'bg-white text-neutral-700 border-neutral-300 hover:border-[#E5A91A]'
                        }`}
                      >
                        {variant.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Stepper */}
              <div className="mt-5 flex items-center gap-4">
                <span className="text-xs font-bengali font-bold text-neutral-800">পরিমাণ:</span>
                <div className="inline-flex items-center border border-neutral-300">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2 hover:bg-neutral-100 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-sm font-bold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="p-2 hover:bg-neutral-100 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, activeVariant?.label, currentPrice, quantity);
                    onClose();
                  }}
                  className="py-2.5 px-4 bg-[#E5A91A] hover:bg-[#cf9612] text-neutral-950 font-bengali font-bold text-xs sm:text-sm rounded-[2px] cursor-pointer transition-colors"
                >
                  কার্টে যোগ করুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOrderNow(product, activeVariant?.label, currentPrice, quantity);
                    onClose();
                  }}
                  className="py-2.5 px-4 bg-[#0A0A0A] hover:bg-neutral-800 text-white font-bengali font-bold text-xs sm:text-sm rounded-[2px] cursor-pointer transition-colors"
                >
                  অর্ডার করুন
                </button>
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] font-bengali text-neutral-500">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  ১০০% খাঁটি পণ্যের নিশ্চয়তা
                </span>
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#D49610]" />
                  সারা দেশে হোম ডেলিভারি
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
