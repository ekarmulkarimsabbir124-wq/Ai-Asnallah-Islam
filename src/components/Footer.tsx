import { Phone, MessageCircle, Mail, MapPin, Facebook } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PolicyType, ProductCategory, SiteSettings } from '../types/ecommerce';

interface FooterProps {
  siteSettings: SiteSettings;
  onSelectCategory: (category: ProductCategory) => void;
  onOpenAccount: () => void;
  onOpenTrackOrder: () => void;
  onOpenPolicy: (policy: PolicyType) => void;
}

export function Footer({
  siteSettings,
  onSelectCategory,
  onOpenAccount,
  onOpenTrackOrder,
  onOpenPolicy,
}: FooterProps) {
  return (
    <footer className="w-full bg-[#0A0A0A] text-white">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Column 1: Brand & Social */}
          <div className="space-y-4">
            <BrandLogo
              size="lg"
              brandName={siteSettings.brandName}
              brandSub={siteSettings.brandSub}
              logoType={siteSettings.logoType}
              logoImageUrl={siteSettings.logoImageUrl}
              accentColor={siteSettings.accentColor}
            />
            <p className="text-xs sm:text-[13px] text-neutral-300 leading-relaxed max-w-[230px]">
              <span className="font-semibold" style={{ color: siteSettings.accentColor }}>
                {siteSettings.footerTaglinePrefix}
              </span>{' '}
              {siteSettings.footerTaglineRest}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={siteSettings.facebookUrl || '#facebook'}
                target={siteSettings.facebookUrl?.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                aria-label="Facebook Page"
                className="w-7 h-7 rounded-full bg-white text-black hover:bg-[#E5A91A] transition-colors flex items-center justify-center"
              >
                <Facebook className="w-3.5 h-3.5 fill-current" />
              </a>
              <a
                href={siteSettings.messengerUrl || '#messenger'}
                target={siteSettings.messengerUrl?.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                aria-label="Messenger"
                className="w-7 h-7 rounded-full bg-white text-black hover:bg-[#E5A91A] transition-colors flex items-center justify-center"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-current" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-neutral-300">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('about')}
                  className="hover:text-[#E5A91A] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="hover:text-[#E5A91A] transition-colors cursor-pointer"
                >
                  My Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTrackOrder}
                  className="hover:text-[#E5A91A] transition-colors cursor-pointer"
                >
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('refund')}
                  className="hover:text-[#E5A91A] transition-colors cursor-pointer"
                >
                  Refund Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:text-[#E5A91A] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-[#E5A91A] transition-colors cursor-pointer"
                >
                  Terms
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div>
            <h3 className="text-sm font-bold text-white mb-4">Categories</h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px] font-bengali text-neutral-300">
              {siteSettings.categories.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className="hover:text-[#E5A91A] transition-colors cursor-pointer"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="text-sm font-bold text-white mb-4">Contact</h3>
            <ul className="space-y-3 text-xs sm:text-[13px] text-neutral-300">
              <li>
                <a
                  href={`tel:${siteSettings.helplinePhone.replace(/[^0-9+]/g, '')}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#E5A91A] transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>{siteSettings.helplinePhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${siteSettings.helplinePhone.replace(/[^0-9+]/g, '')}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#E5A91A] transition-colors tabular-nums"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>{siteSettings.helplinePhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteSettings.contactEmail}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#E5A91A] transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>{siteSettings.contactEmail}</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-2.5 text-neutral-300">
                <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <span>{siteSettings.contactLocation}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div
        className="w-full text-neutral-950 py-2.5 px-4 text-center text-[11px] sm:text-xs font-medium"
        style={{ backgroundColor: siteSettings.accentColor }}
      >
        {siteSettings.copyrightText}
      </div>
    </footer>
  );
}
