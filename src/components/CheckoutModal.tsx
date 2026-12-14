import { useState, FormEvent } from 'react';
import { X, CheckCircle2, PhoneCall } from 'lucide-react';
import { CartItem, OrderRecord } from '../types/ecommerce';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  helplinePhone: string;
  onClose: () => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

export function CheckoutModal({
  isOpen,
  items,
  helplinePhone,
  onClose,
  onPlaceOrder,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<'inside_dhaka' | 'outside_dhaka'>('inside_dhaka');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash'>('cod');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryCharge = deliveryZone === 'inside_dhaka' ? 60 : 120;
  const total = subtotal + deliveryCharge;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg('অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা দিন।');
      return;
    }
    setErrorMsg('');

    const orderId = `AR-${Math.floor(1100 + Math.random() * 8800)}`;
    const newOrder: OrderRecord = {
      id: orderId,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      deliveryZone,
      deliveryCharge,
      paymentMethod,
      items: items.map((i) => ({
        title: i.product.title,
        variantLabel: i.variantLabel,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      subtotal,
      total,
      status: 'Confirmed',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onPlaceOrder(newOrder);
    setConfirmedOrder(newOrder);
  };

  const handleCloseReset = () => {
    setConfirmedOrder(null);
    setCustomerName('');
    setPhone('');
    setAddress('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
        onClick={handleCloseReset}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl bg-white rounded-sm shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="bg-[#0A0A0A] text-white px-6 py-4 flex items-center justify-between">
          <h2 className="font-bengali font-bold text-base sm:text-lg">
            {confirmedOrder ? 'অর্ডার কনফার্মেশন' : 'ক্যাশ অন ডেলিভারি — অর্ডার ফর্ম'}
          </h2>
          <button
            type="button"
            onClick={handleCloseReset}
            aria-label="Close Checkout"
            className="p-1 text-neutral-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 sm:p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-bengali font-bold text-xl text-neutral-900">
              আপনার অর্ডারটি সফলভাবে গৃহীত হয়েছে!
            </h3>
            <p className="font-bengali text-sm text-neutral-600">
              অর্ডার আইডি:{' '}
              <span className="font-sans font-bold text-neutral-950 bg-amber-100 px-2 py-0.5">
                {confirmedOrder.id}
              </span>
            </p>
            <div className="bg-neutral-50 border border-neutral-200 p-4 text-left text-xs sm:text-sm font-bengali space-y-1.5">
              <p>
                <strong>নাম:</strong> {confirmedOrder.customerName}
              </p>
              <p>
                <strong>মোবাইল:</strong> <span className="tabular-nums">{confirmedOrder.phone}</span>
              </p>
              <p>
                <strong>ঠিকানা:</strong> {confirmedOrder.address}
              </p>
              <p>
                <strong>সর্বমোট বিল:</strong>{' '}
                <span className="font-bold text-[#D49610] tabular-nums">
                  {confirmedOrder.total.toLocaleString('en-US')}৳
                </span>{' '}
                ({confirmedOrder.paymentMethod === 'cod' ? 'ক্যাশ অন ডেলিভারি' : 'bKash পেমেন্ট'})
              </p>
            </div>
            <p className="text-xs font-bengali text-neutral-500 flex items-center justify-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-[#D92027]" />
              <span>যেকোনো প্রয়োজনে কল করুন: {helplinePhone}</span>
            </p>
            <button
              type="button"
              onClick={handleCloseReset}
              className="px-6 py-2.5 bg-[#0A0A0A] text-white font-bengali font-bold text-sm rounded-[2px] cursor-pointer"
            >
              শপিং চালিয়ে যান
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bengali">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                  আপনার নাম *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="সম্পূর্ণ নাম লিখুন"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm font-bengali focus:outline-none focus:border-[#E5A91A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                  মোবাইল নম্বর *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm font-sans tabular-nums focus:outline-none focus:border-[#E5A91A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                সম্পূর্ণ ডেলিভারি ঠিকানা *
              </label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="বাড়ি নং, রোড নং, এলাকা ও জেলা লিখুন"
                className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm font-bengali focus:outline-none focus:border-[#E5A91A]"
              />
            </div>

            {/* Delivery Zone */}
            <div>
              <label className="block text-xs font-bengali font-bold text-neutral-800 mb-2">
                ডেলিভারি এলাকা নির্বাচন করুন:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeliveryZone('inside_dhaka')}
                  className={`p-3 text-left border rounded-sm text-xs font-bengali transition-colors cursor-pointer ${
                    deliveryZone === 'inside_dhaka'
                      ? 'border-[#E5A91A] bg-amber-50 font-semibold'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  ঢাকার ভিতরে (ডেলিভারি চার্জ ৬০৳)
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryZone('outside_dhaka')}
                  className={`p-3 text-left border rounded-sm text-xs font-bengali transition-colors cursor-pointer ${
                    deliveryZone === 'outside_dhaka'
                      ? 'border-[#E5A91A] bg-amber-50 font-semibold'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  ঢাকার বাইরে সারা দেশ (ডেলিভারি চার্জ ১২০৳)
                </button>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-bengali font-bold text-neutral-800 mb-2">
                পেমেন্ট মাধ্যম:
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-2.5 border rounded-sm text-xs font-bengali cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#E5A91A] font-bold'
                      : 'border-neutral-300 text-neutral-700'
                  }`}
                >
                  ক্যাশ অন ডেলিভারি
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bkash')}
                  className={`p-2.5 border rounded-sm text-xs font-bengali cursor-pointer ${
                    paymentMethod === 'bkash'
                      ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#E5A91A] font-bold'
                      : 'border-neutral-300 text-neutral-700'
                  }`}
                >
                  bKash / Nagad (হেল্পলাইন: {helplinePhone})
                </button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-neutral-50 border border-neutral-200 p-4 space-y-2">
              <h3 className="text-xs font-bengali font-bold text-neutral-800 pb-1.5 border-b border-neutral-200">
                অর্ডার সামারি
              </h3>
              {items.map((item) => (
                <div
                  key={item.cartKey}
                  className="flex items-center justify-between text-xs font-bengali text-neutral-700"
                >
                  <span className="truncate pr-3">
                    {item.product.title} × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums shrink-0">
                    {(item.unitPrice * item.quantity).toLocaleString('en-US')}৳
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-neutral-200 flex justify-between text-xs font-bengali text-neutral-600">
                <span>ডেলিভারি চার্জ:</span>
                <span className="tabular-nums">{deliveryCharge}৳</span>
              </div>
              <div className="flex justify-between text-sm font-bengali font-bold text-neutral-950">
                <span>সর্বমোট পরিশোধযোগ্য:</span>
                <span className="text-[#D49610] tabular-nums">
                  {total.toLocaleString('en-US')}৳
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#E5A91A] hover:bg-[#cf9612] text-neutral-950 font-bengali font-bold text-sm rounded-[2px] transition-colors cursor-pointer"
            >
              অর্ডার কনফার্ম করুন ({total.toLocaleString('en-US')}৳)
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
