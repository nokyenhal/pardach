# فاز 1 - ویزارد سفارش‌گیری کامل

## 🎯 اهداف فاز 1

این فاز شامل پیاده‌سازی کامل سیستم سفارش‌گیری با قابلیت‌های زیر است:

- ✅ **ویزارد 4 مرحله‌ای** کامل: ست/آیتم → فایل/طرح → اندازه‌ها → پیش‌نمایش
- ✅ **ایجاد سفارش Draft** در IndexedDB با status='DRAFT'
- ✅ **صفحات سفارش‌ها** و جزئیات کامل
- ✅ **اعتبارسنجی فرم‌ها** (RHF + Zod)
- ✅ **تولید thumbnail محلی** و محدودیت حجم/فرمت
- ✅ **پیش‌نمایش گرافیکی** (Canvas/SVG)
- ✅ **نوتیف محلی** (Toast)
- ✅ **دسترس‌پذیری موبایل** کامل

## 🚀 نحوه اجرا

### نصب وابستگی‌ها
```bash
cd frontend
npm install
```

### اجرای پروژه
```bash
npm start
```

### اجرای تست‌ها
```bash
# تست‌های واحد
npm test

# تست‌های e2e
npm run test:e2e

# تست‌های e2e با UI
npm run test:e2e:ui
```

## 📱 ویژگی‌های کلیدی

### 1. ویزارد سفارش‌گیری
- **مرحله 1**: انتخاب ست و تعداد
- **مرحله 2**: آپلود فایل‌های طراحی
- **مرحله 3**: وارد کردن اندازه‌ها
- **مرحله 4**: پیش‌نمایش و تأیید نهایی

### 2. مدیریت فایل‌ها
- آپلود فایل‌های PNG, JPG, SVG, PDF
- تولید thumbnail خودکار (128px, 512px)
- محدودیت حجم: 10MB
- محدودیت ابعاد: 1200×1200px
- جلوگیری از تکرار با checksum

### 3. پیش‌نمایش گرافیکی
- ترکیب طرح روی mockup لباس
- پشتیبانی از Canvas و SVG
- تنظیم مقیاس و موقعیت
- دانلود پیش‌نمایش

### 4. اعتبارسنجی هوشمند
- اعتبارسنجی فایل‌ها (حجم، فرمت، ابعاد)
- اعتبارسنجی فرم‌ها (Zod + RHF)
- پیام‌های خطای فارسی
- اعتبارسنجی اندازه‌های داینامیک

## 🏗️ ساختار پروژه

```
src/
├── domain/
│   ├── orders/
│   │   ├── new/
│   │   │   ├── StepSet.tsx           # انتخاب ست
│   │   │   ├── StepDesign.tsx        # آپلود طرح
│   │   │   ├── StepMeasurements.tsx  # اندازه‌گیری
│   │   │   ├── StepPreview.tsx       # پیش‌نمایش
│   │   │   └── NewOrderWizard.tsx    # ویزارد اصلی
│   │   ├── preview/
│   │   │   ├── composePreview.ts     # ترکیب پیش‌نمایش
│   │   │   └── PreviewCanvas.tsx     # کامپوننت Canvas
│   │   ├── MyOrdersPage.tsx          # لیست سفارش‌ها
│   │   ├── OrderDetailsPage.tsx      # جزئیات سفارش
│   │   ├── types.ts                  # تایپ‌های سفارش
│   │   └── validators.ts             # اعتبارسنجی‌ها
│   ├── files/
│   │   ├── FilePicker.tsx            # آپلود فایل
│   │   ├── thumbnails.ts             # تولید thumbnail
│   │   ├── validators.ts             # اعتبارسنجی فایل
│   │   └── types.ts                  # تایپ‌های فایل
│   └── notifications/
│       └── types.ts                  # تایپ‌های نوتیف
├── db/
│   └── repositories/
│       ├── ordersRepo.ts             # عملیات سفارش
│       ├── filesRepo.ts              # عملیات فایل
│       └── setsRepo.ts               # عملیات ست
└── components/
    ├── MobileSteps.tsx               # Progress موبایل
    ├── Toast.tsx                     # نوتیف محلی
    └── FormControls.tsx              # کنترل‌های فرم
```

## 🔄 سناریوهای استفاده

### 1. ایجاد سفارش جدید
1. ورود به `/m/order/new`
2. انتخاب ست و تعداد
3. آپلود فایل‌های طراحی
4. وارد کردن اندازه‌ها
5. بررسی پیش‌نمایش
6. تأیید و ثبت سفارش

### 2. مدیریت سفارش‌ها
1. مشاهده لیست سفارش‌ها در `/m/orders`
2. فیلتر بر اساس وضعیت
3. جستجو در شماره سفارش
4. مشاهده جزئیات سفارش

### 3. مشاهده جزئیات
1. کلیک روی شماره سفارش
2. مشاهده اطلاعات کلی
3. بررسی طرح‌های آپلود شده
4. مشاهده اندازه‌های وارد شده

## 🧪 تست‌ها

### تست‌های واحد
- `validators.test.ts`: اعتبارسنجی فایل‌ها و فرم‌ها
- `repositories.test.ts`: عملیات دیتابیس

### تست‌های e2e
- `phase1-order-wizard.spec.ts`: سناریو کامل ویزارد
- تست لیست سفارش‌ها و جزئیات
- تست اعتبارسنجی و خطاها

## 📊 مدل داده

### OrderDraft
```typescript
interface OrderDraft {
  id: string;
  orderNumber: string;
  customerPhone: string;
  status: 'DRAFT';
  createdAt: number;
  items: OrderItemDraft[];
  notes?: string;
}
```

### LocalFile
```typescript
interface LocalFile {
  id: string;
  originalName: string;
  mime: 'image/png' | 'image/jpeg' | 'image/svg+xml' | 'application/pdf';
  sizeBytes: number;
  width?: number;
  height?: number;
  checksum: string;
  createdAt: number;
  owner: 'customer' | 'workshop' | 'designer';
  thumbnails: Thumbnail[];
}
```

## 🎨 رابط کاربری

### موبایل‌اول
- طراحی responsive برای موبایل
- لمسی بزرگ (≥44×44px)
- فونت حداقل 14-16px
- lazy-load تصاویر

### پیش‌نمایش
- Canvas 1000×1000px
- ترکیب طرح روی mockup
- تنظیم مقیاس و موقعیت
- دانلود پیش‌نمایش

### نوتیف‌ها
- Toast برای موفقیت/خطا
- موقعیت‌های مختلف
- مدت زمان قابل تنظیم
- انیمیشن slide-in

## 🔧 تنظیمات

### محدودیت‌های فایل
```typescript
export const MAX_FILE_MB = 10;
export const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/svg+xml', 'application/pdf'];
export const MIN_RASTER_W = 1200;
export const MIN_RASTER_H = 1200;
export const MAX_FILES_PER_ORDER = 5;
```

### تنظیمات پیش‌نمایش
- کیفیت WebP: 0.9
- ابعاد Canvas: 1000×1000
- موقعیت طرح: مرکزی
- شفافیت: 0.95

## 🐛 عیب‌یابی

### مشکلات رایج
1. **خطای آپلود فایل**: بررسی حجم و فرمت
2. **خطای پیش‌نمایش**: بررسی ابعاد تصویر
3. **خطای اعتبارسنجی**: بررسی فیلدهای الزامی
4. **خطای IndexedDB**: پاک کردن cache مرورگر

### لاگ‌ها
- Console مرورگر برای خطاهای JavaScript
- Network tab برای درخواست‌ها
- Application tab برای IndexedDB

## 📈 عملکرد

### بهینه‌سازی‌ها
- Lazy loading تصاویر
- Thumbnail caching
- Form validation debounce
- Canvas optimization

### محدودیت‌ها
- حداکثر 5 فایل در هر سفارش
- حداکثر 10MB حجم فایل
- ابعاد حداقل 1200×1200px

## 🚀 آماده برای فاز بعدی

فاز 1 به عنوان سیستم کامل سفارش‌گیری، آماده است تا در فازهای بعدی:
- اتصال به بک‌اند واقعی
- سیستم پرداخت
- اعلان‌های push
- مدیریت کارگاه‌ها
- گزارش‌گیری پیشرفته

## 📞 پشتیبانی

برای سوالات و مشکلات:
- بررسی Console مرورگر
- اجرای `npm test` برای تست‌های واحد
- اجرای `npm run test:e2e` برای تست‌های e2e
- بررسی IndexedDB در Developer Tools
