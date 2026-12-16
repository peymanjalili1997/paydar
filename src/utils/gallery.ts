import type { Product, ProductCategory } from './storeLogic';
import { resolveAssetPath } from './assetPath';

export interface ProductGallerySlide {
  id: string;
  image: string;
  visualType: Product['visualType'];
  caption: string;
}

const CATEGORY_GALLERY_EXTRAS: Record<
  ProductCategory,
  { image: string; caption: string }[]
> = {
  phones: [
    {
      image: 'src/assets/images/product_phone_titanium_1797448089530.jpg',
      caption: 'نمای فریم و بدنه تیتانیوم',
    },
    {
      image: 'src/assets/images/product_phone_pro_1797435283446.jpg',
      caption: 'نمای سه‌چشمه دوربین و ماژول پشت',
    },
    {
      image: 'src/assets/images/hero_flagship_gold_1797435243641.jpg',
      caption: 'نمای زاویه استودیویی نمایشگر و لبه‌ها',
    },
    {
      image: 'src/assets/images/product_case_leather_1797448085555.jpg',
      caption: 'سازگاری با قاب چرم و حلقه مگ‌سیف',
    },
  ],
  watches: [
    {
      image: 'src/assets/images/product_watch_gold_1797435283443.jpg',
      caption: 'نمای صفحه و بند لوکس تیتانیوم',
    },
    {
      image: 'src/assets/images/product_charger_magsafe_1797435285097.jpg',
      caption: 'سازگاری با استند شارژ رومیزی',
    },
    {
      image: 'src/assets/images/article_tech_editorial_1797435285750.jpg',
      caption: 'ست هماهنگ در اکوسیستم روزمره',
    },
  ],
  audio: [
    {
      image: 'src/assets/images/product_earbuds_gold_1797435281337.jpg',
      caption: 'نمای کیس شارژ و جزئیات آکوستیک',
    },
    {
      image: 'src/assets/images/product_headphone_overear_1797448086949.jpg',
      caption: 'طراحی ارگونومیک و رنگ‌بندی شامپاینی',
    },
    {
      image: 'src/assets/images/product_charger_magsafe_1797435285097.jpg',
      caption: 'پشتیبانی از شارژ بی‌سیم استاندارد Qi2',
    },
  ],
  chargers: [
    {
      image: 'src/assets/images/product_charger_magsafe_1797435285097.jpg',
      caption: 'نمای استند و زاویه قرارگیری گوشی',
    },
    {
      image: 'src/assets/images/product_adapter_gan_1797448088096.jpg',
      caption: 'آداپتور GaN با کنترل حرارت هوشمند',
    },
    {
      image: 'src/assets/images/product_powerbank_slim_1797448087638.jpg',
      caption: 'اکوسیستم کامل شارژ همراه و رومیزی',
    },
  ],
  powerbanks: [
    {
      image: 'src/assets/images/product_powerbank_slim_1797448087638.jpg',
      caption: 'نمای ضخامت باریک و چسبندگی مگ‌سیف',
    },
    {
      image: 'src/assets/images/product_adapter_gan_1797448088096.jpg',
      caption: 'شارژ پرسرعت ورودی با آداپتور USB-C PD',
    },
    {
      image: 'src/assets/images/product_charger_magsafe_1797435285097.jpg',
      caption: 'هماهنگی کامل با پایه‌های Qi2',
    },
  ],
  cases: [
    {
      image: 'src/assets/images/product_case_leather_1797448085555.jpg',
      caption: 'بافت چرم و برش دقیق دکمه‌ها',
    },
    {
      image: 'src/assets/images/product_phone_pro_1797435283446.jpg',
      caption: 'نحوه نشستن دقیق روی فریم گوشی',
    },
    {
      image: 'src/assets/images/product_charger_magsafe_1797435285097.jpg',
      caption: 'چسبندگی قوی روی استند مگ‌سیف',
    },
  ],
  protectors: [
    {
      image: 'src/assets/images/product_screen_protector_1797448087008.jpg',
      caption: 'اجزای پک کامل و فریم نصب آسان',
    },
    {
      image: 'src/assets/images/product_phone_titanium_1797448089530.jpg',
      caption: 'پوشش لبه تا لبه روی نمایشگر و لنز',
    },
    {
      image: 'src/assets/images/product_case_leather_1797448085555.jpg',
      caption: 'سازگار با انواع قاب بدون بلند شدن لبه',
    },
  ],
};

export function buildProductGallery(product: Product): ProductGallerySlide[] {
  const slides: ProductGallerySlide[] = [
    {
      id: `${product.id}-main`,
      image: resolveAssetPath(product.image),
      visualType: product.visualType,
      caption: `${product.name} — نمای اصلی`,
    },
  ];

  const seenImages = new Set<string>();
  if (product.visualType === 'image' && product.image) {
    seenImages.add(resolveAssetPath(product.image));
  }

  const extras = CATEGORY_GALLERY_EXTRAS[product.category] ?? [];
  for (let i = 0; i < extras.length && slides.length < 4; i += 1) {
    const candidate = resolveAssetPath(extras[i].image);
    if (!seenImages.has(candidate)) {
      seenImages.add(candidate);
      slides.push({
        id: `${product.id}-extra-${i + 1}`,
        image: candidate,
        visualType: 'image',
        caption: extras[i].caption,
      });
    }
  }

  return slides;
}
