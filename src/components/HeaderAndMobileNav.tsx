import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  Filter,
  Grid2X2,
  HelpCircle,
  Home,
  Info,
  Layers,
  LayoutGrid,
  Loader2,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  Smartphone,
  User,
  Watch,
  Headphones,
  Zap,
  Shield,
  X,
  Instagram,
} from 'lucide-react';
import type { Product, ProductCategory, UserProfile } from '../utils/storeLogic';
import { formatToman, toPersianDigits } from '../utils/storeLogic';
import { PRODUCTS } from '../data/catalog';
import { STORE_INFO } from '../data/storeInfo';
import { storeApi } from '../utils/browserApi';
import { ProductVisual } from './ProductVisual';

export type AppPage =
  | 'home'
  | 'shop'
  | 'product'
  | 'articles'
  | 'article'
  | 'about'
  | 'contact'
  | 'faq'
  | 'cart'
  | 'checkout'
  | 'thank-you'
  | 'dashboard';

interface HeaderAndMobileNavProps {
  currentPage: AppPage;
  cartCount: number;
  user: UserProfile | null;
  searchQuery: string;
  mobileMenuOpen: boolean;
  shopFiltersOpen?: boolean;
  onToggleShopFilters?: () => void;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onToggleMobileMenu: (open: boolean) => void;
  onNavigate: (
    page: AppPage,
    opts?: { category?: ProductCategory | 'all'; productId?: string }
  ) => void;
  onOpenCart: () => void;
}

interface MegaCategoryConfig {
  id: ProductCategory | 'all';
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  groups: {
    heading: string;
    links: { label: string; category: ProductCategory | 'all'; productId?: string }[];
  }[];
  featuredProductId: string;
}

const MEGA_CATEGORIES: MegaCategoryConfig[] = [
  {
    id: 'all',
    label: 'همه محصولات فروشگاه',
    subtitle: 'مشاهده کامل ویترین پایدار',
    icon: <LayoutGrid className="w-4 h-4" />,
    featuredProductId: 'iphone-16-pro-gold',
    groups: [
      {
        heading: 'گوشی‌های پرچمدار و روز',
        links: [
          { label: 'آیفون ۱۶ پرو مکس تیتانیوم', category: 'phones', productId: 'iphone-16-pro-gold' },
          { label: 'گلکسی S25 اولترا مرواریدی', category: 'phones', productId: 'galaxy-s25-ultra-pearl' },
          { label: 'شیائومی ۱۵ اولترا لایکا', category: 'phones', productId: 'xiaomi-15-ultra-white' },
          { label: 'همه گوشی‌های رجیسترشده', category: 'phones' },
        ],
      },
      {
        heading: 'صدا، ساعت و شارژ اورجینال',
        links: [
          { label: 'هدفون و ایربادز حذف نویز', category: 'audio' },
          { label: 'ساعت هوشمند تیتانیوم', category: 'watches' },
          { label: 'استند مگ‌سیف و پاوربانک Qi2', category: 'chargers' },
          { label: 'قاب چرم طبیعی و محافظ لنز', category: 'cases' },
        ],
      },
    ],
  },
  {
    id: 'phones',
    label: 'گوشی هوشمند',
    subtitle: 'پرچمدار و دارای کد همتا',
    icon: <Smartphone className="w-4 h-4" />,
    featuredProductId: 'iphone-16-pro-gold',
    groups: [
      {
        heading: 'برندهای محبوب',
        links: [
          { label: 'گوشی‌های اپل (iPhone 16 Series)', category: 'phones', productId: 'iphone-16-pro-gold' },
          { label: 'گوشی‌های سامسونگ (Galaxy Ultra)', category: 'phones', productId: 'galaxy-s25-ultra-pearl' },
          { label: 'گوشی‌های شیائومی (Leica Edition)', category: 'phones', productId: 'xiaomi-15-ultra-white' },
        ],
      },
      {
        heading: 'انتخاب بر اساس ویژگی',
        links: [
          { label: 'بدنه تیتانیوم گرید ۵', category: 'phones' },
          { label: 'دوربین حرفه‌ای ۲۰۰ و ۴۸ مگاپیکسل', category: 'phones' },
          { label: 'ضمانت ۱۸ ماهه + رجیستری رسمی', category: 'phones' },
        ],
      },
    ],
  },
  {
    id: 'audio',
    label: 'هدفون و صدا',
    subtitle: 'ایربادز استودیویی و ANC',
    icon: <Headphones className="w-4 h-4" />,
    featuredProductId: 'paydar-buds-champagne',
    groups: [
      {
        heading: 'سری‌های صوتی بی‌سیم',
        links: [
          { label: 'ایربادز استودیو گلد آکوستیک پرو', category: 'audio', productId: 'paydar-buds-champagne' },
          { label: 'هدفون‌های حذف نویز تطبیقی (ANC)', category: 'audio' },
          { label: 'مدل‌های سازگار با شارژ بی‌سیم Qi', category: 'audio' },
        ],
      },
      {
        heading: 'کاربری تخصصی',
        links: [
          { label: 'مناسب مکالمه و جلسات کاری', category: 'audio' },
          { label: 'صدای استودیویی با کدک LDAC', category: 'audio' },
        ],
      },
    ],
  },
  {
    id: 'watches',
    label: 'ساعت هوشمند',
    subtitle: 'تیتانیوم، یاقوت کبود و سلامت',
    icon: <Watch className="w-4 h-4" />,
    featuredProductId: 'watch-titanium-gold',
    groups: [
      {
        heading: 'ساعت‌های هوشمند منتخب',
        links: [
          { label: 'ساعت تیتانیوم گلد سری ۹', category: 'watches', productId: 'watch-titanium-gold' },
          { label: 'سایزهای ۴۲ و ۴۶ میلی‌متر', category: 'watches', productId: 'watch-titanium-gold' },
        ],
      },
      {
        heading: 'امکانات و متریال',
        links: [
          { label: 'شیشه ضدخش Sapphire Crystal', category: 'watches' },
          { label: 'پایش ضربان قلب، ECG و اکسیژن خون', category: 'watches' },
          { label: 'مقاومت در برابر آب تا ۵۰ متر', category: 'watches' },
        ],
      },
    ],
  },
  {
    id: 'chargers',
    label: 'شارژر و مگ‌سیف',
    subtitle: 'استاندارد Qi2، GaN و پاوربانک',
    icon: <Zap className="w-4 h-4" />,
    featuredProductId: 'magsafe-gold-dock',
    groups: [
      {
        heading: 'تجهیزات شارژ اورجینال',
        links: [
          { label: 'استند شارژ مغناطیسی آلومینیوم گلد Qi2', category: 'chargers', productId: 'magsafe-gold-dock' },
          { label: 'آداپتور ۶۵ وات GaN سه‌پورت انکر', category: 'chargers', productId: 'anker-gan-65w-adapter' },
        ],
      },
      {
        heading: 'فناوری محافظت باتری',
        links: [
          { label: 'شارژ بی‌سیم ۱۵ واتی MagSafe / Qi2', category: 'chargers' },
          { label: 'شارژ سریع سیمی PD و کابل ۲۴۰ وات', category: 'chargers' },
        ],
      },
    ],
  },
  {
    id: 'powerbanks',
    label: 'پاوربانک همراه',
    subtitle: 'مغناطیسی Qi2 و پرظرفیت',
    icon: <BatteryCharging className="w-4 h-4" />,
    featuredProductId: 'gan-powerbank-10000-gold',
    groups: [
      {
        heading: 'پاوربانک‌های منتخب',
        links: [
          { label: 'پاوربانک مگ‌سیف اسلیم ۱۰ هزار میلی‌آمپر', category: 'powerbanks', productId: 'gan-powerbank-10000-gold' },
          { label: 'انکر ۷۳۷ ظرفیت ۲۴ هزار میلی‌آمپر ۱۴۰ وات', category: 'powerbanks', productId: 'anker-737-powercore-24000' },
        ],
      },
      {
        heading: 'کاربری روزمره و سفر',
        links: [
          { label: 'پاوربانک مگنتی فوق‌باریک بدون سیم', category: 'powerbanks' },
          { label: 'مدل‌های خروجی ۱۰۰ و ۱۴۰ وات لپ‌تاپ', category: 'powerbanks' },
        ],
      },
    ],
  },
  {
    id: 'cases',
    label: 'قاب چرم و محافظ',
    subtitle: 'چرم طبیعی و مگنت N52',
    icon: <Shield className="w-4 h-4" />,
    featuredProductId: 'luxury-leather-case-magsafe',
    groups: [
      {
        heading: 'محافظت لوکس و دقیق',
        links: [
          { label: 'قاب چرم طبیعی مگ‌سیف سری پایدار', category: 'cases', productId: 'luxury-leather-case-magsafe' },
          { label: 'قاب فیبر آرامید فوق‌سبک پیتاکا', category: 'cases', productId: 'pitaka-aramid-magsafe-case' },
        ],
      },
      {
        heading: 'سازگاری با مدل‌ها',
        links: [
          { label: 'آیفون ۱۶ پرو و پرو مکس', category: 'cases', productId: 'luxury-leather-case-magsafe' },
          { label: 'گلکسی S25 اولترا', category: 'cases', productId: 'spigen-ultra-hybrid-s25u' },
        ],
      },
    ],
  },
  {
    id: 'protectors',
    label: 'گلس و محافظ لنز',
    subtitle: 'ضدضربه، حریم شخصی و یاقوت',
    icon: <Layers className="w-4 h-4" />,
    featuredProductId: 'belkin-ultraglass2-privacy',
    groups: [
      {
        heading: 'محافظ نمایشگر و دوربین',
        links: [
          { label: 'گلس بلکین UltraGlass 2 حریم شخصی', category: 'protectors', productId: 'belkin-ultraglass2-privacy' },
          { label: 'محافظ لنز یاقوتی تیتانیوم', category: 'protectors', productId: 'sapphire-titanium-lens-rings' },
        ],
      },
      {
        heading: 'نصب آسان بدون حباب',
        links: [
          { label: 'گلس‌های همراه با قاب تراز اتوماتیک', category: 'protectors' },
          { label: 'محافظ آنتی‌رفلکت و مات گیمینگ', category: 'protectors' },
        ],
      },
    ],
  },
];

export const HeaderAndMobileNav: React.FC<HeaderAndMobileNavProps> = ({
  currentPage,
  cartCount,
  user,
  searchQuery,
  mobileMenuOpen,
  shopFiltersOpen = false,
  onToggleShopFilters,
  onSearchChange,
  onSearchSubmit,
  onToggleMobileMenu,
  onNavigate,
  onOpenCart,
}) => {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [megaHovered, setMegaHovered] = useState(false);
  const [megaPinned, setMegaPinned] = useState(false);
  const megaMenuOpen = megaPinned || megaHovered;
  const [activeMegaId, setActiveMegaId] = useState<ProductCategory | 'all'>('all');

  // AJAX Live Search states
  const [ajaxOpen, setAjaxOpen] = useState(false);
  const [ajaxLoading, setAjaxLoading] = useState(false);
  const [ajaxResults, setAjaxResults] = useState<Product[]>([]);
  const [ajaxTotal, setAjaxTotal] = useState(0);

  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const closeMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMegaPinned(false);
    setMegaHovered(false);
  };

  useEffect(() => {
    if (!mobileMenuOpen && !megaMenuOpen && !ajaxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onToggleMobileMenu(false);
        setMegaPinned(false);
        setMegaHovered(false);
        setAjaxOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen, megaMenuOpen, ajaxOpen, onToggleMobileMenu]);

  useEffect(() => {
    if (!megaMenuOpen && !ajaxOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMegaPinned(false);
        setMegaHovered(false);
        setAjaxOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [megaMenuOpen, ajaxOpen]);

  // Live AJAX Search Effect (no page reload, fetches /api/products/search?q=... as user types)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setAjaxResults([]);
      setAjaxTotal(0);
      setAjaxLoading(false);
      return;
    }

    const controller = new AbortController();
    setAjaxLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const data = await storeApi.searchProducts(trimmed, controller.signal);
        setAjaxResults(data.results);
        setAjaxTotal(data.total);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setAjaxResults([]);
        }
      } finally {
        setAjaxLoading(false);
      }
    }, 140);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const openMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setAjaxOpen(false);
    setMegaHovered(true);
  };

  const scheduleCloseMegaMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setMegaHovered(false);
    }, 150);
  };

  const togglePinMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (megaPinned) {
      closeMegaMenu();
    } else {
      setAjaxOpen(false);
      setMegaPinned(true);
    }
  };

  const activeMegaConfig = useMemo(
    () => MEGA_CATEGORIES.find((c) => c.id === activeMegaId) ?? MEGA_CATEGORIES[0],
    [activeMegaId]
  );

  const featuredMegaProduct: Product = useMemo(
    () => PRODUCTS.find((p) => p.id === activeMegaConfig.featuredProductId) ?? PRODUCTS[0],
    [activeMegaConfig]
  );

  const handleSearchSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setAjaxOpen(false);
    setMobileSearchOpen(false);
    closeMegaMenu();
    onSearchSubmit(searchQuery);
  };

  const handleSelectAjaxProduct = (productId: string) => {
    setAjaxOpen(false);
    setMobileSearchOpen(false);
    closeMegaMenu();
    onNavigate('product', { productId });
  };

  const handleMegaNavigate = (
    page: AppPage,
    opts?: { category?: ProductCategory | 'all'; productId?: string }
  ) => {
    closeMegaMenu();
    setAjaxOpen(false);
    onNavigate(page, opts);
  };

  const drawerCategories: {
    id: ProductCategory | 'all';
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'all', label: 'همه محصولات فروشگاه', icon: <Grid2X2 className="w-4 h-4" /> },
    { id: 'phones', label: 'گوشی‌های پرچمدار', icon: <Smartphone className="w-4 h-4" /> },
    { id: 'watches', label: 'ساعت هوشمند', icon: <Watch className="w-4 h-4" /> },
    { id: 'audio', label: 'هدفون و هندزفری', icon: <Headphones className="w-4 h-4" /> },
    { id: 'chargers', label: 'شارژر و مگ‌سیف', icon: <Zap className="w-4 h-4" /> },
    { id: 'powerbanks', label: 'پاوربانک همراه', icon: <BatteryCharging className="w-4 h-4" /> },
    { id: 'cases', label: 'قاب چرم و محافظ', icon: <Shield className="w-4 h-4" /> },
    { id: 'protectors', label: 'گلس و محافظ لنز', icon: <Layers className="w-4 h-4" /> },
  ];

  const renderAjaxResultsPanel = () => {
    if (!searchQuery.trim()) return null;
    return (
      <div
        role="region"
        aria-label="نتایج زنده جستجو"
        className="absolute inset-x-0 top-full mt-2 z-50 bg-white border border-[#EFECE6] rounded-2xl shadow-[0_20px_50px_-16px_rgba(24,24,27,0.18)] overflow-hidden animate-sheet-up"
      >
        {ajaxLoading ? (
          <div className="p-5 flex items-center justify-center gap-2 text-xs text-zinc-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#B88928]" />
            <span>در حال جستجوی زنده محصولات...</span>
          </div>
        ) : ajaxResults.length === 0 ? (
          <div className="p-5 text-center space-y-1">
            <p className="text-xs font-semibold text-zinc-800">
              محصولی با عبارت «{searchQuery}» یافت نشد.
            </p>
            <p className="text-[11px] text-zinc-500">
              نام مدل، برند (مثلاً اپل، سامسونگ، انکر) یا دسته را امتحان کنید.
            </p>
          </div>
        ) : (
          <div>
            <div className="px-4 py-2.5 bg-[#FAF8F4] border-b border-[#EFECE6] flex items-center justify-between text-[11px] text-zinc-500">
              <span>نتایج زنده جستجو</span>
              <span className="tabular-nums font-semibold text-[#755312]">
                {toPersianDigits(ajaxTotal)} محصول پیدا شد
              </span>
            </div>
            <ul className="divide-y divide-[#F4F0E8] max-h-[340px] overflow-y-auto">
              {ajaxResults.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectAjaxProduct(p.id)}
                    className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[#FAF8F4] transition-colors text-right cursor-pointer"
                  >
                    <span className="w-12 h-12 rounded-xl overflow-hidden bg-[#FAF8F4] border border-[#EFECE6] shrink-0">
                      <ProductVisual
                        visualType={p.visualType}
                        image={p.image}
                        alt={p.name}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs sm:text-sm font-semibold text-zinc-900 truncate">
                        {p.name}
                      </span>
                      <span className="block text-[11px] text-zinc-500 mt-0.5">
                        {p.categoryLabel} · {p.brand}
                      </span>
                    </span>
                    <span className="text-xs font-bold text-[#755312] tabular-nums shrink-0">
                      {formatToman(p.price)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setAjaxOpen(false);
                setMobileSearchOpen(false);
                onSearchSubmit(searchQuery);
              }}
              className="w-full py-3 px-4 bg-[#FAF8F4] hover:bg-[#F3E9D2]/60 border-t border-[#EFECE6] text-xs font-semibold text-[#755312] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>مشاهده همه نتایج در آرشیو فروشگاه</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-40 bg-white border-b border-[#EFECE6]">
        {/* Desktop Minimal Two-Row Header + Professional Full-Width Mega Menu */}
        <div className="hidden md:block relative">
          {/* Upper Row: Brand — Centered Live AJAX Search — Phone & Cart */}
          <div className="max-w-7xl mx-auto px-6 h-[72px] flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => handleMegaNavigate('home')}
              className="flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B88928] rounded-xl py-1"
            >
              <img
                src="assets/aistudio/Paydar-Mobile-Black-Gold_9f421cf0.webp"
                alt="موبایل پایدار - انتخاب مطمئن و ماندگار"
                className="h-11 lg:h-12 w-auto object-contain shrink-0"
              />
            </button>

            <form onSubmit={handleSearchSubmitForm} className="flex-1 max-w-md mx-auto relative">
              <label htmlFor="desktop-header-search" className="sr-only">
                جستجوی زنده در محصولات
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="desktop-header-search"
                  type="search"
                  autoComplete="off"
                  value={searchQuery}
                  onFocus={() => setAjaxOpen(true)}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setAjaxOpen(true);
                  }}
                  placeholder="جستجوی آنی در گوشی، ایربادز، ساعت هوشمند..."
                  className="w-full h-11 pr-10 pl-4 rounded-xl bg-[#F4F4F5] hover:bg-[#EFECE6]/70 focus:bg-white border border-transparent focus:border-[#B88928] text-sm text-zinc-900 placeholder:text-zinc-500 transition-colors focus:outline-none"
                />
              </div>

              {ajaxOpen && renderAjaxResultsPanel()}
            </form>

            <div className="flex items-center gap-4 shrink-0">
              <a
                href={`tel:${STORE_INFO.phoneLandlineRaw}`}
                className="flex items-center gap-2 text-xs font-medium text-zinc-700 hover:text-[#755312] whitespace-nowrap transition-colors"
              >
                <Phone className="w-4 h-4 text-[#B88928]" strokeWidth={1.9} />
                <span dir="ltr" className="tabular-nums">
                  {STORE_INFO.phoneLandlineDisplay}
                </span>
              </a>

              <span className="h-5 w-px bg-[#E8E1D3]" aria-hidden="true" />

              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`سبد خرید (${toPersianDigits(cartCount)} کالا)`}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-zinc-900 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentPage === 'cart' || currentPage === 'checkout' || currentPage === 'thank-you'
                    ? 'border-[#B88928] bg-[#FDFBF5]'
                    : 'border-[#EFECE6] bg-[#FAF8F4] hover:border-[#B88928]'
                }`}
              >
                <span className="text-right">
                  <span className="block font-semibold text-zinc-900">سبد خرید</span>
                  <span className="block text-[11px] text-[#755312] tabular-nums">
                    {cartCount > 0 ? `${toPersianDigits(cartCount)} کالا` : 'خالی'}
                  </span>
                </span>
                <span className="w-8 h-8 rounded-lg bg-white border border-[#EFECE6] flex items-center justify-center relative">
                  <ShoppingBag className="w-4 h-4 text-[#966D19]" strokeWidth={1.9} />
                </span>
              </button>
            </div>
          </div>

          {/* Lower Navigation Row with Mega Menu Trigger & Standalone Pages */}
          <div className="border-t border-[#F4F0E8]">
            <div className="max-w-7xl mx-auto px-6 h-12 flex items-center justify-between gap-6">
              <nav aria-label="منوی اصلی" className="flex items-center gap-6 lg:gap-7 text-xs sm:text-sm font-medium text-zinc-600">
                <div
                  onMouseEnter={openMegaMenu}
                  onMouseLeave={scheduleCloseMegaMenu}
                  className="relative h-12 flex items-center"
                >
                  <button
                    type="button"
                    aria-expanded={megaMenuOpen}
                    aria-controls="desktop-mega-menu"
                    onClick={togglePinMegaMenu}
                    className={`inline-flex items-center gap-2 py-2 pl-3 border-l border-[#EFECE6] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      megaMenuOpen
                        ? 'text-[#755312] font-semibold'
                        : 'text-zinc-900 hover:text-[#755312] font-semibold'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4 text-[#B88928]" strokeWidth={2} />
                    <span>دسته‌بندی محصولات</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${
                        megaMenuOpen ? 'rotate-180 text-[#966D19]' : ''
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('home')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'home' ? 'text-[#755312] font-semibold' : 'hover:text-zinc-900'
                  }`}
                >
                  خانه
                  {currentPage === 'home' && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B88928] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('shop')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'shop' || currentPage === 'product'
                      ? 'text-[#755312] font-semibold'
                      : 'hover:text-zinc-900'
                  }`}
                >
                  محصولات
                  {(currentPage === 'shop' || currentPage === 'product') && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B88928] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('articles')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'articles' || currentPage === 'article'
                      ? 'text-[#755312] font-semibold'
                      : 'hover:text-zinc-900'
                  }`}
                >
                  راهنما و مقالات
                  {(currentPage === 'articles' || currentPage === 'article') && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B88928] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('faq')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'faq' ? 'text-[#755312] font-semibold' : 'hover:text-zinc-900'
                  }`}
                >
                  سوالات متداول
                  {currentPage === 'faq' && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B88928] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('about')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'about' ? 'text-[#755312] font-semibold' : 'hover:text-zinc-900'
                  }`}
                >
                  درباره ما
                  {currentPage === 'about' && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B88928] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleMegaNavigate('contact')}
                  className={`relative py-3 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'contact' ? 'text-[#755312] font-semibold' : 'hover:text-zinc-900'
                  }`}
                >
                  تماس با ما
                  {currentPage === 'contact' && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B88928] rounded-full" />
                  )}
                </button>
              </nav>

              <button
                type="button"
                onClick={() => handleMegaNavigate('dashboard')}
                className={`inline-flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'dashboard'
                    ? 'text-[#755312] font-semibold'
                    : 'text-zinc-700 hover:text-[#755312]'
                }`}
              >
                <User className="w-4 h-4 text-[#B88928]" strokeWidth={1.9} />
                <span>{user ? `${user.name} · پنل کاربری` : 'ورود | ثبت‌نام'}</span>
              </button>
            </div>
          </div>

          {/* Professional Full-Width Minimal Mega Menu Panel */}
          {megaMenuOpen && (
            <div
              id="desktop-mega-menu"
              onMouseEnter={openMegaMenu}
              onMouseLeave={scheduleCloseMegaMenu}
              className="absolute inset-x-0 top-full z-50 px-6 animate-sheet-up"
            >
              <div className="max-w-7xl mx-auto bg-white border border-[#EFECE6] border-t-0 rounded-b-3xl shadow-[0_28px_64px_-22px_rgba(24,24,27,0.16)] overflow-hidden">
                <div className="grid grid-cols-12 min-h-[340px]">
                  <div className="col-span-3 bg-[#FAF8F4] border-l border-[#EFECE6] p-4 space-y-1">
                    <p className="px-3 pb-2 text-[11px] font-medium text-zinc-500">
                      دسته‌بندی‌های فروشگاه
                    </p>
                    {MEGA_CATEGORIES.map((cat) => {
                      const isActive = cat.id === activeMegaId;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onMouseEnter={() => setActiveMegaId(cat.id)}
                          onFocus={() => setActiveMegaId(cat.id)}
                          onClick={() => handleMegaNavigate('shop', { category: cat.id })}
                          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-right transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-white border border-[#E5DEC9] text-[#755312] shadow-2xs'
                              : 'border border-transparent text-zinc-700 hover:bg-white/70 hover:text-zinc-900'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                isActive
                                  ? 'bg-[#B88928] text-white'
                                  : 'bg-white border border-[#EFECE6] text-[#966D19]'
                              }`}
                            >
                              {cat.icon}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-xs font-bold truncate">{cat.label}</span>
                              <span className="block text-[10px] text-zinc-500 truncate mt-0.5">
                                {cat.subtitle}
                              </span>
                            </span>
                          </span>
                          <ChevronLeft
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isActive ? 'text-[#966D19]' : 'text-zinc-400'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="col-span-5 p-6 flex flex-col justify-between bg-white">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-[#F4F0E8] pb-3">
                        <div>
                          <h3 className="text-base font-extrabold text-zinc-900">
                            {activeMegaConfig.label}
                          </h3>
                          <p className="text-xs text-zinc-500 mt-0.5">{activeMegaConfig.subtitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleMegaNavigate('shop', { category: activeMegaConfig.id })
                          }
                          className="text-xs font-semibold text-[#755312] hover:text-[#966D19] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <span>مشاهده همه این دسته</span>
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        {activeMegaConfig.groups.map((group) => (
                          <div key={group.heading} className="space-y-2.5">
                            <p className="text-xs font-bold text-zinc-900">{group.heading}</p>
                            <ul className="space-y-2">
                              {group.links.map((item) => (
                                <li key={item.label}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (item.productId) {
                                        handleMegaNavigate('product', { productId: item.productId });
                                      } else {
                                        handleMegaNavigate('shop', { category: item.category });
                                      }
                                    }}
                                    className="text-xs text-zinc-600 hover:text-[#755312] transition-colors text-right flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <span className="w-1 h-1 rounded-full bg-[#C89D3C] shrink-0" />
                                    <span className="leading-relaxed">{item.label}</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#F4F0E8] flex items-center justify-between text-[11px] text-zinc-500">
                      <span>۱۸ ماه گارانتی مستقیم موبایل پایدار + کد رجیستری همتا</span>
                      <button
                        type="button"
                        onClick={() => handleMegaNavigate('shop', { category: 'all' })}
                        className="font-semibold text-zinc-800 hover:text-[#755312] cursor-pointer"
                      >
                        آرشیو کامل فروشگاه
                      </button>
                    </div>
                  </div>

                  <div className="col-span-4 p-6 bg-[#FDFBF6] border-r border-[#F4F0E8] flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold text-[#966D19]">
                        پیشنهاد برگزیده این دسته
                      </span>
                      <span className="text-[11px] text-zinc-500">{featuredMegaProduct.brand}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleMegaNavigate('product', { productId: featuredMegaProduct.id })
                      }
                      className="group flex-1 rounded-2xl bg-white border border-[#EFECE6] hover:border-[#B88928] p-4 flex flex-col justify-between text-right transition-colors cursor-pointer"
                    >
                      <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#FAF8F4]">
                        <ProductVisual
                          visualType={featuredMegaProduct.visualType}
                          image={featuredMegaProduct.image}
                          alt={featuredMegaProduct.name}
                          className="group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>

                      <div className="pt-3 space-y-1.5">
                        <p className="text-xs sm:text-sm font-bold text-zinc-900 group-hover:text-[#755312] line-clamp-1">
                          {featuredMegaProduct.name}
                        </p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs font-bold text-zinc-900 tabular-nums">
                            {formatToman(featuredMegaProduct.price)}
                          </span>
                          <span className="text-[11px] font-semibold text-[#755312] inline-flex items-center gap-1">
                            <span>مشاهده</span>
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile App Top Bar (52px high — compact thumb-ergonomic header) */}
        <div className="flex md:hidden items-center justify-between px-3 h-[52px]">
          <button
            type="button"
            onClick={() => onToggleMobileMenu(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'بستن منوی موبایل' : 'باز کردن منوی موبایل'}
            aria-expanded={mobileMenuOpen}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-zinc-800 hover:bg-[#FAF8F4] active:scale-95 transition-transform cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleMegaNavigate('home')}
            className="flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B88928] rounded-lg"
          >
            <img
              src="assets/aistudio/Paydar-Mobile-Black-Gold_9f421cf0.webp"
              alt="موبایل پایدار"
              className="h-8 sm:h-9 w-auto object-contain shrink-0"
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setAjaxOpen(true);
            }}
            aria-label="جستجو در فروشگاه"
            aria-expanded={mobileSearchOpen}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-zinc-800 hover:bg-[#FAF8F4] active:scale-95 transition-transform cursor-pointer"
          >
            {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Inline AJAX Search Strip */}
        {mobileSearchOpen && (
          <form
            onSubmit={handleSearchSubmitForm}
            className="md:hidden px-3 pb-3 pt-1 bg-white border-t border-[#F4F0E8] animate-sheet-up relative"
          >
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                autoComplete="off"
                value={searchQuery}
                onFocus={() => setAjaxOpen(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setAjaxOpen(true);
                }}
                placeholder="جستجوی آنی گوشی یا لوازم جانبی..."
                className="w-full h-11 pr-9 pl-20 rounded-xl bg-[#F4F4F5] border border-[#E8E1D3] text-sm text-zinc-900 focus:outline-none focus:border-[#B88928]"
              />
              <button
                type="submit"
                className="absolute left-1.5 top-1/2 -translate-y-1/2 h-8 px-3 rounded-lg bg-zinc-900 text-white text-xs font-medium"
              >
                جستجو
              </button>
            </div>

            {ajaxOpen && renderAjaxResultsPanel()}
          </form>
        )}
      </header>

      {/* Animated Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="منوی ناوبری موبایل"
        >
          <div
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-xs transition-opacity"
            onClick={() => onToggleMobileMenu(false)}
          />

          <div className="relative w-[84%] max-w-[330px] h-full bg-white border-l border-[#E8E1D3] shadow-2xl flex flex-col justify-between overflow-y-auto animate-drawer-rtl">
            <div>
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFECE6] bg-white">
                <div className="flex items-center">
                  <img
                    src="assets/aistudio/Paydar-Mobile-Black-Gold_9f421cf0.webp"
                    alt="موبایل پایدار"
                    className="h-9 w-auto object-contain"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMobileMenu(false)}
                  aria-label="بستن منو"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-zinc-600 hover:bg-[#FAF8F4]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('dashboard');
                    onToggleMobileMenu(false);
                  }}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF8F4] border border-[#EFECE6] hover:border-[#B88928] transition-colors text-right"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white border border-[#E8E1D3] text-[#966D19] flex items-center justify-center">
                      <User className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">
                        {user ? user.name : 'ورود / ثبت‌نام'}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {user
                          ? `سطح ${user.tier} · ${toPersianDigits(user.clubPoints)} امتیاز`
                          : 'دسترسی به سفارش‌ها و پنل کاربری'}
                      </p>
                    </div>
                  </div>
                  <ChevronLeft className="w-4 h-4 text-zinc-400" />
                </button>
              </div>

              <div className="px-4 pb-4">
                <p className="px-2 pb-2 text-xs font-medium text-zinc-500">دسته‌بندی محصولات</p>
                <div className="space-y-1">
                  {drawerCategories.map((cat, idx) => (
                    <button
                      key={cat.id}
                      type="button"
                      style={{ animationDelay: `${idx * 40}ms` }}
                      onClick={() => {
                        onNavigate('shop', { category: cat.id });
                        onToggleMobileMenu(false);
                      }}
                      className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#FAF8F4] hover:text-[#755312] transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[#FAF8F4] border border-[#EFECE6] text-[#966D19] flex items-center justify-center">
                          {cat.icon}
                        </span>
                        {cat.label}
                      </span>
                      <ChevronLeft className="w-4 h-4 text-zinc-400" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#EFECE6] space-y-1">
                <button
                  type="button"
                  style={{ animationDelay: '250ms' }}
                  onClick={() => {
                    onNavigate('articles');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#FAF8F4]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#FAF8F4] border border-[#EFECE6] text-[#966D19] flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    خواندنی‌ها و راهنمای خرید
                  </span>
                  <ChevronLeft className="w-4 h-4 text-zinc-400" />
                </button>

                <button
                  type="button"
                  style={{ animationDelay: '285ms' }}
                  onClick={() => {
                    onNavigate('about');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#FAF8F4]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#FAF8F4] border border-[#EFECE6] text-[#966D19] flex items-center justify-center">
                      <Info className="w-4 h-4" />
                    </span>
                    درباره موبایل پایدار
                  </span>
                  <ChevronLeft className="w-4 h-4 text-zinc-400" />
                </button>

                <button
                  type="button"
                  style={{ animationDelay: '320ms' }}
                  onClick={() => {
                    onNavigate('faq');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#FAF8F4]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#FAF8F4] border border-[#EFECE6] text-[#966D19] flex items-center justify-center">
                      <HelpCircle className="w-4 h-4" />
                    </span>
                    سوالات متداول
                  </span>
                  <ChevronLeft className="w-4 h-4 text-zinc-400" />
                </button>

                <button
                  type="button"
                  style={{ animationDelay: '355ms' }}
                  onClick={() => {
                    onNavigate('contact');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#FAF8F4]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#FAF8F4] border border-[#EFECE6] text-[#966D19] flex items-center justify-center">
                      <Phone className="w-4 h-4" />
                    </span>
                    تماس با ما
                  </span>
                  <ChevronLeft className="w-4 h-4 text-zinc-400" />
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-[#EFECE6] bg-[#FAF8F4] space-y-2">
              <a
                href={`tel:${STORE_INFO.phoneLandlineRaw}`}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-white border border-[#E8E1D3] text-[#755312] text-sm font-semibold"
              >
                <Phone className="w-4 h-4" />
                <span>مشاوره خرید: <span dir="ltr">{STORE_INFO.phoneLandlineDisplay}</span></span>
              </a>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[40px] flex items-center justify-center gap-2 rounded-xl bg-white border border-[#EFECE6] text-zinc-700 hover:text-[#755312] text-xs font-semibold"
              >
                <Instagram className="w-4 h-4 text-[#B88928]" />
                <span>اینستاگرام فروشگاه: <span dir="ltr">{STORE_INFO.instagramHandle}</span></span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom App Navigation Bar (Mobile Thumb Zone — 60px high) */}
      <nav
        aria-label="نوار پایین اپلیکیشن"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EFECE6] pb-safe"
      >
        <div
          className={`grid ${
            currentPage === 'shop' ? 'grid-cols-5' : 'grid-cols-4'
          } h-[60px] items-center`}
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentPage === 'home' ? 'text-[#966D19]' : 'text-zinc-500'
            }`}
          >
            <Home className="w-5 h-5" strokeWidth={currentPage === 'home' ? 2.25 : 1.75} />
            <span className="text-[11px] font-medium whitespace-nowrap">خانه</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentPage === 'shop' || currentPage === 'product'
                ? 'text-[#966D19]'
                : 'text-zinc-500'
            }`}
          >
            <Grid2X2
              className="w-5 h-5"
              strokeWidth={currentPage === 'shop' || currentPage === 'product' ? 2.25 : 1.75}
            />
            <span className="text-[11px] font-medium whitespace-nowrap">فروشگاه</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`سبد خرید (${toPersianDigits(cartCount)} کالا)`}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer relative transition-colors ${
              currentPage === 'cart' || currentPage === 'checkout' || currentPage === 'thank-you'
                ? 'text-[#966D19]'
                : 'text-zinc-700'
            }`}
          >
            <span className="relative flex items-center justify-center">
              <ShoppingBag
                className="w-5 h-5 text-[#966D19]"
                strokeWidth={
                  currentPage === 'cart' || currentPage === 'checkout' || currentPage === 'thank-you'
                    ? 2.25
                    : 1.9
                }
              />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -left-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B88928] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {toPersianDigits(cartCount)}
                </span>
              )}
            </span>
            <span className="text-[11px] font-semibold text-[#755312] whitespace-nowrap">سبد خرید</span>
          </button>

          {currentPage === 'shop' && (
            <button
              type="button"
              onClick={onToggleShopFilters}
              aria-expanded={shopFiltersOpen}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                shopFiltersOpen ? 'text-[#966D19]' : 'text-zinc-600'
              }`}
            >
              <Filter className="w-5 h-5" strokeWidth={shopFiltersOpen ? 2.25 : 1.75} />
              <span className="text-[11px] font-medium whitespace-nowrap">فیلتر</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentPage === 'dashboard' ? 'text-[#966D19]' : 'text-zinc-500'
            }`}
          >
            <User className="w-5 h-5" strokeWidth={currentPage === 'dashboard' ? 2.25 : 1.75} />
            <span className="text-[11px] font-medium whitespace-nowrap">
              {user ? 'پنل من' : 'ورود'}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};
