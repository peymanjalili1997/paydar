import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSummary,
  calculateEarnedPoints,
  computeUserTier,
  filterAndSortProducts,
  normalizeDigits,
  validateEmail,
  validateIranMobile,
  type CartItem,
  type Product,
} from './storeLogic';
import { resolveAssetPath } from './assetPath';
import { createLocalStoreClient, type StorageLike } from './browserApi';
import { buildProductGallery } from './gallery';

const sampleProducts: Product[] = [
  {
    id: 'p1',
    slug: 'iphone-16-pro-titanium',
    name: 'آیفون ۱۶ پرو تیتانیوم صحرایی',
    brand: 'اپل',
    category: 'phones',
    categoryLabel: 'گوشی هوشمند',
    price: 92_500_000,
    warranty: 'گارانتی ۱۸ ماهه پایدار',
    stock: 7,
    rating: 4.9,
    reviewCount: 42,
    image: '/src/assets/images/product_phone_pro_1797435283446.jpg',
    visualType: 'image',
    shortDesc: 'بدنه تیتانیوم گرید ۵ با چیپ A18 Pro',
    description: 'توضیحات',
    highlights: ['چیپ A18 Pro'],
    colors: [{ name: 'طلایی صحرایی', hex: '#D4B483' }],
    specs: [{ label: 'تراشه', value: 'A18 Pro' }],
    featured: true,
  },
  {
    id: 'p2',
    slug: 'airpods-gold-edition',
    name: 'هدفون بی‌سیم آکوستیک پرو',
    brand: 'اپل',
    category: 'audio',
    categoryLabel: 'هدفون و صدا',
    price: 12_800_000,
    warranty: 'گارانتی ۱۲ ماهه',
    stock: 0,
    rating: 4.7,
    reviewCount: 19,
    image: '/src/assets/images/product_earbuds_gold_1797435281337.jpg',
    visualType: 'image',
    shortDesc: 'حذف نویز فعال نسل جدید',
    description: 'توضیحات',
    highlights: ['ANC فعال'],
    colors: [{ name: 'سفید مرواریدی', hex: '#F3EFE6' }],
    specs: [{ label: 'شارژدهی', value: '۳۰ ساعت' }],
    featured: false,
  },
  {
    id: 'p3',
    slug: 'magsafe-gold-stand',
    name: 'استند شارژ مغناطیسی مگ‌سیف',
    brand: 'انکر',
    category: 'chargers',
    categoryLabel: 'شارژر و مگ‌سیف',
    price: 4_600_000,
    warranty: 'گارانتی ۱۸ ماهه',
    stock: 14,
    rating: 4.8,
    reviewCount: 31,
    image: '/src/assets/images/product_charger_magsafe_1797435285097.jpg',
    visualType: 'image',
    shortDesc: 'شارژ سریع ۱۵ واتی Qi2',
    description: 'توضیحات',
    highlights: ['استاندارد Qi2'],
    colors: [{ name: 'شامپاینی', hex: '#C8A96A' }],
    specs: [{ label: 'توان خروجی', value: '۱۵ وات' }],
    featured: true,
  },
];

test('normalizeDigits converts Persian and Arabic numerals to ASCII', () => {
  assert.equal(normalizeDigits('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(normalizeDigits('٠٩١٢٣٤٥٦٧٨٩'), '09123456789');
});

test('validateIranMobile accepts standard 09xxxxxxxxx in Persian or ASCII', () => {
  assert.equal(validateIranMobile('09123456789'), true);
  assert.equal(validateIranMobile('۰۹۳۵۱۲۳۴۵۶۷'), true);
  assert.equal(validateIranMobile('091234'), false);
  assert.equal(validateIranMobile('08123456789'), false);
});

test('validateEmail validates standard emails', () => {
  assert.equal(validateEmail('ali@paydarmobile.ir'), true);
  assert.equal(validateEmail('invalid-email'), false);
});

test('calculateCartSummary computes subtotal, promo discount, and free shipping threshold', () => {
  const smallCart: CartItem[] = [
    {
      productId: 'p3',
      name: 'استند شارژ',
      price: 4_600_000,
      image: '',
      visualType: 'image',
      colorName: 'طلایی',
      quantity: 2,
    },
  ];
  const smallSummary = calculateCartSummary(smallCart);
  assert.equal(smallSummary.itemCount, 2);
  assert.equal(smallSummary.subtotal, 9_200_000);
  assert.equal(smallSummary.shippingCost, 180_000);
  assert.equal(smallSummary.total, 9_380_000);

  const promoSummary = calculateCartSummary(smallCart, 'paydar10');
  assert.equal(promoSummary.promoApplied, true);
  assert.equal(promoSummary.discount, 920_000);
  assert.equal(promoSummary.total, 8_460_000);

  const flagshipCart: CartItem[] = [
    {
      productId: 'p1',
      name: 'آیفون ۱۶ پرو',
      price: 92_500_000,
      image: '',
      visualType: 'image',
      colorName: 'طلایی',
      quantity: 1,
    },
  ];
  const flagshipSummary = calculateCartSummary(flagshipCart);
  assert.equal(flagshipSummary.shippingCost, 0);
  assert.equal(flagshipSummary.total, 92_500_000);

  const pickupSmall = calculateCartSummary(smallCart, '', 'pickup-ahvaz');
  assert.equal(pickupSmall.shippingCost, 0);
  assert.equal(pickupSmall.total, 9_200_000);

  const tipaxSmall = calculateCartSummary(smallCart, '', 'tipax');
  assert.equal(tipaxSmall.shippingCost, 280_000);
  assert.equal(tipaxSmall.total, 9_480_000);

  const tipaxFlagship = calculateCartSummary(flagshipCart, '', 'tipax');
  assert.equal(tipaxFlagship.shippingCost, 120_000);
  assert.equal(tipaxFlagship.total, 92_620_000);
});

test('filterAndSortProducts filters by category, stock, query and sorts by price', () => {
  const phonesOnly = filterAndSortProducts(sampleProducts, { category: 'phones' });
  assert.equal(phonesOnly.length, 1);
  assert.equal(phonesOnly[0].id, 'p1');

  const inStockAsc = filterAndSortProducts(sampleProducts, {
    onlyInStock: true,
    sort: 'price-asc',
  });
  assert.deepEqual(
    inStockAsc.map((p) => p.id),
    ['p3', 'p1']
  );

  const searchAnker = filterAndSortProducts(sampleProducts, { query: 'انکر' });
  assert.equal(searchAnker.length, 1);
  assert.equal(searchAnker[0].id, 'p3');

  const multiBrandUnder10m = filterAndSortProducts(sampleProducts, {
    brands: ['اپل', 'انکر'],
    priceRange: 'under-10m',
  });
  assert.equal(multiBrandUnder10m.length, 1);
  assert.equal(multiBrandUnder10m[0].id, 'p3');
});

test('loyalty points and tier computation behave deterministically', () => {
  assert.equal(calculateEarnedPoints(20_000_000), 300);
  assert.equal(computeUserTier(100), 'نقره‌ای');
  assert.equal(computeUserTier(500), 'طلایی');
  assert.equal(computeUserTier(1500), 'پلاتینیوم');
});

test('resolveAssetPath strips leading slash for local subpath hosting', () => {
  assert.equal(
    resolveAssetPath('/src/assets/images/product_phone_pro_1797435283446.jpg'),
    'src/assets/images/product_phone_pro_1797435283446.jpg'
  );
  assert.equal(
    resolveAssetPath('/assets/aistudio/Paydar-Mobile-Black-Gold_9f421cf0.webp'),
    'assets/aistudio/Paydar-Mobile-Black-Gold_9f421cf0.webp'
  );
  assert.equal(
    resolveAssetPath('assets/aistudio/Paydar-Mobile-Black-Gold_9f421cf0.webp'),
    'assets/aistudio/Paydar-Mobile-Black-Gold_9f421cf0.webp'
  );
});

test('createLocalStoreClient persists auth, orders, reviews, comments, search and contact in browser storage', () => {
  const store = new Map<string, string>();
  const mockStorage: StorageLike = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => {
      store.delete(k);
    },
  };

  const client = createLocalStoreClient(mockStorage);

  const demo = client.demoLogin();
  assert.ok(demo.token);
  assert.equal(demo.user?.name, 'نیما شکیبا');

  const registered = client.register({
    name: 'مهرداد رضایی',
    phone: '۰۹۱۶۱۲۳۴۵۶۷',
    email: 'mehrdad@example.com',
    password: 'secret123',
  });
  assert.ok(registered.token);
  assert.equal(registered.user?.phone, '09161234567');

  const freshClientAfterReload = createLocalStoreClient(mockStorage);
  assert.equal(freshClientAfterReload.getMe(registered.token!)?.email, 'mehrdad@example.com');

  const reviewRes = freshClientAfterReload.submitReview(
    registered.token!,
    'iphone-16-pro-gold',
    { author: 'مهرداد', rating: 5, comment: 'کیفیت بسته بندی و پلمپ اصلی عالی بود.' }
  );
  assert.ok(reviewRes.reviews && reviewRes.reviews.length >= 1);
  assert.equal(reviewRes.reviews[0].verified, true);

  const commentRes = freshClientAfterReload.submitArticleComment(
    registered.token!,
    'art-flagship-guide-2026',
    { author: 'مهرداد', comment: 'مقاله بسیار کامل و کاربردی بود.' }
  );
  assert.ok(commentRes.comments && commentRes.comments[0].author === 'مهرداد');

  const orderRes = freshClientAfterReload.placeOrder(registered.token!, {
    items: [
      {
        productId: 'iphone-16-pro-gold',
        name: 'آیفون ۱۶ پرو مکس',
        price: 94_800_000,
        image: 'src/assets/images/product_phone_pro_1797435283446.jpg',
        visualType: 'image',
        colorName: 'تیتانیوم صحرایی',
        quantity: 1,
      },
    ],
    promoCode: '',
    paymentMethod: 'online',
    shippingMethod: 'express-ahvaz',
    deliveryDateLabel: 'امروز',
    deliveryTimeSlot: 'عصر',
    address: {
      recipient: 'مهرداد رضایی',
      phone: '09161234567',
      city: 'اهواز',
      street: 'کیانپارس، خیابان ۲ غربی',
    },
  });
  assert.ok(orderRes.order?.code.startsWith('PM-1405-'));
  assert.ok((orderRes.user?.orders.length ?? 0) === 1);

  const searchRes = freshClientAfterReload.searchProducts('آیفون');
  assert.ok(searchRes.total >= 1);

  const contactRes = freshClientAfterReload.submitContactMessage({
    name: 'سارا',
    phone: '09169998877',
    subject: 'استعلام عمده',
    message: 'سلام، برای خرید عمده تماس می‌گیرم.',
  });
  assert.ok(contactRes.id?.startsWith('cnt_'));
});

test('buildProductGallery builds deduplicated multi-image slides starting with main product visual', () => {
  const slides = buildProductGallery(sampleProducts[0]);
  assert.equal(slides.length, 4);
  assert.equal(slides[0].image, 'src/assets/images/product_phone_pro_1797435283446.jpg');
  const uniqueImages = new Set(slides.map((s) => s.image));
  assert.equal(uniqueImages.size, slides.length);
});


