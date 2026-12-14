import { useState, ChangeEvent } from 'react';
import {
  LayoutDashboard,
  Palette,
  Image as ImageIcon,
  Package,
  ShoppingCart,
  FileText,
  KeyRound,
  Save,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  LogOut,
  Upload,
  CheckCircle2,
  Cloud,
  X,
} from 'lucide-react';
import {
  AdminCredentials,
  HeroSlide,
  OrderRecord,
  Product,
  SiteSettings,
} from '../types/ecommerce';

interface AdminPanelProps {
  siteSettings: SiteSettings;
  products: Product[];
  orders: OrderRecord[];
  adminCredentials: AdminCredentials;
  isCloudAdmin: boolean;
  onConnectCloudAdmin: () => Promise<void>;
  onSaveSettings: (next: SiteSettings) => Promise<void>;
  onSaveProduct: (product: Product) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderRecord['status']) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  onUpdateAdminCredentials: (creds: AdminCredentials) => void;
  onExitToStore: () => void;
  onLogout: () => void;
}

type AdminTab =
  | 'overview'
  | 'branding'
  | 'hero'
  | 'products'
  | 'orders'
  | 'footer'
  | 'security';

function compressImageFile(file: File, maxDim: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === 'image/png';
        resolve(canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function AdminPanel({
  siteSettings,
  products,
  orders,
  adminCredentials,
  isCloudAdmin,
  onConnectCloudAdmin,
  onSaveSettings,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateAdminCredentials,
  onExitToStore,
  onLogout,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(siteSettings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');

  // Admin credentials state
  const [newUsername, setNewUsername] = useState(adminCredentials.username);
  const [newPassword, setNewPassword] = useState(adminCredentials.password);

  const notifySaved = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(''), 3000);
  };

  const handleSaveAllSettings = async (override?: SiteSettings) => {
    setSaving(true);
    try {
      const target = override ?? draftSettings;
      await onSaveSettings(target);
      notifySaved('সব পরিবর্তন সফলভাবে সেভ করা হয়েছে!');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    maxDim: number,
    onResult: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file, maxDim);
    onResult(compressed);
  };

  const createEmptyProduct = (): Product => ({
    id: `prod-${Date.now()}`,
    title: '',
    category: draftSettings.categories[0] || 'মধু',
    image: '/src/assets/images/product_mushaffa_honey_mix_1797220977879.jpg',
    discountPercent: 0,
    isHot: false,
    isSoldOut: false,
    oldPrice: 0,
    price: 0,
    unit: '১ কেজি',
    origin: 'বাংলাদেশ',
    description: '',
    sections: ['featured'],
    overlayStyle: 'default',
  });

  const handleProductFormSave = async () => {
    if (!editingProduct || !editingProduct.title.trim() || editingProduct.price < 0) return;
    setSaving(true);
    try {
      const cleanId = editingProduct.id.replace(/[^a-zA-Z0-9_-]/g, '-');
      await onSaveProduct({ ...editingProduct, id: cleanId });
      setEditingProduct(null);
      notifySaved('প্রোডাক্ট সফলভাবে সেভ করা হয়েছে!');
    } finally {
      setSaving(false);
    }
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'ওভারভিউ', icon: LayoutDashboard },
    { id: 'branding', label: 'লোগো, ফেভিকন ও থিম', icon: Palette },
    { id: 'hero', label: 'হিরো ব্যানার ও সেকশন', icon: ImageIcon },
    { id: 'products', label: 'প্রোডাক্টস ম্যানেজার', icon: Package },
    { id: 'orders', label: 'অর্ডার ম্যানেজার', icon: ShoppingCart },
    { id: 'footer', label: 'ফুটার, ক্যাটাগরি ও পলিসি', icon: FileText },
    { id: 'security', label: 'অ্যাডমিন পাসওয়ার্ড', icon: KeyRound },
  ];

  const filteredProducts = products.filter(
    (p) =>
      p.title.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex flex-col">
      {/* Top Workspace Header */}
      <header className="bg-[#0A0A0A] text-white border-b border-neutral-800 px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-brand font-bold text-sm sm:text-base tracking-wider text-[#E5A91A] whitespace-nowrap">
            {siteSettings.brandName} ADMIN
          </span>
          <span className="hidden sm:inline text-xs text-neutral-400 truncate">
            Full Storefront CMS & Control Panel
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {!isCloudAdmin && (
            <button
              type="button"
              onClick={onConnectCloudAdmin}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bengali font-semibold rounded-[2px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Sign in with your Google Admin account to sync changes to Firebase Firestore"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>ক্লাউড সিঙ্ক অন করুন</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExitToStore}
            className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bengali font-semibold rounded-[2px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#E5A91A]" />
            <span>লাইভ সাইট দেখুন</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="px-3 py-1.5 border border-neutral-700 hover:border-red-500 text-neutral-300 hover:text-red-400 text-xs font-bengali font-semibold rounded-[2px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>লগআউট</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto">
        {/* Sidebar Navigation */}
        <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-neutral-200 shrink-0">
          <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible p-2 lg:p-4 gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[3px] text-xs sm:text-[13px] font-bengali font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer text-left ${
                    active
                      ? 'bg-[#0A0A0A] text-[#E5A91A]'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Admin Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">
          {savedNotice && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bengali font-semibold flex items-center gap-2 rounded-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h1 className="text-xl font-bold font-bengali text-neutral-900">
                  ড্যাশবোর্ড ওভারভিউ
                </h1>
                <span className="text-xs font-bengali text-neutral-500">
                  সিঙ্ক মোড:{' '}
                  <strong className={isCloudAdmin ? 'text-emerald-700' : 'text-amber-700'}>
                    {isCloudAdmin ? 'Firebase Cloud Sync Active' : 'Local Preview Mode'}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 p-4 rounded-sm">
                  <p className="text-xs font-bengali text-neutral-500">মোট প্রোডাক্ট</p>
                  <p className="text-2xl font-bold text-neutral-900 mt-1 tabular-nums">
                    {products.length}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 p-4 rounded-sm">
                  <p className="text-xs font-bengali text-neutral-500">মোট অর্ডার</p>
                  <p className="text-2xl font-bold text-neutral-900 mt-1 tabular-nums">
                    {orders.length}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 p-4 rounded-sm">
                  <p className="text-xs font-bengali text-neutral-500">মোট বিক্রি (Revenue)</p>
                  <p className="text-2xl font-bold text-[#D49610] mt-1 tabular-nums">
                    {totalRevenue.toLocaleString('en-US')}৳
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 p-4 rounded-sm">
                  <p className="text-xs font-bengali text-neutral-500">অ্যাক্টিভ ক্যাটাগরি</p>
                  <p className="text-2xl font-bold text-neutral-900 mt-1 tabular-nums">
                    {siteSettings.categories.length}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 p-5 rounded-sm space-y-3">
                <h2 className="text-sm font-bold font-bengali text-neutral-900">
                  দ্রুত নিয়ন্ত্রণ গাইড
                </h2>
                <p className="text-xs sm:text-sm font-bengali text-neutral-600 leading-relaxed">
                  বাম পাশের মেনু থেকে আপনি ওয়েবসাইটের <strong>লোগো, ফেভিকন (Browser Tab Icon),
                  ব্র্যান্ডের নাম, রঙ, হিরো ব্যানার, প্রোডাক্ট যোগ/এডিট/ডিলিট, অর্ডার স্ট্যাটাস,
                  ফুটার টেক্সট, ক্যাটাগরি এবং পলিসি</strong>—সবকিছুই লাইভ পরিবর্তন করতে পারবেন।
                </p>
              </div>
            </div>
          )}

          {/* 2. BRANDING, LOGO, FAVICON & COLORS */}
          {activeTab === 'branding' && (
            <div className="bg-white border border-neutral-200 p-5 sm:p-6 rounded-sm space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <h2 className="text-lg font-bold font-bengali text-neutral-900">
                  লোগো, ফেভিকন (Favicon) ও থিম সেটিংস
                </h2>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveAllSettings()}
                  className="px-4 py-2 bg-[#E5A91A] hover:bg-[#cf9612] text-black font-bengali font-bold text-xs sm:text-sm rounded-[2px] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'সেভ হচ্ছে...' : 'পরিবর্তন সেভ করুন'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    ওয়েবসাইট টাইটেল (Browser Tab Title)
                  </label>
                  <input
                    type="text"
                    value={draftSettings.siteTitle}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, siteTitle: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    লোগোর ধরন (Logo Mode)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraftSettings({ ...draftSettings, logoType: 'text' })
                      }
                      className={`py-2 text-xs font-bengali font-bold border rounded-sm cursor-pointer ${
                        draftSettings.logoType === 'text'
                          ? 'bg-[#0A0A0A] text-[#E5A91A] border-[#0A0A0A]'
                          : 'bg-white text-neutral-700 border-neutral-300'
                      }`}
                    >
                      টেক্সট লোগো
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftSettings({ ...draftSettings, logoType: 'image' })
                      }
                      className={`py-2 text-xs font-bengali font-bold border rounded-sm cursor-pointer ${
                        draftSettings.logoType === 'image'
                          ? 'bg-[#0A0A0A] text-[#E5A91A] border-[#0A0A0A]'
                          : 'bg-white text-neutral-700 border-neutral-300'
                      }`}
                    >
                      ইমেজ লোগো
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    ব্র্যান্ডের নাম (Brand Name)
                  </label>
                  <input
                    type="text"
                    value={draftSettings.brandName}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, brandName: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    ব্র্যান্ড সাব-টাইটেল (Subtitle)
                  </label>
                  <input
                    type="text"
                    value={draftSettings.brandSub}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, brandSub: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>
              </div>

              {/* Logo Image Upload / URL */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                <label className="block text-xs font-bengali font-bold text-neutral-800">
                  কাস্টম লোগো ইমেজ (Logo URL অথবা কম্পিউটার থেকে আপলোড করুন)
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <input
                    type="text"
                    value={draftSettings.logoImageUrl}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, logoImageUrl: e.target.value })
                    }
                    placeholder="https://... অথবা নিচ থেকে ফাইল আপলোড করুন"
                    className="flex-1 w-full px-3 py-2 bg-white border border-neutral-300 rounded-sm text-xs"
                  />
                  <label className="px-3.5 py-2 bg-[#0A0A0A] text-white text-xs font-bengali font-semibold rounded-sm inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-[#E5A91A]" />
                    <span>লোগো আপলোড</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, 360, (url) =>
                          setDraftSettings({
                            ...draftSettings,
                            logoType: 'image',
                            logoImageUrl: url,
                          })
                        )
                      }
                    />
                  </label>
                </div>
                {draftSettings.logoImageUrl && (
                  <div className="flex items-center gap-3 pt-1">
                    <div className="bg-black p-2 rounded-sm inline-block">
                      <img
                        src={draftSettings.logoImageUrl}
                        alt="Logo Preview"
                        className="h-10 w-auto object-contain"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftSettings({
                          ...draftSettings,
                          logoType: 'text',
                          logoImageUrl: '',
                        })
                      }
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      ইমেজ লোগো সরান
                    </button>
                  </div>
                )}
              </div>

              {/* Favicon Upload / URL */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                <label className="block text-xs font-bengali font-bold text-neutral-800">
                  ফেভিকন আইকন (Favicon — ব্রাউজার ট্যাবের ছোট আইকন)
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <input
                    type="text"
                    value={draftSettings.faviconUrl}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, faviconUrl: e.target.value })
                    }
                    placeholder="Favicon URL অথবা PNG/ICO আপলোড করুন"
                    className="flex-1 w-full px-3 py-2 bg-white border border-neutral-300 rounded-sm text-xs"
                  />
                  <label className="px-3.5 py-2 bg-[#0A0A0A] text-white text-xs font-bengali font-semibold rounded-sm inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-[#E5A91A]" />
                    <span>ফেভিকন আপলোড</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/x-icon,image/svg+xml,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, 96, (url) =>
                          setDraftSettings({ ...draftSettings, faviconUrl: url })
                        )
                      }
                    />
                  </label>
                </div>
                {draftSettings.faviconUrl && (
                  <div className="flex items-center gap-3 pt-1">
                    <img
                      src={draftSettings.faviconUrl}
                      alt="Favicon Preview"
                      className="w-8 h-8 object-contain border border-neutral-300 bg-white p-0.5 rounded-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraftSettings({ ...draftSettings, faviconUrl: '' })
                      }
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      ফেভিকন রিসেট করুন
                    </button>
                  </div>
                )}
              </div>

              {/* Helpline & Colors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    টপ বার টেক্সট
                  </label>
                  <input
                    type="text"
                    value={draftSettings.helplineText}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, helplineText: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm font-bengali"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    হেল্পলাইন / ফোন নম্বর
                  </label>
                  <input
                    type="text"
                    value={draftSettings.helplinePhone}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, helplinePhone: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    টপ বার রঙ
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={draftSettings.topBarBg}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, topBarBg: e.target.value })
                      }
                      className="w-10 h-9 border border-neutral-300 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={draftSettings.topBarBg}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, topBarBg: e.target.value })
                      }
                      className="flex-1 px-2.5 py-2 border border-neutral-300 rounded-sm text-xs font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    হেডার ব্যাকগ্রাউন্ড রঙ
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={draftSettings.headerBg}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, headerBg: e.target.value })
                      }
                      className="w-10 h-9 border border-neutral-300 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={draftSettings.headerBg}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, headerBg: e.target.value })
                      }
                      className="flex-1 px-2.5 py-2 border border-neutral-300 rounded-sm text-xs font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    প্রাইমারি অ্যাক্সেন্ট রঙ
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={draftSettings.accentColor}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, accentColor: e.target.value })
                      }
                      className="w-10 h-9 border border-neutral-300 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={draftSettings.accentColor}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, accentColor: e.target.value })
                      }
                      className="flex-1 px-2.5 py-2 border border-neutral-300 rounded-sm text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. HERO SLIDES & SECTIONS */}
          {activeTab === 'hero' && (
            <div className="bg-white border border-neutral-200 p-5 sm:p-6 rounded-sm space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <h2 className="text-lg font-bold font-bengali text-neutral-900">
                  হিরো ব্যানার এবং হোমপেজ সেকশন
                </h2>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveAllSettings()}
                  className="px-4 py-2 bg-[#E5A91A] hover:bg-[#cf9612] text-black font-bengali font-bold text-xs sm:text-sm rounded-[2px] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'সেভ হচ্ছে...' : 'সেভ করুন'}</span>
                </button>
              </div>

              {/* Section Titles & Toggles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3.5 border border-neutral-200 rounded-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Section 1 Title</span>
                    <label className="text-xs font-bengali flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftSettings.showFeatured}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, showFeatured: e.target.checked })
                        }
                      />
                      দেখান
                    </label>
                  </div>
                  <input
                    type="text"
                    value={draftSettings.featuredTitle}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, featuredTitle: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>

                <div className="p-3.5 border border-neutral-200 rounded-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Section 2 Title</span>
                    <label className="text-xs font-bengali flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftSettings.showTop}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, showTop: e.target.checked })
                        }
                      />
                      দেখান
                    </label>
                  </div>
                  <input
                    type="text"
                    value={draftSettings.topTitle}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, topTitle: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>

                <div className="p-3.5 border border-neutral-200 rounded-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Section 3 Title</span>
                    <label className="text-xs font-bengali flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftSettings.showSummer}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, showSummer: e.target.checked })
                        }
                      />
                      দেখান
                    </label>
                  </div>
                  <input
                    type="text"
                    value={draftSettings.summerTitle}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, summerTitle: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>
              </div>

              {/* Hero Slides Editor */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold font-bengali">হিরো ব্যানার স্লাইডসমূহ</h3>
                  {draftSettings.heroSlides.length < 6 && (
                    <button
                      type="button"
                      onClick={() => {
                        const newSlide: HeroSlide = {
                          id: `slide-${Date.now()}`,
                          headline: 'নতুন অফার',
                          highlight: 'স্পেশাল ডিসকাউন্ট!',
                          subtext: 'খাঁটি ও অর্গানিক পণ্য।',
                          image: '/src/assets/images/hero_ar_rizq_banner_1797220979050.jpg',
                          ctaLabel: 'শপ করুন',
                          targetCategory: 'সব পণ্য',
                        };
                        setDraftSettings({
                          ...draftSettings,
                          heroSlides: [...draftSettings.heroSlides, newSlide],
                        });
                      }}
                      className="px-3 py-1.5 bg-[#0A0A0A] text-white text-xs font-bengali font-semibold rounded-sm inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#E5A91A]" />
                      <span>নতুন স্লাইড</span>
                    </button>
                  )}
                </div>

                {draftSettings.heroSlides.map((slide, index) => (
                  <div
                    key={slide.id}
                    className="p-4 border border-neutral-200 bg-neutral-50 rounded-sm space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-700">
                        Slide #{index + 1}
                      </span>
                      {draftSettings.heroSlides.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftSettings({
                              ...draftSettings,
                              heroSlides: draftSettings.heroSlides.filter(
                                (s) => s.id !== slide.id
                              ),
                            })
                          }
                          className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>মুছুন</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={slide.headline}
                        onChange={(e) => {
                          const updated = [...draftSettings.heroSlides];
                          updated[index] = { ...slide, headline: e.target.value };
                          setDraftSettings({ ...draftSettings, heroSlides: updated });
                        }}
                        placeholder="Headline"
                        className="px-3 py-2 bg-white border border-neutral-300 rounded-sm text-xs font-bengali"
                      />
                      <input
                        type="text"
                        value={slide.highlight}
                        onChange={(e) => {
                          const updated = [...draftSettings.heroSlides];
                          updated[index] = { ...slide, highlight: e.target.value };
                          setDraftSettings({ ...draftSettings, heroSlides: updated });
                        }}
                        placeholder="Highlight Line"
                        className="px-3 py-2 bg-white border border-neutral-300 rounded-sm text-xs font-bengali"
                      />
                      <select
                        value={slide.targetCategory}
                        onChange={(e) => {
                          const updated = [...draftSettings.heroSlides];
                          updated[index] = { ...slide, targetCategory: e.target.value };
                          setDraftSettings({ ...draftSettings, heroSlides: updated });
                        }}
                        className="px-3 py-2 bg-white border border-neutral-300 rounded-sm text-xs font-bengali"
                      >
                        <option value="সব পণ্য">সব পণ্য</option>
                        {draftSettings.categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                      <input
                        type="text"
                        value={slide.image}
                        onChange={(e) => {
                          const updated = [...draftSettings.heroSlides];
                          updated[index] = { ...slide, image: e.target.value };
                          setDraftSettings({ ...draftSettings, heroSlides: updated });
                        }}
                        placeholder="Banner Image URL"
                        className="flex-1 w-full px-3 py-2 bg-white border border-neutral-300 rounded-sm text-xs"
                      />
                      <label className="px-3 py-2 bg-white border border-neutral-300 hover:border-[#E5A91A] text-xs font-bengali font-semibold rounded-sm inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>ব্যানার আপলোড</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, 1000, (url) => {
                              const updated = [...draftSettings.heroSlides];
                              updated[index] = { ...slide, image: url };
                              setDraftSettings({ ...draftSettings, heroSlides: updated });
                            })
                          }
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. PRODUCTS MANAGER */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="bg-white border border-neutral-200 p-4 sm:p-5 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold font-bengali text-neutral-900">
                    প্রোডাক্টস ম্যানেজার ({products.length})
                  </h2>
                  <p className="text-xs font-bengali text-neutral-500">
                    নতুন প্রোডাক্ট যোগ করুন অথবা যেকোনো প্রোডাক্ট এডিট/ডিলিট করুন।
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="প্রোডাক্ট খুঁজুন..."
                    className="px-3 py-2 border border-neutral-300 rounded-sm text-xs font-bengali w-44 sm:w-52"
                  />
                  <button
                    type="button"
                    onClick={() => setEditingProduct(createEmptyProduct())}
                    className="px-3.5 py-2 bg-[#E5A91A] hover:bg-[#cf9612] text-black font-bengali font-bold text-xs rounded-[2px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>নতুন প্রোডাক্ট</span>
                  </button>
                </div>
              </div>

              {/* Product Table */}
              <div className="bg-white border border-neutral-200 rounded-sm overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-bengali">
                      <th className="py-3 px-4">পণ্য</th>
                      <th className="py-3 px-3">ক্যাটাগরি</th>
                      <th className="py-3 px-3 text-right">দাম</th>
                      <th className="py-3 px-3">স্ট্যাটাস</th>
                      <th className="py-3 px-4 text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-neutral-50">
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image}
                              alt={p.title}
                              className="w-10 h-10 object-cover border border-neutral-200 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bengali font-semibold text-neutral-900 line-clamp-1">
                                {p.title}
                              </p>
                              <p className="text-[11px] text-neutral-400">
                                {p.sections.join(', ') || 'Shop only'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-bengali text-neutral-700 whitespace-nowrap">
                          {p.category}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#D49610] tabular-nums whitespace-nowrap">
                          {p.price.toLocaleString('en-US')}৳
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-sm ${
                              p.isSoldOut
                                ? 'bg-red-100 text-red-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {p.isSoldOut ? 'Sold Out' : 'In Stock'}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingProduct(p)}
                              className="p-1.5 text-neutral-600 hover:text-black border border-neutral-200 rounded-sm cursor-pointer"
                              aria-label="Edit Product"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteProduct(p.id)}
                              className="p-1.5 text-neutral-500 hover:text-red-600 border border-neutral-200 rounded-sm cursor-pointer"
                              aria-label="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Product Edit/Create Modal */}
              {editingProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                  <div
                    className="fixed inset-0 bg-black/60"
                    onClick={() => setEditingProduct(null)}
                    aria-hidden="true"
                  />
                  <div className="relative z-10 w-full max-w-2xl bg-white rounded-sm shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
                    <div className="bg-[#0A0A0A] text-white px-5 py-3.5 flex items-center justify-between">
                      <h3 className="font-bengali font-bold text-base">প্রোডাক্ট এডিট / যোগ করুন</h3>
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="text-neutral-300 hover:text-white cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="p-5 space-y-4 text-xs sm:text-sm">
                      <div>
                        <label className="block font-bengali font-bold mb-1">পণ্যের নাম *</label>
                        <input
                          type="text"
                          value={editingProduct.title}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, title: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-neutral-300 rounded-sm font-bengali"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block font-bengali font-bold mb-1">ক্যাটাগরি</label>
                          <select
                            value={editingProduct.category}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, category: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-neutral-300 rounded-sm font-bengali"
                          >
                            {draftSettings.categories.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block font-bengali font-bold mb-1">বিক্রয় মূল্য (৳) *</label>
                          <input
                            type="number"
                            value={editingProduct.price}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                price: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full px-3 py-2 border border-neutral-300 rounded-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block font-bengali font-bold mb-1">পূর্বের মূল্য (৳)</label>
                          <input
                            type="number"
                            value={editingProduct.oldPrice || 0}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                oldPrice: Number(e.target.value) || undefined,
                              })
                            }
                            className="w-full px-3 py-2 border border-neutral-300 rounded-sm tabular-nums"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block font-bengali font-bold mb-1">ডিসকাউন্ট (%)</label>
                          <input
                            type="number"
                            value={editingProduct.discountPercent || 0}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                discountPercent: Number(e.target.value) || undefined,
                              })
                            }
                            className="w-full px-3 py-2 border border-neutral-300 rounded-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block font-bengali font-bold mb-1">ওজন / ইউনিট</label>
                          <input
                            type="text"
                            value={editingProduct.unit}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, unit: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-neutral-300 rounded-sm font-bengali"
                          />
                        </div>
                        <div>
                          <label className="block font-bengali font-bold mb-1">উৎস / Origin</label>
                          <input
                            type="text"
                            value={editingProduct.origin}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, origin: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-neutral-300 rounded-sm font-bengali"
                          />
                        </div>
                      </div>

                      {/* Image upload or URL */}
                      <div>
                        <label className="block font-bengali font-bold mb-1">পণ্যের ছবি</label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={editingProduct.image}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, image: e.target.value })
                            }
                            className="flex-1 px-3 py-2 border border-neutral-300 rounded-sm text-xs"
                          />
                          <label className="px-3 py-2 bg-[#0A0A0A] text-white text-xs font-bengali rounded-sm cursor-pointer shrink-0">
                            ছবি আপলোড
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(e, 600, (url) =>
                                  setEditingProduct({ ...editingProduct, image: url })
                                )
                              }
                            />
                          </label>
                        </div>
                      </div>

                      {/* Toggles & Sections */}
                      <div className="flex flex-wrap gap-5 pt-1">
                        <label className="inline-flex items-center gap-1.5 font-bengali cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(editingProduct.isHot)}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, isHot: e.target.checked })
                            }
                          />
                          HOT ব্যাজ দেখান
                        </label>
                        <label className="inline-flex items-center gap-1.5 font-bengali cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(editingProduct.isSoldOut)}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, isSoldOut: e.target.checked })
                            }
                          />
                          SOLD OUT মার্ক করুন
                        </label>
                      </div>

                      <div>
                        <label className="block font-bengali font-bold mb-1">
                          হোমপেজ সেকশনসমূহ
                        </label>
                        <div className="flex flex-wrap gap-4">
                          {(['featured', 'top', 'summer'] as const).map((sec) => {
                            const checked = editingProduct.sections.includes(sec);
                            return (
                              <label
                                key={sec}
                                className="inline-flex items-center gap-1.5 capitalize cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => {
                                    const next = e.target.checked
                                      ? [...editingProduct.sections, sec]
                                      : editingProduct.sections.filter((s) => s !== sec);
                                    setEditingProduct({ ...editingProduct, sections: next });
                                  }}
                                />
                                {sec} Products
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block font-bengali font-bold mb-1">বিবরণ</label>
                        <textarea
                          rows={3}
                          value={editingProduct.description}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, description: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-neutral-300 rounded-sm font-bengali"
                        />
                      </div>

                      <div className="flex justify-end gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="px-4 py-2 border border-neutral-300 rounded-sm font-bengali cursor-pointer"
                        >
                          বাতিল
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={handleProductFormSave}
                          className="px-5 py-2 bg-[#E5A91A] hover:bg-[#cf9612] text-black font-bengali font-bold rounded-sm cursor-pointer"
                        >
                          {saving ? 'সেভ হচ্ছে...' : 'প্রোডাক্ট সেভ করুন'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. ORDERS MANAGER */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-neutral-200 rounded-sm overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-neutral-200">
                <h2 className="text-lg font-bold font-bengali text-neutral-900">
                  সকল অর্ডার ({orders.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-bengali">
                      <th className="py-3 px-4">অর্ডার আইডি</th>
                      <th className="py-3 px-3">ক্রেতা ও ঠিকানা</th>
                      <th className="py-3 px-3 text-right">মোট বিল</th>
                      <th className="py-3 px-3">স্ট্যাটাস পরিবর্তন</th>
                      <th className="py-3 px-4 text-right">মুছুন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td className="py-3 px-4 font-bold tabular-nums whitespace-nowrap">
                          {order.id}
                          <div className="text-[11px] font-normal text-neutral-400">
                            {order.createdAt}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-bengali">
                          <div className="font-semibold text-neutral-900">
                            {order.customerName} ({order.phone})
                          </div>
                          <div className="text-xs text-neutral-500">{order.address}</div>
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-[#D49610] tabular-nums whitespace-nowrap">
                          {order.total.toLocaleString('en-US')}৳
                        </td>
                        <td className="py-3 px-3">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(
                                order.id,
                                e.target.value as OrderRecord['status']
                              )
                            }
                            className="px-2.5 py-1 border border-neutral-300 rounded-sm text-xs font-semibold bg-white cursor-pointer"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Packing">Packing</option>
                            <option value="On the Way">On the Way</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteOrder(order.id)}
                            className="p-1.5 text-neutral-400 hover:text-red-600 cursor-pointer"
                            aria-label="Delete Order"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. FOOTER, CATEGORIES & POLICIES */}
          {activeTab === 'footer' && (
            <div className="bg-white border border-neutral-200 p-5 sm:p-6 rounded-sm space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <h2 className="text-lg font-bold font-bengali text-neutral-900">
                  ফুটার টেক্সট, ক্যাটাগরি ও পলিসি
                </h2>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveAllSettings()}
                  className="px-4 py-2 bg-[#E5A91A] hover:bg-[#cf9612] text-black font-bengali font-bold text-xs sm:text-sm rounded-[2px] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'সেভ হচ্ছে...' : 'সেভ করুন'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bengali font-bold mb-1">
                    ফুটার ট্যাগলাইন (হাইলাইট অংশ)
                  </label>
                  <input
                    type="text"
                    value={draftSettings.footerTaglinePrefix}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        footerTaglinePrefix: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold mb-1">
                    ফুটার ট্যাগলাইন (মূল লেখা)
                  </label>
                  <input
                    type="text"
                    value={draftSettings.footerTaglineRest}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        footerTaglineRest: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold mb-1">
                    যোগাযোগের ইমেইল
                  </label>
                  <input
                    type="email"
                    value={draftSettings.contactEmail}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, contactEmail: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold mb-1">
                    ঠিকানা / লোকেশন
                  </label>
                  <input
                    type="text"
                    value={draftSettings.contactLocation}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        contactLocation: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bengali font-bold mb-1">
                    নিচের কপিরাইট টেক্সট (Copyright Bar)
                  </label>
                  <input
                    type="text"
                    value={draftSettings.copyrightText}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, copyrightText: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm"
                  />
                </div>
              </div>

              {/* Categories Editor */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                <label className="block text-xs font-bengali font-bold text-neutral-800">
                  ফুটার ও শপ ক্যাটাগরিসমূহ
                </label>
                <div className="flex flex-wrap gap-2">
                  {draftSettings.categories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-neutral-300 text-xs font-bengali"
                    >
                      <span>{cat}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftSettings({
                            ...draftSettings,
                            categories: draftSettings.categories.filter((c) => c !== cat),
                          })
                        }
                        className="text-neutral-400 hover:text-red-600 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2 max-w-sm">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="নতুন ক্যাটাগরির নাম"
                    className="flex-1 px-3 py-1.5 bg-white border border-neutral-300 rounded-sm text-xs font-bengali"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newCategoryName.trim();
                      if (trimmed && !draftSettings.categories.includes(trimmed)) {
                        setDraftSettings({
                          ...draftSettings,
                          categories: [...draftSettings.categories, trimmed],
                        });
                        setNewCategoryName('');
                      }
                    }}
                    className="px-3 py-1.5 bg-[#0A0A0A] text-white text-xs font-bengali font-semibold rounded-sm cursor-pointer"
                  >
                    যোগ করুন
                  </button>
                </div>
              </div>

              {/* Policy Texts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bengali font-bold mb-1">
                    আমাদের সম্পর্কে (About Us)
                  </label>
                  <textarea
                    rows={3}
                    value={draftSettings.aboutText}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, aboutText: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-xs font-bengali"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold mb-1">
                    রিফান্ড পলিসি (Refund Policy)
                  </label>
                  <textarea
                    rows={3}
                    value={draftSettings.refundPolicyText}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        refundPolicyText: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-xs font-bengali"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold mb-1">
                    প্রাইভেসি পলিসি (Privacy Policy)
                  </label>
                  <textarea
                    rows={3}
                    value={draftSettings.privacyPolicyText}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        privacyPolicyText: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-xs font-bengali"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold mb-1">
                    শর্তাবলী (Terms & Conditions)
                  </label>
                  <textarea
                    rows={3}
                    value={draftSettings.termsText}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, termsText: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-xs font-bengali"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 7. ADMIN CREDENTIALS */}
          {activeTab === 'security' && (
            <div className="bg-white border border-neutral-200 p-5 sm:p-6 rounded-sm max-w-lg space-y-5">
              <h2 className="text-lg font-bold font-bengali text-neutral-900 border-b border-neutral-200 pb-3">
                অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড পরিবর্তন
              </h2>
              <div>
                <label className="block text-xs font-bengali font-bold mb-1">
                  অ্যাডমিন ইউজারনেম
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bengali font-bold mb-1">
                  নতুন পাসওয়ার্ড
                </label>
                <input
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (newUsername.trim() && newPassword.trim()) {
                    onUpdateAdminCredentials({
                      username: newUsername.trim(),
                      password: newPassword.trim(),
                    });
                    notifySaved('অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড আপডেট হয়েছে!');
                  }
                }}
                className="px-5 py-2.5 bg-[#E5A91A] hover:bg-[#cf9612] text-black font-bengali font-bold text-xs sm:text-sm rounded-[2px] cursor-pointer"
              >
                পাসওয়ার্ড আপডেট করুন
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
