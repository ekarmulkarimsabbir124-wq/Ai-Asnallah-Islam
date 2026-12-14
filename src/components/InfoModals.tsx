import { useState, FormEvent } from 'react';
import {
  X,
  Search,
  PackageCheck,
  User,
  Phone,
  Mail,
  MapPin,
  LogOut,
  Shield,
} from 'lucide-react';
import {
  LocalUserAccount,
  OrderRecord,
  PolicyType,
  Product,
  SiteSettings,
} from '../types/ecommerce';

interface SearchModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchModal({
  isOpen,
  products,
  onClose,
  onSelectProduct,
}: SearchModalProps) {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const matches = products
    .filter((p) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.origin.toLowerCase().includes(q)
      );
    })
    .slice(0, 8);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div className="fixed inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-xl bg-white rounded-sm shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-neutral-200">
          <Search className="w-5 h-5 text-neutral-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="মধু, খেজুর, গুড়, আম বা লিচু খুঁজুন..."
            className="flex-1 text-sm font-bengali focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Search"
            className="p-1 text-neutral-500 hover:text-black cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="divide-y divide-neutral-100 max-h-80 overflow-y-auto">
          {matches.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => {
                onSelectProduct(product);
                onClose();
              }}
              className="w-full flex items-center gap-3 p-3 hover:bg-amber-50/70 text-left transition-colors cursor-pointer"
            >
              <img
                src={product.image}
                alt={product.title}
                referrerPolicy="no-referrer"
                className="w-12 h-12 object-cover bg-neutral-100 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bengali font-semibold text-neutral-900 truncate">
                  {product.title}
                </p>
                <p className="text-xs font-bold text-[#D49610] tabular-nums mt-0.5">
                  {product.price.toLocaleString('en-US')}৳
                </p>
              </div>
            </button>
          ))}
          {matches.length === 0 && (
            <p className="p-6 text-center text-xs font-bengali text-neutral-500">
              কোনো পণ্য পাওয়া যায়নি।
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

interface TrackOrderModalProps {
  isOpen: boolean;
  orders: OrderRecord[];
  helplinePhone: string;
  onClose: () => void;
}

export function TrackOrderModal({
  isOpen,
  orders,
  helplinePhone,
  onClose,
}: TrackOrderModalProps) {
  const [searchTerm, setSearchTerm] = useState('AR-1024');
  const [result, setResult] = useState<OrderRecord | null | 'not_found'>(orders[0] ?? null);

  if (!isOpen) return null;

  const handleTrack = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = searchTerm.trim().toLowerCase();
    const found = orders.find(
      (o) =>
        o.id.toLowerCase() === cleaned ||
        o.phone.replace(/-/g, '') === cleaned.replace(/-/g, '')
    );
    setResult(found ?? 'not_found');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg bg-white rounded-sm shadow-2xl overflow-hidden">
        <div className="bg-[#0A0A0A] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-[#E5A91A]" />
            <h2 className="font-bengali font-bold text-base">অর্ডার ট্র্যাক করুন</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Track Order"
            className="text-neutral-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <form onSubmit={handleTrack} className="flex gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="অর্ডার আইডি (যেমন: AR-1024) বা মোবাইল নম্বর"
              className="flex-1 px-3 py-2 border border-neutral-300 rounded-sm text-xs sm:text-sm font-bengali focus:outline-none focus:border-[#E5A91A]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#E5A91A] hover:bg-[#cf9612] text-black font-bengali font-bold text-xs sm:text-sm rounded-sm cursor-pointer whitespace-nowrap"
            >
              ট্র্যাক করুন
            </button>
          </form>

          {result === 'not_found' ? (
            <div className="p-4 bg-red-50 border border-red-200 text-xs font-bengali text-red-700">
              দুঃখিত! এই অর্ডার আইডি বা নম্বরে কোনো তথ্য পাওয়া যায়নি। সাহায্যের জন্য কল করুন:{' '}
              {helplinePhone}
            </div>
          ) : result ? (
            <div className="border border-neutral-200 bg-neutral-50 p-4 space-y-2.5 text-xs font-bengali">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
                <span className="font-sans font-bold text-sm text-neutral-900">{result.id}</span>
                <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-sans font-semibold rounded-sm">
                  {result.status}
                </span>
              </div>
              <p>
                <strong>ক্রেতা:</strong> {result.customerName} ({result.phone})
              </p>
              <p>
                <strong>ঠিকানা:</strong> {result.address}
              </p>
              <div className="pt-1 space-y-1">
                {result.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-neutral-600">
                    <span>
                      {item.title} × {item.quantity}
                    </span>
                    <span className="tabular-nums font-semibold">
                      {(item.unitPrice * item.quantity).toLocaleString('en-US')}৳
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-neutral-200 flex justify-between font-bold text-neutral-900">
                <span>মোট বিল:</span>
                <span className="text-[#D49610] tabular-nums">
                  {result.total.toLocaleString('en-US')}৳
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface AccountModalProps {
  isOpen: boolean;
  currentUser: LocalUserAccount | null;
  orders: OrderRecord[];
  onClose: () => void;
  onLogout: () => void;
  onOpenAdminPanel: () => void;
}

export function AccountModal({
  isOpen,
  currentUser,
  orders,
  onClose,
  onLogout,
  onOpenAdminPanel,
}: AccountModalProps) {
  if (!isOpen || !currentUser) return null;

  const userOrders =
    currentUser.role === 'admin'
      ? orders
      : orders.filter(
          (o) => o.userId === currentUser.uid || o.phone === currentUser.phone
        );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg bg-white rounded-sm shadow-2xl overflow-hidden max-h-[85vh] overflow-y-auto">
        <div className="bg-[#0A0A0A] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#E5A91A]" />
            <h2 className="font-sans font-bold text-base">My Account</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Account"
            className="text-neutral-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-bold text-sm text-neutral-900 truncate">
                {currentUser.displayName}
              </p>
              <p className="text-xs text-neutral-500 truncate">{currentUser.email}</p>
              <p className="text-[11px] font-semibold text-[#B88209] mt-0.5 uppercase">
                {currentUser.role === 'admin' ? 'Administrator' : 'Customer Account'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {currentUser.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdminPanel();
                  }}
                  className="px-3 py-1.5 bg-[#E5A91A] text-black font-bengali font-bold text-xs rounded-sm inline-flex items-center gap-1 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>অ্যাডমিন প্যানেল</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="px-3 py-1.5 border border-neutral-300 hover:bg-neutral-100 text-neutral-700 font-bengali font-semibold text-xs rounded-sm inline-flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>লগআউট</span>
              </button>
            </div>
          </div>

          <h3 className="font-bengali font-bold text-sm text-neutral-800">
            অর্ডার হিস্ট্রি ({userOrders.length})
          </h3>

          {userOrders.length === 0 ? (
            <p className="text-xs font-bengali text-neutral-500 py-4 text-center border border-dashed border-neutral-200">
              আপনার এখনো কোনো অর্ডার নেই।
            </p>
          ) : (
            <div className="space-y-3">
              {userOrders.map((order) => (
                <div key={order.id} className="border border-neutral-200 p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-neutral-900">{order.id}</span>
                    <span className="text-emerald-700 font-semibold">{order.status}</span>
                  </div>
                  <p className="font-bengali text-neutral-600">
                    {order.customerName} · {order.address}
                  </p>
                  <div className="flex justify-between pt-1 text-neutral-800 font-semibold tabular-nums">
                    <span>{order.createdAt}</span>
                    <span className="text-[#D49610]">{order.total.toLocaleString('en-US')}৳</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface PolicyModalProps {
  policy: PolicyType | null;
  siteSettings: SiteSettings;
  onClose: () => void;
}

export function PolicyModal({ policy, siteSettings, onClose }: PolicyModalProps) {
  if (!policy) return null;

  const contentMap: Record<PolicyType, { title: string; body: string }> = {
    about: {
      title: `আমাদের সম্পর্কে — ${siteSettings.brandName}`,
      body: siteSettings.aboutText,
    },
    contact: {
      title: 'যোগাযোগ করুন — Contact Us',
      body: 'যেকোনো অর্ডার, পণ্যের তথ্য বা সহায়তার জন্য সরাসরি আমাদের সাথে যোগাযোগ করুন। সকাল ৯টা থেকে রাত ১০টা পর্যন্ত আমাদের কাস্টমার কেয়ার টিম আপনার সেবায় নিয়োজিত।',
    },
    refund: {
      title: 'Refund & Return Policy',
      body: siteSettings.refundPolicyText,
    },
    privacy: {
      title: 'Privacy Policy',
      body: siteSettings.privacyPolicyText,
    },
    terms: {
      title: 'Terms & Conditions',
      body: siteSettings.termsText,
    },
  };

  const active = contentMap[policy];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg bg-white rounded-sm shadow-2xl overflow-hidden">
        <div className="bg-[#0A0A0A] text-white px-5 py-4 flex items-center justify-between">
          <h2 className="font-bengali font-bold text-base">{active.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Dialog"
            className="text-neutral-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-3 text-sm font-bengali text-neutral-700 leading-relaxed whitespace-pre-line">
          <p>{active.body}</p>

          {policy === 'contact' && (
            <div className="mt-4 pt-4 border-t border-neutral-200 space-y-2 text-xs sm:text-sm font-sans text-neutral-800">
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-[#D49610]" />
                <span>Helpline / WhatsApp: {siteSettings.helplinePhone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D49610]" />
                <span>{siteSettings.contactEmail}</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D49610]" />
                <span>{siteSettings.contactLocation}</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
