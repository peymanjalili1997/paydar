import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Headphones,
  Heart,
  LayoutGrid,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Headset,
  Truck,
  Battery,
  Camera,
  Instagram,
  ExternalLink,
  BadgePercent,
} from 'lucide-react';
import type { Article, Product, ProductCategory } from '../utils/storeLogic';
import { formatToman, toPersianDigits } from '../utils/storeLogic';
import { HERO_IMAGE } from '../data/catalog';
import { STORE_INFO } from '../data/storeInfo';
import { ArticleVisual, ProductVisual } from './ProductVisual';
import type { AppPage } from './HeaderAndMobileNav';

interface HomeViewProps {
  products: Product[];
  articles: Article[];
  wishlistIds: string[];
  onNavigate: (
    page: AppPage,
    opts?: { category?: ProductCategory | 'all'; productId?: string; articleId?: string }
  ) => void;
  onQuickAdd: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const HERO_SLIDES = [
  {
    id: 'slide-iphone-16',
    kicker: 'عرضه مستقیم در فروشگاه موبایل پایدار',
    title: 'آیفون ۱۶ پرو مکس تیتانیوم',
    subtitle: 'قدرت پردازش A18 Pro، فریم تیتانیوم صحرایی و ۱۸ ماه ضمانت رسمی',
    specs: [
      { icon: Smartphone, label: '۶.۹ اینچ LTPO' },
      { icon: Camera, label: '۴۸ مگاپیکسل' },
      { icon: Cpu, label: 'A18 Pro' },
      { icon: Battery, label: '۴۶۸۵mAh' },
    ],
    cta: 'مشاهده و خرید',
    targetPage: 'product' as const,
    targetProductId: 'iphone-16-pro-gold',
    image: HERO_IMAGE,
    alt: 'آیفون ۱۶ پرو مکس تیتانیوم طلایی در موبایل پایدار',
  },
  {
    id: 'slide-s25-ultra',
    kicker: 'پرچمدار هوشمند سامسونگ با قلم S-Pen',
    title: 'گلکسی S25 اولترا مرواریدی',
    subtitle: 'نمایشگر ضدبازتاب Gorilla Armor و دوربین ۲۰۰ مگاپیکسلی با کد همتا',
    specs: [
      { icon: Smartphone, label: '۶.۸ اینچ AMOLED' },
      { icon: Camera, label: '۲۰۰ مگاپیکسل' },
      { icon: Cpu, label: 'Snapdragon Elite' },
      { icon: Battery, label: '۵۰۰۰mAh' },
    ],
    cta: 'بررسی پرچمدار',
    targetPage: 'product' as const,
    targetProductId: 'galaxy-s25-ultra-pearl',
    image: 'src/assets/images/product_phone_pro_1797435283446.jpg',
    alt: 'گوشی پرچمدار گلکسی S25 اولترا سفید مرواریدی',
  },
  {
    id: 'slide-ecosystem-gold',
    kicker: 'اکوسیستم صوتی و پوشیدنی اورجینال',
    title: 'ساعت تیتانیوم و استودیو صوتی',
    subtitle: 'حذف نویز تطبیقی، شیشه یاقوت کبود و شارژرهای سریع استاندارد Qi2',
    specs: [
      { icon: Headphones, label: 'حذف نویز ۴۸dB' },
      { icon: ShieldCheck, label: 'یاقوت ضدخش' },
      { icon: Cpu, label: 'بلوتوث ۵.۴' },
      { icon: Battery, label: '۷۲ ساعت شارژ' },
    ],
    cta: 'مشاهده لوازم جانبی',
    targetPage: 'shop' as const,
    targetCategory: 'audio' as ProductCategory,
    image: 'src/assets/images/product_watch_gold_1797435283443.jpg',
    alt: 'ساعت هوشمند تیتانیوم طلایی موبایل پایدار',
  },
];

const FAQ_ITEMS = [
  {
    q: 'زمان ارسال سفارش‌ها در موبایل پایدار چقدر است؟',
    a: 'سفارش‌های ثبت‌شده در اهواز طی ۲ ساعت کاری توسط پیک اختصاصی با بیمه کامل تحویل داده می‌شوند. سفارش‌های سایر شهرها حداکثر ظرف ۱ تا ۲ روز کاری از طریق پست پیشتاز یا تیپاکس ارسال می‌گردند.',
  },
  {
    q: 'هزینه ارسال چقدر محاسبه می‌شود؟',
    a: 'برای تمامی سفارش‌های بالای ۱۰ میلیون تومان ارسال به سراسر کشور کاملاً رایگان است. برای مرسوله‌های زیر این مبلغ، تعرفه ثابت پست ویژه در مرحله تسویه نمایش داده می‌شود.',
  },
  {
    q: 'از چه روش‌هایی می‌توانم پرداخت خود را انجام دهم؟',
    a: 'امکان پرداخت آنلاین امن از طریق درگاه بانکی شاپرک و همچنین پرداخت در محل (برای شهر اهواز) هنگام تحویل مرسوله و تطبیق شماره سریال کالا فراهم است.',
  },
  {
    q: 'وضعیت سفارش و کد رهگیری را از کجا پیگیری کنم؟',
    a: 'پس از ثبت سفارش، کد پیگیری و وضعیت لحظه‌ای بسته‌بندی و ارسال در بخش «سفارش‌های من» داخل پنل کاربری قابل مشاهده و پیگیری است.',
  },
  {
    q: 'ضمانت اصالت، کد همتا و گارانتی ۱۸ ماهه چگونه ارائه می‌شود؟',
    a: 'کلیه گوشی‌های هوشمند به‌صورت پلمپ اصلی شرکتی همراه با کارت گارانتی ۱۸ ماهه موبایل پایدار و کد فعال‌سازی شفاف در سامانه همتا به نام خریدار ارائه می‌گردند.',
  },
];

interface ProductShelfProps {
  id?: string;
  title: string;
  subtitle: string;
  items: Product[];
  wishlistIds: string[];
  badgeMode?: 'discount' | 'default';
  featuredSaleMode?: boolean;
  onViewAll: () => void;
  onNavigate: HomeViewProps['onNavigate'];
  onQuickAdd: HomeViewProps['onQuickAdd'];
  onToggleWishlist: HomeViewProps['onToggleWishlist'];
}

const ProductShelf: React.FC<ProductShelfProps> = ({
  id,
  title,
  subtitle,
  items,
  wishlistIds,
  badgeMode = 'default',
  featuredSaleMode = false,
  onViewAll,
  onNavigate,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const stripRef = useRef<HTMLDivElement>(null);

  const scrollStrip = (direction: 'next' | 'prev') => {
    const el = stripRef.current;
    if (!el) return;
    const step = el.clientWidth * 0.72;
    el.scrollBy({
      left: direction === 'next' ? -step : step,
      behavior: 'smooth',
    });
  };

  if (items.length === 0) return null;

  const content = (
    <>
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <h2
            className={`text-lg sm:text-xl font-bold ${
              featuredSaleMode ? 'text-white' : 'text-zinc-900'
            }`}
          >
            {title}
          </h2>
          <p
            className={`text-xs sm:text-sm mt-1 ${
              featuredSaleMode ? 'text-[#F8EBD0]' : 'text-zinc-500'
            }`}
          >
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onViewAll}
            className={`hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              featuredSaleMode
                ? 'border-white/25 bg-white/10 hover:bg-white/20 text-white'
                : 'border-[#E5E0D5] bg-white hover:border-[#B88928] text-zinc-700 hover:text-[#755312]'
            }`}
          >
            <span>مشاهده همه</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => scrollStrip('prev')}
            aria-label={`${title} - قبلی`}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              featuredSaleMode
                ? 'border-white/25 bg-white hover:bg-[#FDFBF5] text-zinc-800'
                : 'border-[#E5E0D5] bg-white hover:border-[#B88928] text-zinc-700'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollStrip('next')}
            aria-label={`${title} - بعدی`}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              featuredSaleMode
                ? 'border-white/25 bg-white hover:bg-[#FDFBF5] text-zinc-800'
                : 'border-[#E5E0D5] bg-white hover:border-[#B88928] text-zinc-700'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={stripRef}
        className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-1"
      >
        {featuredSaleMode && (
          <div className="relative overflow-hidden w-[185px] sm:w-[205px] lg:w-[calc((100%-64px)/5)] shrink-0 rounded-2xl bg-gradient-to-b from-[#634007] via-[#563605] to-[#442A03] border border-[#E6C882]/40 p-5 flex flex-col items-center justify-between text-center shadow-inner">
            <div className="space-y-2 pt-2">
              <p className="text-xl sm:text-2xl font-extrabold leading-tight tracking-tight text-white">
                فروش ویژه
                <br />
                امروز
              </p>
              <span className="inline-block text-xs font-semibold text-[#FCE7B2]">
                تا ۱۰٪ تخفیف واقعی
              </span>
            </div>

            <div className="my-4 relative flex items-center justify-center">
              <span className="w-24 h-24 rounded-full bg-[#7A510D] border border-[#E6C882]/55 flex flex-col items-center justify-center shadow-sm">
                <BadgePercent className="w-11 h-11 text-[#FCE7B2]" strokeWidth={1.75} />
                <span className="text-[11px] font-bold text-white mt-0.5 tabular-nums">
                  ٪ تخفیف
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={onViewAll}
              className="w-full h-10 rounded-xl bg-white hover:bg-[#FAF8F4] text-[#523404] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <span>مشاهده همه</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {items.map((product) => {
          const isWish = wishlistIds.includes(product.id);
          const discountPercent =
            product.originalPrice && product.originalPrice > product.price
              ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
              : 0;

          return (
            <article
              key={product.id}
              className={`group w-[210px] sm:w-[230px] lg:w-[calc((100%-64px)/5)] shrink-0 flex flex-col ${
                featuredSaleMode
                  ? 'rounded-2xl bg-white p-2.5 border border-white/60 shadow-sm'
                  : ''
              }`}
            >
              {/* Crisp Square White Product Frame */}
              <div
                className={`relative aspect-square rounded-2xl bg-white overflow-hidden ${
                  featuredSaleMode
                    ? 'p-1'
                    : 'border border-[#EFECE6] group-hover:border-[#D4B475] transition-colors p-2.5'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onNavigate('product', { productId: product.id })}
                  className="w-full h-full rounded-xl overflow-hidden block cursor-pointer bg-[#FAF8F4]"
                  aria-label={`مشاهده ${product.name}`}
                >
                  <ProductVisual
                    visualType={product.visualType}
                    image={product.image}
                    alt={product.name}
                    className="group-hover:scale-[1.04] transition-transform duration-300"
                  />
                </button>

                {discountPercent > 0 && (badgeMode === 'discount' || discountPercent >= 5) && (
                  <span className="absolute top-4 right-4 px-2 py-0.5 rounded-md bg-zinc-900 text-[#DFC27D] text-[10px] font-bold tabular-nums pointer-events-none">
                    {toPersianDigits(discountPercent)}٪ تخفیف
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={
                    isWish
                      ? `حذف ${product.name} از علاقه‌مندی‌ها`
                      : `افزودن ${product.name} به علاقه‌مندی‌ها`
                  }
                  className={`absolute top-4 left-4 w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    isWish
                      ? 'bg-[#B88928] border-[#B88928] text-white'
                      : 'bg-white/90 border-[#EFECE6] text-zinc-500 hover:text-[#966D19]'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" fill={isWish ? 'currentColor' : 'none'} />
                </button>
              </div>

              {/* Unboxed Minimal Product Copy */}
              <div className="pt-3 flex-1 flex flex-col justify-between gap-2.5 px-0.5">
                <div>
                  <p className="text-[11px] text-zinc-500 truncate">
                    {product.categoryLabel} · {product.brand}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('product', { productId: product.id })}
                    className="mt-1 text-right block w-full cursor-pointer"
                  >
                    <h3 className="text-xs sm:text-[13px] font-semibold text-zinc-900 group-hover:text-[#755312] transition-colors line-clamp-2 leading-snug min-h-[36px]">
                      {product.name}
                    </h3>
                  </button>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs sm:text-sm font-bold text-zinc-900 tabular-nums">
                      {formatToman(product.price)}
                    </p>
                    {product.originalPrice && (
                      <p className="text-[11px] text-zinc-400 line-through tabular-nums">
                        {toPersianDigits(product.originalPrice.toLocaleString('en-US'))}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onQuickAdd(product)}
                    disabled={product.stock <= 0}
                    className="w-full h-9 rounded-xl border border-[#E5DEC9] bg-white hover:bg-[#B88928] hover:text-white hover:border-[#B88928] text-[#755312] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>افزودن به سبد</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );

  if (featuredSaleMode) {
    return (
      <section id={id} className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="rounded-3xl bg-gradient-to-l from-[#7A530D] via-[#A97B1E] to-[#694508] p-4 sm:p-6 shadow-[0_20px_44px_-22px_rgba(105,69,8,0.55)]">
          {content}
        </div>
      </section>
    );
  }

  return (
    <section id={id} className="max-w-7xl mx-auto px-4 md:px-6">
      {content}
    </section>
  );
};

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  articles,
  wishlistIds,
  onNavigate,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroDirection, setHeroDirection] = useState<'next' | 'prev'>('next');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const goToSlide = (nextIdx: number, direction: 'next' | 'prev') => {
    setHeroDirection(direction);
    setHeroIndex((nextIdx + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroDirection('next');
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[heroIndex];

  const specialOfferProducts = products.filter(
    (p) => Boolean(p.originalPrice && p.originalPrice > p.price)
  );
  const newestProducts = [...products]
    .sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)))
    .slice(0, 12);
  const phoneProducts = products.filter((p) => p.category === 'phones');
  const accessoryProducts = products
    .filter(
      (p) =>
        p.category === 'watches' ||
        p.category === 'audio' ||
        p.category === 'cases' ||
        p.category === 'protectors'
    )
    .slice(0, 12);
  const chargerProducts = products.filter(
    (p) => p.category === 'chargers' || p.category === 'powerbanks'
  ).slice(0, 12);

  const categoryTiles: {
    id: ProductCategory;
    title: string;
    subtitle: string;
    visualType: Product['visualType'];
    image: string;
  }[] = [
    {
      id: 'watches',
      title: 'ساعت هوشمند',
      subtitle: 'Watch Titanium',
      visualType: 'image',
      image: 'src/assets/images/product_watch_gold_1797435283443.jpg',
    },
    {
      id: 'audio',
      title: 'هدفون و صدا',
      subtitle: 'Studio ANC',
      visualType: 'image',
      image: 'src/assets/images/product_headphone_overear_1797448086949.jpg',
    },
    {
      id: 'chargers',
      title: 'شارژر و مگ‌سیف',
      subtitle: 'Qi2 & GaN',
      visualType: 'image',
      image: 'src/assets/images/product_charger_magsafe_1797435285097.jpg',
    },
    {
      id: 'cases',
      title: 'قاب و محافظ',
      subtitle: 'Paydar Leather',
      visualType: 'image',
      image: 'src/assets/images/product_case_leather_1797448085555.jpg',
    },
  ];

  const trustMarkers = [
    {
      icon: <Truck className="w-5 h-5 text-[#966D19]" strokeWidth={1.75} />,
      title: 'ارسال سریع و ایمن',
      desc: 'ارسال به سراسر کشور در کوتاه‌ترین زمان با بیمه کامل',
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#966D19]" strokeWidth={1.75} />,
      title: 'پرداخت مطمئن',
      desc: 'پرداخت آنلاین امن شاپرک و امکان پرداخت در محل اهواز',
    },
    {
      icon: <BadgeCheck className="w-5 h-5 text-[#966D19]" strokeWidth={1.75} />,
      title: 'تضمین کیفیت و اصالت',
      desc: '۱۸ ماه گارانتی مستقیم موبایل پایدار و رجیستری رسمی',
    },
    {
      icon: <Headset className="w-5 h-5 text-[#966D19]" strokeWidth={1.75} />,
      title: 'پشتیبانی تخصصی',
      desc: 'مشاوره خرید و پیگیری سفارش در پنل کاربری',
    },
  ];

  const circularCategories: {
    id: ProductCategory | 'all';
    label: string;
    image?: string;
    icon?: React.ReactNode;
  }[] = [
    {
      id: 'phones',
      label: 'گوشی هوشمند',
      image: 'src/assets/images/product_phone_titanium_1797448089530.jpg',
    },
    {
      id: 'watches',
      label: 'ساعت هوشمند',
      image: 'src/assets/images/product_watch_gold_1797435283443.jpg',
    },
    {
      id: 'audio',
      label: 'هدفون و صدا',
      image: 'src/assets/images/product_headphone_overear_1797448086949.jpg',
    },
    {
      id: 'chargers',
      label: 'شارژر و مگ‌سیف',
      image: 'src/assets/images/product_charger_magsafe_1797435285097.jpg',
    },
    {
      id: 'powerbanks',
      label: 'پاوربانک همراه',
      image: 'src/assets/images/product_powerbank_slim_1797448087638.jpg',
    },
    {
      id: 'cases',
      label: 'قاب و کاور',
      image: 'src/assets/images/product_case_leather_1797448085555.jpg',
    },
    {
      id: 'protectors',
      label: 'گلس و محافظ',
      image: 'src/assets/images/product_screen_protector_1797448087008.jpg',
    },
    {
      id: 'all',
      label: 'همه دسته‌ها',
      icon: <LayoutGrid className="w-6 h-6 sm:w-7 sm:h-7 text-[#966D19]" strokeWidth={1.6} />,
    },
  ];

  return (
    <div className="space-y-12 md:space-y-16 pb-10">
      {/* Section 1: Wide Panoramic Rounded Hero Carousel with seamless full-container gradient & calm transition */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 pt-5 md:pt-6">
        <div className="relative rounded-3xl overflow-hidden border border-[#EFECE6] bg-[#FAF8F3]">
          {/* Desktop seamless photo layer (58% left) covered smoothly past its right edge by a hero-level gradient */}
          <div className="hidden lg:block absolute inset-y-0 left-0 w-[58%] z-0 overflow-hidden bg-[#FAF8F3]">
            <img
              key={`hero-img-desktop-${currentSlide.id}`}
              src={currentSlide.image}
              alt={currentSlide.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover animate-hero-visual"
            />
          </div>

          {/* Unclipped full-height gradient veil bridging right text surface seamlessly into the left photo */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-y-0 right-0 w-[64%] z-[1] pointer-events-none bg-gradient-to-l from-[#FAF8F3] from-[68%] via-[#FAF8F3]/75 via-[84%] to-transparent"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center min-h-[340px] md:h-[385px]">
            {/* Text & Spec Strip Column */}
            <div
              key={`hero-text-${currentSlide.id}`}
              className={`lg:col-span-6 p-6 sm:p-9 lg:pr-12 lg:pl-6 flex flex-col justify-center space-y-4 ${
                heroDirection === 'next' ? 'animate-hero-text-next' : 'animate-hero-text-prev'
              }`}
            >
              <p className="text-xs font-medium text-[#966D19]">{currentSlide.kicker}</p>

              <h1 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-zinc-900 leading-tight text-balance">
                {currentSlide.title}
              </h1>

              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-md">
                {currentSlide.subtitle}
              </p>

              {/* Clean Minimal Spec Strip */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-zinc-700">
                {currentSlide.specs.map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <span key={spec.label} className="inline-flex items-center gap-1.5 font-medium">
                      <Icon className="w-3.5 h-3.5 text-[#B88928]" strokeWidth={1.9} />
                      <span>{spec.label}</span>
                    </span>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (currentSlide.targetPage === 'product' && currentSlide.targetProductId) {
                      onNavigate('product', { productId: currentSlide.targetProductId });
                    } else {
                      onNavigate('shop', { category: currentSlide.targetCategory ?? 'all' });
                    }
                  }}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{currentSlide.cta}</span>
                  <ArrowLeft className="w-4 h-4 text-[#DFC27D]" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/85 hover:bg-white border border-[#E5DEC9] text-zinc-800 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  همه محصولات
                </button>
              </div>
            </div>

            {/* Mobile/Tablet Visual Column (Desktop uses unclipped hero-level image + gradient above) */}
            <div className="lg:hidden h-[220px] sm:h-[260px] relative overflow-hidden bg-[#FAF8F3]">
              <img
                key={`hero-img-mobile-${currentSlide.id}`}
                src={currentSlide.image}
                alt={currentSlide.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-hero-visual"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 -top-px h-10 bg-gradient-to-b from-[#FAF8F3] to-transparent pointer-events-none"
              />
            </div>
          </div>

          {/* Carousel Controls: Prev/Next & Bottom Dots */}
          <button
            type="button"
            onClick={() => goToSlide(heroIndex - 1, 'prev')}
            aria-label="اسلاید قبلی"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white border border-[#E8E1D3] text-zinc-700 items-center justify-center shadow-xs transition-colors cursor-pointer z-10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => goToSlide(heroIndex + 1, 'next')}
            aria-label="اسلاید بعدی"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white border border-[#E8E1D3] text-zinc-700 items-center justify-center shadow-xs transition-colors cursor-pointer z-10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur-xs border border-[#EFECE6] z-10"
            role="tablist"
            aria-label="انتخاب اسلاید"
          >
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === heroIndex}
                aria-label={`اسلاید ${toPersianDigits(idx + 1)}`}
                onClick={() => goToSlide(idx, idx >= heroIndex ? 'next' : 'prev')}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === heroIndex ? 'w-5 bg-[#B88928]' : 'w-2 bg-zinc-300 hover:bg-zinc-400'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Circular Clickable Category Boxes Directly Below Hero (8 per row on desktop, 3.5 visible horizontal scroll on mobile) */}
      <section aria-label="دسته‌بندی‌های سریع محصولات" className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-2 md:grid md:grid-cols-8 md:gap-3 lg:gap-4 md:overflow-visible">
          {circularCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onNavigate('shop', { category: cat.id })}
              className="group w-[calc((100%-36px)/3.5)] shrink-0 md:w-auto flex flex-col items-center gap-2 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B88928] rounded-2xl py-1"
            >
              <span className="w-[74px] h-[74px] sm:w-20 sm:h-20 lg:w-[88px] lg:h-[88px] rounded-full bg-white border border-[#EFECE6] group-hover:border-[#B88928] group-hover:shadow-[0_12px_28px_-14px_rgba(184,137,40,0.45)] p-1.5 transition-all flex items-center justify-center">
                <span className="w-full h-full rounded-full overflow-hidden bg-[#FAF8F4] flex items-center justify-center">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                      {cat.icon}
                    </span>
                  )}
                </span>
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-zinc-800 group-hover:text-[#755312] transition-colors whitespace-nowrap">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Special Offers Showcase (Discounted Products) Directly Below Categories */}
      <ProductShelf
        id="home-special-offers"
        title="فروش ویژه"
        subtitle="محصولات منتخب با تخفیف استثنایی و قیمت رقابتی"
        items={specialOfferProducts}
        wishlistIds={wishlistIds}
        badgeMode="discount"
        featuredSaleMode
        onViewAll={() => onNavigate('shop')}
        onNavigate={onNavigate}
        onQuickAdd={onQuickAdd}
        onToggleWishlist={onToggleWishlist}
      />

      {/* Newest Products Showcase Directly After Special Offers */}
      <ProductShelf
        id="home-newest-products"
        title="جدیدترین محصولات"
        subtitle="کالکشن تازه برای به‌روزترین انتخاب‌ها"
        items={newestProducts}
        wishlistIds={wishlistIds}
        onViewAll={() => onNavigate('shop')}
        onNavigate={onNavigate}
        onQuickAdd={onQuickAdd}
        onToggleWishlist={onToggleWishlist}
      />

      {/* 2-Column Wide Banners (پرچمداران تیتانیوم + اکوسیستم لوازم جانبی) */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('shop', { category: 'phones' })}
            className="group relative h-[165px] sm:h-[195px] rounded-2xl overflow-hidden border border-[#EFECE6] bg-gradient-to-l from-[#FAF6EB] via-[#FDFBF6] to-[#F3E9D2] text-right flex items-center justify-between cursor-pointer hover:border-[#C89D3C] transition-colors"
          >
            <div className="p-6 sm:p-8 space-y-1.5 z-10 max-w-[62%]">
              <h3 className="text-lg sm:text-2xl font-extrabold text-zinc-900 group-hover:text-[#755312] transition-colors">
                پرچمداران تیتانیوم
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600">
                آیفون ۱۶ پرو مکس، گلکسی S25 و سری اولترا
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#966D19] pt-2">
                <span>مشاهده گوشی‌ها</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="w-[42%] h-full overflow-hidden">
              <img
                src="src/assets/images/product_phone_pro_1797435283446.jpg"
                alt="گوشی‌های پرچمدار تیتانیوم"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('shop', { category: 'chargers' })}
            className="group relative h-[165px] sm:h-[195px] rounded-2xl overflow-hidden border border-[#EFECE6] bg-gradient-to-l from-[#FFFFFF] via-[#FAF8F4] to-[#F5EFE2] text-right flex items-center justify-between cursor-pointer hover:border-[#C89D3C] transition-colors"
          >
            <div className="p-6 sm:p-8 space-y-1.5 z-10 max-w-[62%]">
              <h3 className="text-lg sm:text-2xl font-extrabold text-zinc-900 group-hover:text-[#755312] transition-colors">
                اکوسیستم لوازم جانبی
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600">
                استند شارژ Qi2، پاوربانک و تجهیزات اورجینال
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#966D19] pt-2">
                <span>مشاهده لوازم جانبی</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="w-[42%] h-full overflow-hidden">
              <img
                src="src/assets/images/product_charger_magsafe_1797435285097.jpg"
                alt="لوازم جانبی شارژر و مگ‌سیف"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </button>
        </div>
      </section>

      {/* Phones Showcase Directly Below 2-Column Flagship Banners */}
      <ProductShelf
        id="home-phones-showcase"
        title="گوشی‌های هوشمند"
        subtitle="منتخب پرچمداران اپل، سامسونگ و شیائومی با رجیستری رسمی همتا"
        items={phoneProducts}
        wishlistIds={wishlistIds}
        onViewAll={() => onNavigate('shop', { category: 'phones' })}
        onNavigate={onNavigate}
        onQuickAdd={onQuickAdd}
        onToggleWishlist={onToggleWishlist}
      />

      {/* 4-Column Accessory Category Tiles */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categoryTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => onNavigate('shop', { category: tile.id })}
              className="group rounded-2xl border border-[#EFECE6] bg-[#FAF8F4] hover:border-[#C89D3C] overflow-hidden text-right transition-all cursor-pointer flex flex-col justify-between h-[195px] sm:h-[215px]"
            >
              <div className="p-4 pb-2 flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-zinc-900 group-hover:text-[#755312] transition-colors">
                    {tile.title}
                  </h3>
                  <p className="text-[11px] text-zinc-500 mt-0.5" dir="ltr">
                    {tile.subtitle}
                  </p>
                </div>
                <ChevronLeft className="w-4 h-4 text-zinc-400 group-hover:text-[#966D19] shrink-0 mt-1" />
              </div>

              <div className="flex-1 w-full overflow-hidden px-3 pb-3">
                <div className="w-full h-full rounded-xl overflow-hidden bg-white border border-[#EFECE6]">
                  <ProductVisual
                    visualType={tile.visualType}
                    image={tile.image}
                    alt={tile.title}
                    className="group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Accessories Showcase Directly Below 4-Column Category Tiles */}
      <ProductShelf
        id="home-accessories-showcase"
        title="اکسسوری و گجت‌های همراه"
        subtitle="ساعت‌های تیتانیومی، ایربادز حذف نویز و قاب‌های مگ‌سیف اورجینال"
        items={accessoryProducts}
        wishlistIds={wishlistIds}
        onViewAll={() => onNavigate('shop', { category: 'watches' })}
        onNavigate={onNavigate}
        onQuickAdd={onQuickAdd}
        onToggleWishlist={onToggleWishlist}
      />

      {/* Full-Width Minimal Special Offer Banner */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="rounded-2xl border border-[#E5DEC9] bg-gradient-to-l from-[#FFFFFF] via-[#FAF6EB] to-[#F3E9D2] p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#966D19]">پیشنهاد ویژه مشتریان موبایل پایدار</p>
            <h3 className="text-base sm:text-xl font-extrabold text-zinc-900">
              ۱۰٪ تخفیف خرید آنلاین با کد <span dir="ltr" className="text-[#755312]">PAYDAR10</span> و ارسال رایگان بالای ۱۵ میلیون
            </h3>
            <p className="text-xs text-zinc-600">
              قابل اعمال روی تمامی گوشی‌های هوشمند، ساعت‌های تیتانیومی و لوازم جانبی اورجینال در سبد خرید.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="min-h-[42px] px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>خرید با تخفیف ویژه</span>
            <ArrowLeft className="w-4 h-4 text-[#DFC27D]" />
          </button>
        </div>
      </section>

      {/* Chargers & MagSafe Showcase Directly Below Special Customer Offer Banner */}
      <ProductShelf
        id="home-chargers-showcase"
        title="شارژر و مگ‌سیف"
        subtitle="استندهای بی‌سیم Qi2، آداپتورهای GaN و پاوربانک‌های اسلیم اورجینال"
        items={chargerProducts}
        wishlistIds={wishlistIds}
        onViewAll={() => onNavigate('shop', { category: 'chargers' })}
        onNavigate={onNavigate}
        onQuickAdd={onQuickAdd}
        onToggleWishlist={onToggleWishlist}
      />

      {/* 2 Curated Ecosystem Banners */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('shop', { category: 'watches' })}
            className="group h-[145px] sm:h-[160px] rounded-2xl overflow-hidden border border-[#EFECE6] bg-white hover:border-[#C89D3C] text-right flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="p-5 sm:p-7 space-y-1 max-w-[62%]">
              <p className="text-[11px] font-semibold text-[#966D19]">سری پوشیدنی سلامت</p>
              <h3 className="text-base sm:text-lg font-extrabold text-zinc-900 group-hover:text-[#755312]">
                ساعت‌های تیتانیومی گلد و بند یاقوت
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 pt-1">
                <span>مشاهده ساعت‌ها</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="w-[38%] h-full overflow-hidden bg-[#FAF8F4]">
              <img
                src="src/assets/images/product_watch_gold_1797435283443.jpg"
                alt="ساعت هوشمند تیتانیوم"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('shop', { category: 'audio' })}
            className="group h-[145px] sm:h-[160px] rounded-2xl overflow-hidden border border-[#EFECE6] bg-white hover:border-[#C89D3C] text-right flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="p-5 sm:p-7 space-y-1 max-w-[62%]">
              <p className="text-[11px] font-semibold text-[#966D19]">صدای استودیویی خالص</p>
              <h3 className="text-base sm:text-lg font-extrabold text-zinc-900 group-hover:text-[#755312]">
                ایربادز آکوستیک با حذف نویز تطبیقی
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 pt-1">
                <span>مشاهده تجهیزات صدا</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="w-[38%] h-full overflow-hidden bg-[#FAF8F4]">
              <img
                src="src/assets/images/product_earbuds_gold_1797435281337.jpg"
                alt="ایربادز آکوستیک پرو"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </button>
        </div>
      </section>

      {/* Section 4: Readings & Editorial Articles (خواندنی‌ها) */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900">خواندنی‌ها</h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">تازه‌ترین مطالب منتشر شده</p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('articles')}
            className="h-10 px-4 rounded-xl border border-[#E5E0D5] bg-white hover:border-[#B88928] text-xs font-medium text-zinc-700 hover:text-[#755312] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>مشاهده همه</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {articles.slice(0, 4).map((article) => (
            <article
              key={article.id}
              className="group rounded-2xl bg-white border border-[#EFECE6] hover:border-[#D4B475] overflow-hidden transition-colors flex flex-col"
            >
              <button
                type="button"
                onClick={() => onNavigate('article', { articleId: article.id })}
                className="aspect-[16/10] bg-[#FAF8F4] overflow-hidden block w-full cursor-pointer"
              >
                <ArticleVisual
                  article={article}
                  className="group-hover:scale-[1.03] transition-transform duration-300"
                />
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[11px] text-zinc-500">
                    {article.category} · {article.publishedAt}
                  </p>

                  <button
                    type="button"
                    onClick={() => onNavigate('article', { articleId: article.id })}
                    className="mt-1.5 text-right block w-full cursor-pointer"
                  >
                    <h3 className="text-sm font-bold text-zinc-900 group-hover:text-[#755312] transition-colors leading-snug line-clamp-2">
                      {article.title}
                    </h3>
                  </button>

                  <p className="text-xs text-zinc-500 mt-2 line-clamp-2 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#F4F0E8] flex items-center justify-between text-[11px] text-zinc-500">
                  <span className="tabular-nums">
                    {toPersianDigits(article.readMinutes)} دقیقه مطالعه
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('article', { articleId: article.id })}
                    className="font-semibold text-[#755312] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>مطالعه</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 5: Minimal FAQ Accordion */}
      <section id="faq-section" className="max-w-7xl mx-auto px-4 md:px-6 scroll-mt-24">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900">سوالات متداول</h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              پاسخ شفاف به پرسش‌های پرتکرار درباره ارسال، گارانتی و پرداخت
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('faq')}
            className="h-10 px-4 rounded-xl border border-[#E5E0D5] bg-white hover:border-[#B88928] text-xs font-medium text-zinc-700 hover:text-[#755312] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>همه پرسش‌ها</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-[#EFECE6] bg-white overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full min-h-[54px] px-5 py-3.5 flex items-center justify-between gap-4 text-right text-sm font-semibold text-zinc-900 hover:bg-[#FAF8F4]/70 transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#966D19] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-zinc-600 leading-relaxed border-t border-[#F4F0E8]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Instagram @paydar_store Follow Banner */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="rounded-3xl border border-[#EAD5DF] bg-gradient-to-l from-[#FBF2DC] via-[#FDF3F6] to-[#F5EEFA] shadow-[0_14px_34px_-20px_rgba(180,74,110,0.22)] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <span className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#DDA948] via-[#D95B7E] to-[#984EC2] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-6px_rgba(217,91,126,0.45)] ring-2 ring-white/80">
              <Instagram className="w-6 h-6" />
            </span>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-zinc-900">
                  اینستاگرام رسمی موبایل پایدار
                </h2>
                <span
                  dir="ltr"
                  className="text-xs font-bold text-[#9B3B66] bg-white/90 border border-[#ECD3DE] px-2.5 py-0.5 rounded-lg"
                >
                  {STORE_INFO.instagramHandle}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                استوری‌های به‌روزرسانی قیمت لحظه‌ای، آنباکسینگ پرچمداران و موجودی روز شعبه اهواز (عرضه تکی و عمده با ارسال سراسری)
              </p>
            </div>
          </div>

          <a
            href={STORE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-l from-[#8A6212] via-[#A33D62] to-[#7A388C] hover:brightness-105 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all shadow-sm"
          >
            <span>مشاهده صفحه اینستاگرام</span>
            <ExternalLink className="w-4 h-4 text-[#F6DF9F]" />
          </a>
        </div>
      </section>

      {/* Section 6: Minimal 4-Column Trust Icons */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-[#EFECE6]">
          {trustMarkers.map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center text-center p-4 rounded-2xl bg-white"
            >
              <span className="w-12 h-12 rounded-2xl bg-[#FAF8F4] border border-[#EEDEB7] flex items-center justify-center mb-3">
                {item.icon}
              </span>
              <p className="text-sm font-bold text-zinc-900">{item.title}</p>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed max-w-[220px]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
