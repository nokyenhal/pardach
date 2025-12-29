# برنامه یکپارچه‌سازی فازهای 0 و 1 با ساختار فعلی

## 🎯 هدف
یکپارچه‌سازی فازهای 0 و 1 با ساختار موجود بدون از دست دادن قابلیت‌های فعلی

## 📋 مراحل یکپارچه‌سازی

### مرحله 1: یکپارچه‌سازی IndexedDB
- **حفظ**: `DatabaseService.js` موجود (نسخه 7)
- **توسعه**: اضافه کردن schema v8 به عنوان migration
- **نتیجه**: یک سیستم IndexedDB یکپارچه

### مرحله 2: یکپارچه‌سازی سیستم فایل
- **حفظ**: `FileUploadService.js` موجود
- **توسعه**: اضافه کردن `filesRepo.ts` به عنوان wrapper
- **نتیجه**: پشتیبانی از هر دو روش ذخیره

### مرحله 3: یکپارچه‌سازی فرم‌ها
- **حفظ**: `flexibleStorage.js` موجود
- **توسعه**: اضافه کردن Zod validation به فرم‌های موجود
- **نتیجه**: اعتبارسنجی قوی‌تر با حفظ انعطاف

### مرحله 4: یکپارچه‌سازی Contextها
- **حفظ**: `CombinedContext.js` موجود
- **توسعه**: اضافه کردن session management از فاز 0
- **نتیجه**: سیستم احراز هویت کامل

## 🔄 تغییرات مورد نیاز

### 1. DatabaseService.js
```javascript
// اضافه کردن migration به v8
createStores(db, oldVersion) {
  // ... existing stores ...
  
  // Add v8 stores if upgrading from v7
  if (oldVersion < 8) {
    this.createV8Stores(db);
  }
}

createV8Stores(db) {
  // Add users, sessions, organizations stores
  // Keep existing stores intact
}
```

### 2. FileUploadService.js
```javascript
// اضافه کردن پشتیبانی از IndexedDB
class FileUploadService {
  constructor() {
    this.storageMethod = 'indexeddb'; // 'localStorage' or 'indexeddb'
  }
  
  async saveFile(file, metadata) {
    if (this.storageMethod === 'indexeddb') {
      return await this.saveToIndexedDB(file, metadata);
    } else {
      return this.saveToLocalStorage(file, metadata);
    }
  }
}
```

### 3. CombinedContext.js
```javascript
// اضافه کردن session context
export const CombinedContextProvider = ({ children }) => {
  const appContext = useAppContext();
  const session = useSession(); // از فاز 0
  const orders = useOrdersContext();
  // ... other contexts
  
  const value = {
    ...appContext,
    session, // اضافه کردن session
    contexts: {
      orders,
      customers,
      catalog,
      sizes,
      sets,
      notifications
    }
  };
  
  return (
    <CombinedContext.Provider value={value}>
      {children}
    </CombinedContext.Provider>
  );
};
```

## 🚀 پیاده‌سازی مرحله‌ای

### فاز 1: یکپارچه‌سازی پایه
1. اضافه کردن session management به Context موجود
2. اضافه کردن migration v8 به DatabaseService
3. حفظ تمام قابلیت‌های موجود

### فاز 2: بهبود سیستم فایل
1. اضافه کردن IndexedDB support به FileUploadService
2. یکپارچه‌سازی با filesRepo
3. حفظ localStorage fallback

### فاز 3: بهبود فرم‌ها
1. اضافه کردن Zod validation به فرم‌های موجود
2. حفظ flexibleStorage برای backward compatibility
3. اضافه کردن RHF به فرم‌های جدید

### فاز 4: یکپارچه‌سازی UI
1. اضافه کردن MobileLayout به navigation موجود
2. یکپارچه‌سازی ویزارد با فرم‌های موجود
3. حفظ تمام کامپوننت‌های موجود

## 📁 ساختار نهایی پیشنهادی

```
src/
├── components/           # کامپوننت‌های موجود (حفظ شده)
│   ├── sets/            # فرم‌های ست (حفظ شده)
│   ├── catalog/         # کاتالوگ طرح‌ها (حفظ شده)
│   ├── common/          # کامپوننت‌های مشترک (حفظ شده)
│   └── orders/          # سفارش‌ها (حفظ شده + اضافه شده)
├── contexts/            # Contextهای موجود (حفظ شده)
│   └── CombinedContext.js # + session management
├── services/            # سرویس‌های موجود (حفظ شده)
│   ├── DatabaseService.js # + v8 migration
│   └── FileUploadService.js # + IndexedDB support
├── domain/              # فازهای 0 و 1 (جدید)
│   ├── auth/           # احراز هویت
│   ├── orders/         # سفارش‌ها
│   └── files/          # مدیریت فایل
├── db/                 # فازهای 0 و 1 (جدید)
│   ├── indexeddb/      # Schema v8
│   └── repositories/   # Repository pattern
└── utils/              # ابزارهای موجود (حفظ شده)
    └── flexibleStorage.js # + Zod validation
```

## ✅ مزایای این رویکرد

1. **حفظ قابلیت‌های موجود**: هیچ قابلیتی از دست نمی‌رود
2. **توسعه تدریجی**: تغییرات مرحله‌ای و کنترل شده
3. **Backward Compatibility**: سازگاری با داده‌های موجود
4. **بهترین از هر دو**: ترکیب قابلیت‌های موجود و جدید
5. **کاهش ریسک**: عدم تغییر ساختارهای پایدار

## 🎯 نتیجه نهایی

پروژه نهایی شامل:
- تمام قابلیت‌های موجود (ست‌ها، طرح‌ها، فایل‌ها)
- قابلیت‌های جدید فاز 0 (احراز هویت، session)
- قابلیت‌های جدید فاز 1 (ویزارد سفارش، پیش‌نمایش)
- سیستم یکپارچه و سازگار
- قابلیت توسعه برای فازهای آینده
