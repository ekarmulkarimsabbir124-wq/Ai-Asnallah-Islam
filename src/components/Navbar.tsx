import { useState, useRef, useEffect } from 'react';
import {
  Search,
  User,
  ShoppingBag,
  ChevronDown,
  Menu,
  X,
  Shield,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ActiveView, LocalUserAccount, PolicyType, SiteSettings } from '../types/ecommerce';

interface NavbarProps {
  activeView: ActiveView;
  cartCount: number;
  siteSettings: SiteSettings;
  currentUser: LocalUserAccount | null;
  onNavigateHome: () => void;
  onNavigateShop: () => void;
  onNavigateAdmin: () => void;
  onOpenSearch: () => void;
  onOpenAuthOrAccount: () => void;
  onOpenCart: () => void;
  onOpenTrackOrder: () => void;
  onOpenPolicy: (policy: PolicyType) => void;
}

export function Navbar({
  activeView,
  cartCount,
  siteSettings,
  currentUser,
  onNavigateHome,
  onNavigateShop,
  onNavigateAdmin,
  onOpenSearch,
  onOpenAuthOrAccount,
  onOpenCart,
  onOpenTrackOrder,
  onOpenPolicy,
}: NavbarProps) {
  const [policyOpen, setPolicyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPolicyOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Main Navigation Bar */}
      <div
        className="w-full text-white border-b border-neutral-800/80"
        style={{ backgroundColor: siteSettings.headerBg }}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Mobile menu toggle + Brand Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 -ml-2 text-neutral-200 hover:text-[#E5A91A] transition-colors"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigateHome();
                setMobileMenuOpen(false);
              }}
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A91A] rounded cursor-pointer"
              aria-label={siteSettings.brandName}
            >
              <BrandLogo
                size="md"
                brandName={siteSettings.brandName}
                brandSub={siteSettings.brandSub}
                logoType={siteSettings.logoType}
                logoImageUrl={siteSettings.logoImageUrl}
                accentColor={siteSettings.accentColor}
              />
            </button>
          </div>

          {/* Desktop Center Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-[13.5px] font-bengali font-medium text-neutral-200">
            <button
              type="button"
              onClick={onNavigateHome}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#E5A91A] cursor-pointer ${
                activeView === 'home' ? 'text-white font-semibold' : 'text-neutral-300'
              }`}
            >
              হোম
            </button>
            <button
              type="button"
              onClick={onNavigateShop}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#E5A91A] cursor-pointer ${
                activeView === 'shop' ? 'text-[#E5A91A] font-semibold' : 'text-neutral-300'
              }`}
            >
              শপ
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('about')}
              className="whitespace-nowrap shrink-0 text-neutral-300 hover:text-[#E5A91A] transition-colors cursor-pointer"
            >
              আমাদের সম্পর্কে
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('contact')}
              className="whitespace-nowrap shrink-0 text-neutral-300 hover:text-[#E5A91A] transition-colors cursor-pointer"
            >
              যোগাযোগ
            </button>
            <button
              type="button"
              onClick={onOpenTrackOrder}
              className="whitespace-nowrap shrink-0 text-neutral-300 hover:text-[#E5A91A] transition-colors cursor-pointer"
            >
              অর্ডার ট্র্যাক
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setPolicyOpen((prev) => !prev)}
                className="whitespace-nowrap shrink-0 inline-flex items-center gap-1 text-neutral-300 hover:text-[#E5A91A] transition-colors cursor-pointer"
              >
                <span>পলিসি</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    policyOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {policyOpen && (
                <div className="absolute left-0 mt-3 w-48 bg-neutral-950 border border-neutral-800 rounded-md shadow-xl py-1.5 z-50">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenPolicy('refund');
                      setPolicyOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-sans text-neutral-200 hover:bg-neutral-900 hover:text-[#E5A91A] transition-colors cursor-pointer"
                  >
                    Refund Policy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenPolicy('privacy');
                      setPolicyOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-sans text-neutral-200 hover:bg-neutral-900 hover:text-[#E5A91A] transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenPolicy('terms');
                      setPolicyOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-sans text-neutral-200 hover:bg-neutral-900 hover:text-[#E5A91A] transition-colors cursor-pointer"
                  >
                    Terms & Conditions
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Icons (Search, Login/User/Admin, Cart Bag) */}
          <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="p-2 text-neutral-200 hover:text-[#E5A91A] transition-colors rounded-full cursor-pointer"
              aria-label="Search Products"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {currentUser?.role === 'admin' && (
              <button
                type="button"
                onClick={onNavigateAdmin}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bengali font-bold rounded-[2px] text-black transition-colors cursor-pointer whitespace-nowrap shrink-0"
                style={{ backgroundColor: siteSettings.accentColor }}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>অ্যাডমিন প্যানেল</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAuthOrAccount}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bengali font-medium text-neutral-200 hover:text-[#E5A91A] border border-neutral-800 hover:border-[#E5A91A]/60 rounded-[2px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Login or Account"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline max-w-[100px] truncate">
                {currentUser ? currentUser.displayName : 'লগইন / সাইনআপ'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative p-2 text-neutral-200 hover:text-[#E5A91A] transition-colors rounded-full cursor-pointer"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-[19px] h-[19px]" />
              <span
                className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full text-black text-[10px] font-bold flex items-center justify-center tabular-nums leading-none"
                style={{ backgroundColor: siteSettings.accentColor }}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0F0F0F] border-t border-neutral-800 px-5 py-4 space-y-2 font-bengali text-sm">
            <button
              type="button"
              onClick={() => {
                onNavigateHome();
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2 text-neutral-100 hover:text-[#E5A91A]"
            >
              হোম
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigateShop();
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2 text-neutral-100 hover:text-[#E5A91A]"
            >
              শপ
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenPolicy('about');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2 text-neutral-100 hover:text-[#E5A91A]"
            >
              আমাদের সম্পর্কে
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenPolicy('contact');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2 text-neutral-100 hover:text-[#E5A91A]"
            >
              যোগাযোগ
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenTrackOrder();
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2 text-neutral-100 hover:text-[#E5A91A]"
            >
              অর্ডার ট্র্যাক
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenAuthOrAccount();
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2 text-[#E5A91A] font-semibold"
            >
              {currentUser ? `অ্যাকাউন্ট (${currentUser.displayName})` : 'লগইন / সাইনআপ'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
