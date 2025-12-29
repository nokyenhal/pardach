# خلاصه سیستم کاتالوگ طرح‌ها

## 🎯 هدف
ایجاد سیستم کامل کاتالوگ طرح‌ها که به backend متصل است و امکان مدیریت، آپلود، ویرایش و حذف طرح‌ها را فراهم می‌کند.

## 📁 ساختار فایل‌ها

### Frontend
```
frontend/src/
├── api/
│   └── designs.js              # API functions برای designs
├── hooks/
│   └── useDesigns.js           # React Query hooks
├── components/designs/
│   ├── BulkUpload.js           # مودال آپلود چندتایی
│   ├── EditDesignModal.js      # مودال ویرایش طرح
│   ├── DeleteDesignButton.js   # دکمه حذف طرح
│   ├── index.js                # export ها
│   └── README.md               # مستندات
└── pages/
    └── DesignCatalog.js        # صفحه اصلی کاتالوگ
```

### Backend Updates
```
backend/apps/designs/
├── models.py                   # مدل Design (قبلاً موجود)
├── views.py                    # DesignViewSet (قبلاً موجود)
├── serializers.py              # DesignSerializer (به‌روزرسانی شده)
├── filters.py                  # DesignFilter (به‌روزرسانی شده)
└── urls.py                     # URL patterns (قبلاً موجود)
```

## 🔧 ویژگی‌های پیاده‌سازی شده

### 1. API Layer
- **listDesigns()**: دریافت لیست طرح‌ها با فیلتر
- **uploadDesign()**: آپلود تک فایل
- **batchUploadDesigns()**: آپلود چندتایی
- **patchDesign()**: ویرایش طرح
- **deleteDesign()**: حذف طرح

### 2. UI Components
- **DesignCatalog**: صفحه اصلی با گالری طرح‌ها
- **BulkUpload**: مودال آپلود چندتایی
- **EditDesignModal**: مودال ویرایش طرح
- **DeleteDesignButton**: دکمه حذف با تأیید

### 3. Backend Enhancements
- **DesignSerializer**: اضافه شدن فیلدهای `name`, `image_url`, `design_kind`
- **DesignFilter**: اضافه شدن فیلتر `kind` برای نوع طرح
- **URL Methods**: پشتیبانی از فیلترهای جدید

### 4. Navigation Integration
- تب "کاتالوگ" به DesignCatalog متصل شده
- پشتیبانی از case 'catalog' در TabGuard
- حفظ دسترسی به کاتالوگ قدیمی با case 'catalog-old'

## 🚀 نحوه استفاده

### 1. فعال‌سازی کاتالوگ جدید
```javascript
// در TabGuard.js
case 'catalog':
  return <DesignCatalog />;
```

### 2. استفاده از Hooks
```javascript
import { useDesignCatalog, useUploadDesign } from '../hooks/useDesigns';

const { data, isLoading, isError } = useDesignCatalog({ q: 'search', kind: 'flower' });
const upload = useUploadDesign();
```

### 3. آپلود فایل
```javascript
const handleUpload = async (file, meta) => {
  try {
    await upload.mutateAsync({ file, meta });
    toast.success('فایل آپلود شد');
  } catch (error) {
    toast.error('خطا در آپلود');
  }
};
```

## 🔄 فرآیند کار

1. **کاربر وارد تب "کاتالوگ" می‌شود**
2. **سیستم طرح‌ها را از backend دریافت می‌کند**
3. **کاربر می‌تواند جستجو و فیلتر کند**
4. **کاربر می‌تواند طرح‌ها را ویرایش یا حذف کند**
5. **کاربر می‌تواند طرح‌های جدید آپلود کند**
6. **لیست خودکار به‌روزرسانی می‌شود**

## 🛠️ تکنولوژی‌های استفاده شده

- **Frontend**: React, Material-UI, React Query, Axios
- **Backend**: Django REST Framework
- **State Management**: React Query برای server state
- **UI Components**: Material-UI
- **File Upload**: FormData API
- **Notifications**: react-hot-toast

## 📋 فیلترهای پشتیبانی شده

- **q**: جستجو در نام و توضیحات
- **kind**: نوع طرح (flower, tool, half_flower, benook)
- **type**: نوع فایل (vector, image, combined)
- **family**: خانواده طرح
- **category**: دسته‌بندی
- **tag**: برچسب‌ها

## 🎨 UI/UX Features

- **Responsive Grid**: نمایش طرح‌ها در grid واکنش‌گرا
- **Search & Filter**: جستجو و فیلتر پیشرفته
- **Bulk Upload**: آپلود چندتایی با progress bar
- **Image Preview**: نمایش thumbnail طرح‌ها
- **Loading States**: نمایش وضعیت بارگذاری
- **Error Handling**: مدیریت خطاها
- **Toast Notifications**: پیام‌های موفقیت/خطا
- **Empty States**: نمایش پیام مناسب در صورت عدم وجود طرح

## 🔐 امنیت

- **Authentication**: بررسی token در هر درخواست
- **Authorization**: بررسی دسترسی بر اساس نقش کاربر
- **File Validation**: بررسی نوع و حجم فایل
- **CSRF Protection**: محافظت در برابر CSRF

## 📊 Performance

- **React Query**: کش کردن داده‌ها
- **Pagination**: صفحه‌بندی برای لیست‌های بزرگ
- **Lazy Loading**: بارگذاری تدریجی تصاویر
- **Optimistic Updates**: به‌روزرسانی فوری UI
- **Debounced Search**: کاهش درخواست‌های API

## 🔄 Migration از کاتالوگ قدیمی

- کاتالوگ قدیمی در case 'catalog-old' حفظ شده
- کاتالوگ جدید در case 'catalog' فعال شده
- امکان بازگشت به کاتالوگ قدیمی در صورت نیاز

## 📈 مزایای سیستم جدید

1. **Backend Integration**: اتصال کامل به backend
2. **Real-time Updates**: به‌روزرسانی خودکار
3. **Better Performance**: استفاده از React Query
4. **Modern UI**: طراحی مدرن با Material-UI
5. **Bulk Operations**: عملیات چندتایی
6. **Advanced Filtering**: فیلترهای پیشرفته
7. **Error Handling**: مدیریت خطاهای بهتر
8. **Responsive Design**: طراحی واکنش‌گرا

## 🎯 نتیجه

سیستم کاتالوگ طرح‌ها با موفقیت به backend متصل شد و تمام قابلیت‌های مورد نیاز را فراهم می‌کند. کاربران می‌توانند:

- طرح‌ها را مشاهده و جستجو کنند
- طرح‌های جدید آپلود کنند (تک یا چندتایی)
- طرح‌ها را ویرایش کنند
- طرح‌ها را حذف کنند
- از فیلترهای پیشرفته استفاده کنند

سیستم آماده استفاده است و می‌تواند به عنوان جایگزین کاتالوگ قدیمی استفاده شود! 🎉
