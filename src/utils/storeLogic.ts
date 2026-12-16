export type ProductCategory =
  | 'phones'
  | 'audio'
  | 'watches'
  | 'chargers'
  | 'powerbanks'
  | 'cases'
  | 'protectors';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  warranty: string;
  stock: number;
  rating: number;
  reviewCount: number;
  image: string;
  visualType:
    | 'image'
    | 'svg-case'
    | 'svg-powerbank'
    | 'svg-phone-ultra'
    | 'svg-fold'
    | 'svg-adapter'
    | 'svg-cable';
  shortDesc: string;
  description: string;
  highlights: string[];
  colors: ProductColor[];
  storages?: string[];
  specs: ProductSpec[];
  featured?: boolean;
  isNew?: boolean;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  publishedAt: string;
  readMinutes: number;
  image: string;
  visualType: 'image' | 'editorial-battery' | 'editorial-magsafe' | 'editorial-audio';
  featured?: boolean;
  keyTakeaways: string[];
  sections: { heading: string; body: string }[];
  relatedProductIds: string[];
}

export interface ArticleComment {
  id: string;
  author: string;
  date: string;
  comment: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  visualType: Product['visualType'];
  colorName: string;
  storage?: string;
  quantity: number;
}

export interface Address {
  id: string;
  title: string;
  recipient: string;
  phone: string;
  city: string;
  postalCode: string;
  street: string;
  isDefault: boolean;
}

export type OrderStatus = 'processing' | 'shipped' | 'delivered';

export type ShippingMethodId = 'express-ahvaz' | 'pickup-ahvaz' | 'pishtaz' | 'tipax';

export interface ShippingMethodConfig {
  id: ShippingMethodId;
  label: string;
  etaText: string;
  description: string;
  allowsCod: boolean;
}

export const SHIPPING_METHODS: ShippingMethodConfig[] = [
  {
    id: 'express-ahvaz',
    label: 'پیک اختصاصی اهواز',
    etaText: 'تحویل امروز (۲ تا ۴ ساعت کاری)',
    description: 'ارسال ویژه سطح شهر اهواز با بیمه کامل مرسوله و امکان پرداخت در محل',
    allowsCod: true,
  },
  {
    id: 'pickup-ahvaz',
    label: 'تحویل حضوری در شعبه پاساژ آرین',
    etaText: 'آماده تحویل در بازه انتخابی',
    description: 'اهواز، چهارراه نادری، پاساژ آرین، طبقه اول — تست و رجیستری حضوری',
    allowsCod: true,
  },
  {
    id: 'pishtaz',
    label: 'پست پیشتاز سراسری',
    etaText: '۲ تا ۳ روز کاری (کل کشور)',
    description: 'ارسال رسمی با کد رهگیری سامانه پست و بسته‌بندی ضدضربه',
    allowsCod: false,
  },
  {
    id: 'tipax',
    label: 'تیپاکس اکسپرس بیمه‌شده',
    etaText: '۱ تا ۲ روز کاری (تحویل درب منزل)',
    description: 'ارسال هوایی و اکسپرس ویژه گوشی‌های پرچمدار با پوشش بیمه کامل',
    allowsCod: false,
  },
];

export const DELIVERY_DAYS: { id: string; label: string; sub: string }[] = [
  { id: 'today', label: 'امروز (۲۶ آذر)', sub: 'تحویل فوری' },
  { id: 'tomorrow', label: 'فردا (۲۷ آذر)', sub: 'پنج‌شنبه' },
  { id: 'sat', label: 'شنبه (۲۹ آذر)', sub: 'ابتدای هفته' },
  { id: 'sun', label: 'یک‌شنبه (۳۰ آذر)', sub: 'عادی' },
];

export const DELIVERY_TIME_WINDOWS: { id: string; label: string; range: string }[] = [
  { id: 'morning', label: 'نوبت صبح', range: '۹:۳۰ تا ۱۳:۰۰' },
  { id: 'afternoon', label: 'نوبت عصر', range: '۱۳:۳۰ تا ۱۷:۰۰' },
  { id: 'evening', label: 'نوبت شامگاهی', range: '۱۷:۰۰ تا ۲۰:۳۰' },
];

export interface Order {
  id: string;
  code: string;
  createdAt: string;
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  address: Address;
  paymentMethod: 'online' | 'cod';
  shippingMethod?: ShippingMethodId;
  shippingMethodLabel?: string;
  deliveryDateLabel?: string;
  deliveryTimeSlot?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  orderCode?: string;
  category: 'warranty' | 'order' | 'technical';
  status: 'open' | 'answered';
  createdAt: string;
  message: string;
  reply?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  nationalCode?: string;
  clubPoints: number;
  tier: 'نقره‌ای' | 'طلایی' | 'پلاتینیوم';
  wishlistIds: string[];
  addresses: Address[];
  orders: Order[];
  tickets: SupportTicket[];
  notificationsEnabled: boolean;
}

export function formatToman(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `${safe.toLocaleString('fa-IR')} تومان`;
}

export function toPersianDigits(val: string | number): string {
  const map: Record<string, string> = {
    '0': '۰',
    '1': '۱',
    '2': '۲',
    '3': '۳',
    '4': '۴',
    '5': '۵',
    '6': '۶',
    '7': '۷',
    '8': '۸',
    '9': '۹',
  };
  return String(val).replace(/[0-9]/g, (d) => map[d] ?? d);
}

export function normalizeDigits(val: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return val
    .replace(/[۰-۹]/g, (d) => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)));
}

export function validateIranMobile(phone: string): boolean {
  const normalized = normalizeDigits(phone).trim();
  return /^09\d{9}$/.test(normalized);
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function calculateShippingCost(
  afterDiscount: number,
  shippingMethod: ShippingMethodId = 'express-ahvaz',
  freeShippingThreshold = 15_000_000
): number {
  if (afterDiscount <= 0) return 0;
  if (shippingMethod === 'pickup-ahvaz') return 0;
  if (shippingMethod === 'tipax') {
    return afterDiscount >= freeShippingThreshold ? 120_000 : 280_000;
  }
  return afterDiscount >= freeShippingThreshold ? 0 : 180_000;
}

export function calculateCartSummary(
  items: CartItem[],
  promoCode?: string,
  shippingMethod: ShippingMethodId = 'express-ahvaz'
): {
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  promoApplied: boolean;
  freeShippingThreshold: number;
} {
  const freeShippingThreshold = 15_000_000;
  const itemCount = items.reduce((acc, item) => acc + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce(
    (acc, item) => acc + Math.max(0, item.price) * Math.max(0, item.quantity),
    0
  );

  const normalizedPromo = (promoCode ?? '').trim().toUpperCase();
  const promoApplied = normalizedPromo === 'PAYDAR10' && subtotal > 0;
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shippingCost = calculateShippingCost(
    afterDiscount,
    shippingMethod,
    freeShippingThreshold
  );
  const total = afterDiscount + shippingCost;

  return {
    itemCount,
    subtotal,
    discount,
    shippingCost,
    total,
    promoApplied,
    freeShippingThreshold,
  };
}

export type PriceRangeFilter = 'all' | 'under-10m' | '10m-40m' | 'over-40m';

export function filterAndSortProducts(
  products: Product[],
  options: {
    category?: ProductCategory | 'all';
    brand?: string;
    brands?: string[];
    priceRange?: PriceRangeFilter;
    query?: string;
    sort?: SortOption;
    onlyInStock?: boolean;
  }
): Product[] {
  const {
    category = 'all',
    brand = 'all',
    brands = [],
    priceRange = 'all',
    query = '',
    sort = 'featured',
    onlyInStock = false,
  } = options;

  const q = normalizeDigits(query).trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (brands.length > 0) {
      if (!brands.includes(p.brand)) return false;
    } else if (brand !== 'all' && p.brand !== brand) {
      return false;
    }
    if (priceRange === 'under-10m' && p.price >= 10_000_000) return false;
    if (priceRange === '10m-40m' && (p.price < 10_000_000 || p.price > 40_000_000)) return false;
    if (priceRange === 'over-40m' && p.price <= 40_000_000) return false;
    if (onlyInStock && p.stock <= 0) return false;
    if (q) {
      const hay = normalizeDigits(
        `${p.name} ${p.brand} ${p.categoryLabel} ${p.shortDesc}`
      ).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (sort === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  } else {
    sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }

  return sorted;
}

export function calculateEarnedPoints(totalAmount: number): number {
  if (totalAmount <= 0) return 0;
  return Math.max(10, Math.floor(totalAmount / 1_000_000) * 15);
}

export function computeUserTier(points: number): UserProfile['tier'] {
  if (points >= 1200) return 'پلاتینیوم';
  if (points >= 450) return 'طلایی';
  return 'نقره‌ای';
}
