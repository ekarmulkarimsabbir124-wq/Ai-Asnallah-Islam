import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { CartItem } from '../types/ecommerce';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#0A0A0A] text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E5A91A]" />
            <h2 className="font-bengali font-bold text-base">আপনার শপিং ব্যাগ</h2>
            <span className="text-xs text-[#E5A91A] tabular-nums font-semibold">
              ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Cart"
            className="p-1.5 text-neutral-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mb-3">
                <ShoppingBag className="w-6 h-6 text-[#E5A91A]" />
              </div>
              <p className="font-bengali font-semibold text-neutral-800">আপনার কার্টটি খালি</p>
              <p className="font-bengali text-xs text-neutral-500 mt-1">
                পছন্দের প্রিমিয়াম পণ্য যোগ করে অর্ডার সম্পন্ন করুন।
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartKey}
                className="flex gap-3.5 pb-4 border-b border-neutral-200 last:border-b-0"
              >
                <img
                  src={item.product.image}
                  alt={item.product.title}
                  referrerPolicy="no-referrer"
                  className="w-18 h-18 object-cover bg-neutral-100 border border-neutral-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bengali font-semibold text-xs sm:text-sm text-neutral-900 line-clamp-2">
                    {item.product.title}
                  </h3>
                  {item.variantLabel && (
                    <p className="text-[11px] font-bengali text-neutral-500 mt-0.5">
                      ধরন: {item.variantLabel}
                    </p>
                  )}
                  <p className="text-xs font-bold text-[#D49610] tabular-nums mt-1">
                    {item.unitPrice.toLocaleString('en-US')}৳
                  </p>

                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center border border-neutral-300">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, -1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 hover:bg-neutral-100 text-neutral-700 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 hover:bg-neutral-100 text-neutral-700 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartKey)}
                      aria-label="Remove item"
                      className="p-1.5 text-neutral-400 hover:text-[#D92027] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Subtotal & Checkout */}
        {items.length > 0 && (
          <div className="border-t border-neutral-200 p-5 bg-neutral-50 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bengali text-neutral-600">মোট মূল্য (সাবটোটাল):</span>
              <span className="font-bold text-base text-neutral-950 tabular-nums">
                {subtotal.toLocaleString('en-US')}৳
              </span>
            </div>
            <p className="text-[11px] font-bengali text-neutral-500">
              ডেলিভারি চার্জ পরবর্তী ধাপে যুক্ত হবে (সারা দেশে ক্যাশ অন ডেলিভারি)।
            </p>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3 bg-[#E5A91A] hover:bg-[#cf9612] text-neutral-950 font-bengali font-bold text-sm rounded-[2px] transition-colors cursor-pointer"
            >
              অর্ডার সম্পন্ন করুন
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
