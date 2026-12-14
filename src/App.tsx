import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { ProductCarouselSection } from './components/ProductCarouselSection';
import { Footer } from './components/Footer';
import { ShopView } from './components/ShopView';
import { CartDrawer } from './components/CartDrawer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CheckoutModal } from './components/CheckoutModal';
import { AuthModal } from './components/AuthModal';
import { AdminPanel } from './components/AdminPanel';
import {
  AccountModal,
  PolicyModal,
  SearchModal,
  TrackOrderModal,
} from './components/InfoModals';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_DEMO_ORDERS,
  PRODUCTS as DEFAULT_PRODUCTS,
} from './data/catalog';
import {
  ADMIN_OWNER_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import {
  ActiveView,
  AdminCredentials,
  CartItem,
  LocalUserAccount,
  OrderRecord,
  PolicyType,
  Product,
  ProductCategory,
  SiteSettings,
} from './types/ecommerce';

const CART_STORAGE_KEY = 'ar_rizq_cart_v1';
const ORDERS_STORAGE_KEY = 'ar_rizq_orders_v1';
const SETTINGS_STORAGE_KEY = 'al_asnallah_site_settings_v2';
const PRODUCTS_STORAGE_KEY = 'al_asnallah_products_v1';
const ADMIN_CREDS_STORAGE_KEY = 'ar_rizq_admin_creds_v2';
const USER_SESSION_KEY = 'ar_rizq_user_session_v1';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-6">
          <div className="max-w-md w-full bg-white border border-neutral-200 p-6 rounded-sm text-center space-y-3">
            <h2 className="text-lg font-bold text-red-700">কিছু একটা সমস্যা হয়েছে</h2>
            <p className="text-xs text-neutral-600 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-[#0A0A0A] text-white text-xs font-bold rounded-sm cursor-pointer"
            >
              পেজ রিলোড করুন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function StorefrontApp() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('সব পণ্য');

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return saved ? { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SITE_SETTINGS;
    } catch {
      return DEFAULT_SITE_SETTINGS;
    }
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Product[]) : DEFAULT_PRODUCTS;
    } catch {
      return DEFAULT_PRODUCTS;
    }
  });

  const [adminCredentials, setAdminCredentials] = useState<AdminCredentials>(() => {
    try {
      const saved = localStorage.getItem(ADMIN_CREDS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AdminCredentials) : { username: 'Admin2', password: '223311' };
    } catch {
      return { username: 'Admin2', password: '223311' };
    }
  });

  const [currentUser, setCurrentUser] = useState<LocalUserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(USER_SESSION_KEY);
      return saved ? (JSON.parse(saved) as LocalUserAccount) : null;
    } catch {
      return null;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : INITIAL_DEMO_ORDERS;
    } catch {
      return INITIAL_DEMO_ORDERS;
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [directCheckoutItem, setDirectCheckoutItem] = useState<CartItem[] | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isTrackOpen, setIsTrackOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyType | null>(null);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'warning' } | null>(null);

  // Sync dynamic document title and favicon
  useEffect(() => {
    document.title = siteSettings.siteTitle || DEFAULT_SITE_SETTINGS.siteTitle;
    if (siteSettings.faviconUrl) {
      let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = siteSettings.faviconUrl;
    }
  }, [siteSettings.siteTitle, siteSettings.faviconUrl]);

  // Persist local caches
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(siteSettings));
    } catch {
      // ignore storage limits
    }
  }, [siteSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // ignore storage limits
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_CREDS_STORAGE_KEY, JSON.stringify(adminCredentials));
    } catch {
      // ignore
    }
  }, [adminCredentials]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(USER_SESSION_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(USER_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [currentUser]);

  // Load public storefront settings & products from Firestore once on mount
  useEffect(() => {
    let mounted = true;
    async function loadPublicStorefront() {
      try {
        const settingsSnap = await getDoc(doc(db, 'siteSettings', 'storefront'));
        if (mounted && settingsSnap.exists()) {
          const remote = settingsSnap.data() as Partial<SiteSettings>;
          setSiteSettings((prev) => ({ ...prev, ...remote }));
        }
      } catch {
        // Use local defaults until admin saves to Firestore
      }

      try {
        const q = query(collection(db, 'products'), limit(100));
        const prodSnap = await getDocs(q);
        if (mounted && !prodSnap.empty) {
          const loaded: Product[] = prodSnap.docs.map((d) => d.data() as Product);
          setProducts(loaded);
        }
      } catch {
        // Use local products if collection is empty
      }
    }
    loadPublicStorefront();
    return () => {
      mounted = false;
    };
  }, []);

  // Auth listener & scoped order sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) return;
      const isCloudAdmin =
        fbUser.email === ADMIN_OWNER_EMAIL && fbUser.emailVerified;

      setCurrentUser((prev) => ({
        uid: fbUser.uid,
        displayName: fbUser.displayName || prev?.displayName || 'User',
        email: fbUser.email || prev?.email || '',
        phone: fbUser.phoneNumber || prev?.phone || '',
        role: isCloudAdmin || prev?.role === 'admin' ? 'admin' : 'customer',
        isCloudAdmin,
      }));

      try {
        const ordersQuery = isCloudAdmin
          ? query(collection(db, 'orders'), limit(100))
          : query(collection(db, 'orders'), where('userId', '==', fbUser.uid), limit(50));
        const snap = await getDocs(ordersQuery);
        if (!snap.empty) {
          const remoteOrders = snap.docs.map((d) => d.data() as OrderRecord);
          setOrders((prev) => {
            const byId = new Map(prev.map((o) => [o.id, o]));
            remoteOrders.forEach((ro) => byId.set(ro.id, ro));
            return Array.from(byId.values());
          });
        }
      } catch {
        // Ignore if user has no orders yet
      }
    });
    return unsub;
  }, []);

  const showToast = (message: string, type: 'success' | 'warning' = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  };

  const featuredProducts = useMemo(
    () => products.filter((p) => p.sections.includes('featured')),
    [products]
  );

  const topProducts = useMemo(
    () => products.filter((p) => p.sections.includes('top')),
    [products]
  );

  const summerProducts = useMemo(
    () => products.filter((p) => p.sections.includes('summer')),
    [products]
  );

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleSaveSettings = async (next: SiteSettings) => {
    setSiteSettings(next);
    if (currentUser?.isCloudAdmin) {
      try {
        await setDoc(doc(db, 'siteSettings', 'storefront'), {
          ...next,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteSettings/storefront');
      }
    }
  };

  const handleSaveProduct = async (product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      return exists ? prev.map((p) => (p.id === product.id ? product : p)) : [product, ...prev];
    });
    if (currentUser?.isCloudAdmin) {
      try {
        await setDoc(doc(db, 'products', product.id), {
          ...product,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `products/${product.id}`);
      }
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    if (currentUser?.isCloudAdmin) {
      try {
        await deleteDoc(doc(db, 'products', productId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
      }
    }
    showToast('প্রোডাক্ট ডিলিট করা হয়েছে।', 'success');
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderRecord['status']
  ) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    if (currentUser?.isCloudAdmin) {
      try {
        const orderRef = doc(db, 'orders', orderId);
        const snap = await getDoc(orderRef);
        if (snap.exists()) {
          await updateDoc(orderRef, { status });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    }
    showToast(`অর্ডার ${orderId} স্ট্যাটাস "${status}" আপডেট হয়েছে।`, 'success');
  };

  const handleDeleteOrder = async (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (currentUser?.isCloudAdmin) {
      try {
        await deleteDoc(doc(db, 'orders', orderId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `orders/${orderId}`);
      }
    }
  };

  const handleConnectCloudAdmin = async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user.email === ADMIN_OWNER_EMAIL && res.user.emailVerified) {
        setCurrentUser({
          uid: res.user.uid,
          displayName: res.user.displayName || 'Store Admin',
          email: res.user.email,
          phone: res.user.phoneNumber || '',
          role: 'admin',
          isCloudAdmin: true,
        });
        await setDoc(doc(db, 'siteSettings', 'storefront'), {
          ...siteSettings,
          updatedAt: serverTimestamp(),
        });
        for (const p of products) {
          await setDoc(doc(db, 'products', p.id), {
            ...p,
            updatedAt: serverTimestamp(),
          });
        }
        showToast('Firebase Cloud Sync সফলভাবে চালু হয়েছে!', 'success');
      } else {
        showToast(`অনুগ্রহ করে ${ADMIN_OWNER_EMAIL} দিয়ে সাইন ইন করুন।`, 'warning');
      }
    } catch {
      showToast('Google সাইন ইন সম্পন্ন হয়নি।', 'warning');
    }
  };

  const handleAddToCart = (
    product: Product,
    variantLabel?: string,
    unitPrice?: number,
    qty = 1
  ) => {
    if (product.isSoldOut) {
      showToast('দুঃখিত, এই পণ্যটি বর্তমানে স্টক আউট রয়েছে।', 'warning');
      return;
    }

    const resolvedPrice = unitPrice ?? product.price;
    const resolvedVariant = variantLabel ?? product.variants?.[0]?.label;
    const cartKey = `${product.id}__${resolvedVariant || 'default'}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [
        ...prev,
        {
          cartKey,
          product,
          variantLabel: resolvedVariant,
          unitPrice: resolvedPrice,
          quantity: qty,
        },
      ];
    });

    showToast(`"${product.title}" কার্টে যোগ করা হয়েছে!`, 'success');
  };

  const handleOrderNow = (
    product: Product,
    variantLabel?: string,
    unitPrice?: number,
    qty = 1
  ) => {
    if (product.isSoldOut) {
      showToast('দুঃখিত, এই পণ্যটি বর্তমানে স্টক আউট। শীঘ্রই আবার পাওয়া যাবে।', 'warning');
      return;
    }

    const resolvedPrice = unitPrice ?? product.price;
    const resolvedVariant = variantLabel ?? product.variants?.[0]?.label;
    const cartKey = `${product.id}__${resolvedVariant || 'default'}`;

    setDirectCheckoutItem([
      {
        cartKey,
        product,
        variantLabel: resolvedVariant,
        unitPrice: resolvedPrice,
        quantity: qty,
      },
    ]);
    setIsCheckoutOpen(true);
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handlePlaceOrder = async (newOrder: OrderRecord) => {
    const enrichedOrder: OrderRecord = {
      ...newOrder,
      userId: auth.currentUser?.uid || null,
    };
    setOrders((prev) => [enrichedOrder, ...prev]);
    if (!directCheckoutItem) {
      setCart([]);
    }
    try {
      await setDoc(doc(db, 'orders', enrichedOrder.id), {
        ...enrichedOrder,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Order remains preserved in localStorage even offline
    }
  };

  const handleNavigateShopCategory = (cat: ProductCategory) => {
    setSelectedCategory(cat);
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    setCurrentUser(null);
    if (activeView === 'admin') {
      setActiveView('home');
    }
    showToast('লগআউট সম্পন্ন হয়েছে।', 'success');
  };

  if (activeView === 'admin' && currentUser?.role === 'admin') {
    return (
      <>
        <AdminPanel
          siteSettings={siteSettings}
          products={products}
          orders={orders}
          adminCredentials={adminCredentials}
          isCloudAdmin={Boolean(currentUser.isCloudAdmin)}
          onConnectCloudAdmin={handleConnectCloudAdmin}
          onSaveSettings={handleSaveSettings}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
          onUpdateAdminCredentials={(creds) => setAdminCredentials(creds)}
          onExitToStore={() => setActiveView('home')}
          onLogout={handleLogout}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-sm shadow-xl text-xs sm:text-sm font-bengali font-semibold ${
              toast.type === 'success'
                ? 'bg-[#0A0A0A] text-white border border-[#E5A91A]'
                : 'bg-[#D92027] text-white'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#E5A91A] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-white shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      <Navbar
        activeView={activeView}
        cartCount={totalCartCount}
        siteSettings={siteSettings}
        currentUser={currentUser}
        onNavigateHome={() => {
          setActiveView('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateShop={() => handleNavigateShopCategory('সব পণ্য')}
        onNavigateAdmin={() => setActiveView('admin')}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAuthOrAccount={() => {
          if (currentUser) {
            setIsAccountOpen(true);
          } else {
            setIsAuthOpen(true);
          }
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTrackOrder={() => setIsTrackOpen(true)}
        onOpenPolicy={(p) => setActivePolicy(p)}
      />

      <main className="flex-1">
        {activeView === 'home' ? (
          <>
            <HeroBanner
              siteSettings={siteSettings}
              onExploreCategory={handleNavigateShopCategory}
            />

            {siteSettings.showFeatured && (
              <ProductCarouselSection
                id="featured-products"
                title={siteSettings.featuredTitle}
                products={featuredProducts}
                columns={4}
                background="white"
                totalDots={2}
                initialDot={0}
                onAddToCart={(p) => handleAddToCart(p)}
                onOrderNow={(p) => handleOrderNow(p)}
                onSelectProduct={(p) => setSelectedProduct(p)}
              />
            )}

            {siteSettings.showTop && (
              <ProductCarouselSection
                id="top-products"
                title={siteSettings.topTitle}
                products={topProducts}
                columns={5}
                background="gray"
                totalDots={3}
                initialDot={0}
                onAddToCart={(p) => handleAddToCart(p)}
                onOrderNow={(p) => handleOrderNow(p)}
                onSelectProduct={(p) => setSelectedProduct(p)}
              />
            )}

            {siteSettings.showSummer && (
              <ProductCarouselSection
                id="summer-products"
                title={siteSettings.summerTitle}
                products={summerProducts}
                columns={6}
                background="white"
                totalDots={2}
                initialDot={0}
                onAddToCart={(p) => handleAddToCart(p)}
                onOrderNow={(p) => handleOrderNow(p)}
                onSelectProduct={(p) => setSelectedProduct(p)}
              />
            )}
          </>
        ) : (
          <ShopView
            products={products}
            categories={siteSettings.categories}
            selectedCategory={selectedCategory}
            onChangeCategory={setSelectedCategory}
            onBackHome={() => setActiveView('home')}
            onAddToCart={(p) => handleAddToCart(p)}
            onOrderNow={(p) => handleOrderNow(p)}
            onSelectProduct={(p) => setSelectedProduct(p)}
          />
        )}
      </main>

      <Footer
        siteSettings={siteSettings}
        onSelectCategory={handleNavigateShopCategory}
        onOpenAccount={() => {
          if (currentUser) {
            setIsAccountOpen(true);
          } else {
            setIsAuthOpen(true);
          }
        }}
        onOpenTrackOrder={() => setIsTrackOpen(true)}
        onOpenPolicy={(p) => setActivePolicy(p)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setIsCartOpen(false);
          setDirectCheckoutItem(null);
          setIsCheckoutOpen(true);
        }}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onOrderNow={handleOrderNow}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={directCheckoutItem ?? cart}
        helplinePhone={siteSettings.helplinePhone}
        onClose={() => {
          setIsCheckoutOpen(false);
          setDirectCheckoutItem(null);
        }}
        onPlaceOrder={handlePlaceOrder}
      />

      <SearchModal
        isOpen={isSearchOpen}
        products={products}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      <TrackOrderModal
        isOpen={isTrackOpen}
        orders={orders}
        helplinePhone={siteSettings.helplinePhone}
        onClose={() => setIsTrackOpen(false)}
      />

      <AccountModal
        isOpen={isAccountOpen}
        currentUser={currentUser}
        orders={orders}
        onClose={() => setIsAccountOpen(false)}
        onLogout={handleLogout}
        onOpenAdminPanel={() => setActiveView('admin')}
      />

      <AuthModal
        isOpen={isAuthOpen}
        adminCredentials={adminCredentials}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(account, openAdminPanel) => {
          setCurrentUser(account);
          if (openAdminPanel) {
            setActiveView('admin');
            showToast('অ্যাডমিন প্যানেলে স্বাগতম!', 'success');
          } else {
            showToast(`স্বাগতম, ${account.displayName}!`, 'success');
          }
        }}
      />

      <PolicyModal
        policy={activePolicy}
        siteSettings={siteSettings}
        onClose={() => setActivePolicy(null)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-sm shadow-xl text-xs sm:text-sm font-bengali font-semibold transition-all ${
            toast.type === 'success'
              ? 'bg-[#0A0A0A] text-white border border-[#E5A91A]'
              : 'bg-[#D92027] text-white'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#E5A91A] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-white shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
