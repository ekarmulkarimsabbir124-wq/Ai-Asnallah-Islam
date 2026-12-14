export type ProductCategory = string;

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  oldPrice?: number;
}

export type ImageBadgeStyle =
  | 'mushaffa'
  | 'ajwa'
  | 'kalmi'
  | 'gur'
  | 'mango-10'
  | 'mango-20'
  | 'lychee-200'
  | 'lychee-400'
  | 'default';

export interface Product {
  id: string;
  title: string;
  category: string;
  image: string;
  imageCropClass?: string;
  discountPercent?: number;
  isHot?: boolean;
  isSoldOut?: boolean;
  oldPrice?: number;
  price: number;
  maxPrice?: number;
  variants?: ProductVariant[];
  overlayStyle?: ImageBadgeStyle;
  description: string;
  unit: string;
  origin: string;
  sections: ('featured' | 'top' | 'summer')[];
}

export interface HeroSlide {
  id: string;
  headline: string;
  highlight: string;
  subtext: string;
  image: string;
  ctaLabel: string;
  targetCategory: string;
}

export interface SiteSettings {
  brandName: string;
  brandSub: string;
  logoType: 'text' | 'image';
  logoImageUrl: string;
  faviconUrl: string;
  siteTitle: string;
  helplineText: string;
  helplinePhone: string;
  topBarBg: string;
  headerBg: string;
  accentColor: string;
  heroSlides: HeroSlide[];
  featuredTitle: string;
  topTitle: string;
  summerTitle: string;
  showFeatured: boolean;
  showTop: boolean;
  showSummer: boolean;
  footerTaglinePrefix: string;
  footerTaglineRest: string;
  contactEmail: string;
  contactLocation: string;
  facebookUrl: string;
  messengerUrl: string;
  copyrightText: string;
  categories: string[];
  aboutText: string;
  refundPolicyText: string;
  privacyPolicyText: string;
  termsText: string;
}

export interface AdminCredentials {
  username: string;
  password: string;
}

export interface LocalUserAccount {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  address?: string;
  role: 'customer' | 'admin';
  isCloudAdmin?: boolean;
}

export interface CartItem {
  cartKey: string;
  product: Product;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  userId?: string | null;
  customerName: string;
  phone: string;
  address: string;
  deliveryZone: 'inside_dhaka' | 'outside_dhaka';
  deliveryCharge: number;
  paymentMethod: 'cod' | 'bkash';
  items: {
    title: string;
    variantLabel?: string;
    quantity: number;
    unitPrice: number;
  }[];
  subtotal: number;
  total: number;
  status: 'Confirmed' | 'Packing' | 'On the Way' | 'Delivered' | 'Cancelled';
  createdAt: string;
}

export type ActiveView = 'home' | 'shop' | 'admin';
export type PolicyType = 'about' | 'contact' | 'refund' | 'privacy' | 'terms';
