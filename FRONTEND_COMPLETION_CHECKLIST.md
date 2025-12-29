# چک لیست تکمیل فرانت‌اند پروژه مدیریت سفارشات چاپ و طراحی

## 📊 وضعیت کلی پروژه

**تاریخ شروع**: [تاریخ امروز]  
**تاریخ تکمیل پیش‌بینی**: [تاریخ + 2 هفته]  
**وضعیت کلی**: 🔄 در حال انجام

---

## 🎯 مراحل اصلی تکمیل

### مرحله 1: اتصال بخش کاتالوگ به API واقعی
**وضعیت**: 🔄 در حال انجام  
**اولویت**: 🔴 بالا  
**تخمین زمان**: 3-4 روز

#### 1.1 تکمیل API کاتالوگ
- [x] بررسی و تطبیق API endpoints کاتالوگ با بک‌اند
- [x] پیاده‌سازی `designsApi.getAll()` برای دریافت همه طرح‌ها
- [x] پیاده‌سازی `designsApi.getByCategory()` برای فیلتر دسته‌بندی
- [x] پیاده‌سازی `designsApi.search()` برای جستجو
- [ ] پیاده‌سازی `designsApi.upload()` برای آپلود طرح‌ها
- [ ] پیاده‌سازی `designsApi.getFeatured()` برای طرح‌های ویژه
- [ ] پیاده‌سازی `designsApi.getArchived()` برای طرح‌های آرشیو شده

#### 1.2 تکمیل تب‌های کاتالوگ
- [x] اتصال تب "همه طرح‌ها" به `designsApi.getAll()`
- [x] اتصال تب "دسته‌بندی‌ها" به `catalogMetaApi.getCategories()`
- [ ] اتصال تب "برچسب‌ها" به `catalogMetaApi.getTags()`
- [ ] اتصال تب "نشان‌شده‌ها" به `designsApi.getFeatured()`
- [ ] اتصال تب "آرشیو‌شده‌ها" به `designsApi.getArchived()`
- [ ] اتصال تب "خانواده‌ها" به `catalogMetaApi.getFamilies()`

#### 1.3 تکمیل قابلیت‌های پیشرفته
- [ ] پیاده‌سازی Bulk Upload Modal
- [ ] پیاده‌سازی Family Selection Modal
- [ ] پیاده‌سازی Bulk Edit functionality
- [ ] اضافه کردن pagination و infinite scroll
- [ ] پیاده‌سازی فیلتر پیشرفته (تاریخ، قیمت، برچسب)

**فایل‌های مرتبط**:
- `frontend/src/features/catalog/pages/CatalogPage.tsx`
- `frontend/src/services/api/designs.ts`
- `frontend/src/services/api/catalog-meta.ts`

---

### مرحله 2: اتصال بخش مدیریت ست‌ها
**وضعیت**: 🔄 در حال انجام  
**اولویت**: 🟡 متوسط  
**تخمین زمان**: 2-3 روز

#### 2.1 تکمیل API ست‌ها
- [x] بررسی تطبیق `setsApi` با endpoints بک‌اند
- [x] تست `setsApi.getAll()` با داده‌های واقعی
- [x] تست `setsApi.create()` برای ایجاد ست جدید
- [x] تست `setsApi.update()` برای ویرایش ست
- [x] تست `setsApi.delete()` برای حذف ست
- [ ] تست `setsApi.duplicate()` برای کپی ست
- [ ] تست `setsApi.getPresets()` برای ست‌های پیش‌فرض

#### 2.2 تکمیل UI ست‌ها
- [x] اتصال `SetsPage` به `setsApi.getAll()`
- [x] پیاده‌سازی فرم ایجاد/ویرایش ست
- [x] اضافه کردن مودال انتخاب طرح از کاتالوگ
- [x] اضافه کردن مودال پیش‌نمایش ست
- [ ] اضافه کردن قابلیت duplicate ست
- [x] پیاده‌سازی فیلتر و جستجو در ست‌ها
- [x] اضافه کردن مدیریت دسته‌بندی ست‌ها
- [ ] پیاده‌سازی نمایش آمار ست‌ها

**فایل‌های مرتبط**:
- `frontend/src/features/sets/pages/SetsPage.tsx`
- `frontend/src/features/sets/components/SetForm.tsx`
- `frontend/src/features/sets/components/CatalogSelectionModal.tsx`
- `frontend/src/features/sets/components/SetPreviewModal.tsx`
- `frontend/src/features/sets/hooks/useSets.ts`
- `frontend/src/services/api/sets.ts`

---

### مرحله 3: اتصال بخش مدیریت اندازه‌ها
**وضعیت**: 🔄 در حال انجام  
**اولویت**: 🟡 متوسط  
**تخمین زمان**: 2 روز

#### 3.1 تکمیل API اندازه‌ها
- [x] بررسی تطبیق `sizesApi` با endpoints بک‌اند
- [x] تست `sizesApi.getAll()` با داده‌های واقعی
- [x] تست `sizesApi.create()` برای ایجاد اندازه جدید
- [x] تست `sizesApi.update()` برای ویرایش اندازه
- [x] تست `sizesApi.delete()` برای حذف اندازه
- [ ] تست `sizesApi.getByCategory()` برای فیلتر دسته

#### 3.2 تکمیل UI اندازه‌ها
- [x] اتصال `SizesPage` به `sizesApi.getAll()`
- [x] پیاده‌سازی فرم ایجاد/ویرایش اندازه
- [x] اضافه کردن مدیریت دسته‌بندی اندازه‌ها
- [x] پیاده‌سازی فیلتر بر اساس واحد اندازه‌گیری
- [x] اضافه کردن validation برای اندازه‌ها
- [x] پیاده‌سازی تبدیل واحدهای اندازه‌گیری

**فایل‌های مرتبط**:
- `frontend/src/features/sizes/pages/SizesPage.tsx`
- `frontend/src/features/sizes/components/SizeForm.tsx`
- `frontend/src/features/sizes/hooks/useSizes.ts`
- `frontend/src/services/api/sizes.ts`

---

### مرحله 4: اتصال بخش سفارشات و مشتریان
**وضعیت**: 🔄 در حال انجام  
**اولویت**: 🔴 بالا  
**تخمین زمان**: 4-5 روز

#### 4.1 تکمیل API سفارشات
- [x] بررسی تطبیق `ordersApi` با endpoints بک‌اند
- [x] تست `ordersApi.getAll()` برای لیست سفارشات
- [x] تست `ordersApi.create()` برای ایجاد سفارش
- [x] تست `ordersApi.update()` برای ویرایش سفارش
- [x] تست `ordersApi.getById()` برای جزئیات سفارش
- [x] تست `ordersApi.updateStatus()` برای تغییر وضعیت
- [ ] تست `ordersApi.getByCustomer()` برای سفارشات مشتری

#### 4.2 تکمیل API مشتریان
- [x] بررسی تطبیق `customersApi` با endpoints بک‌اند
- [x] تست `customersApi.getAll()` برای لیست مشتریان
- [x] تست `customersApi.create()` برای ایجاد مشتری
- [x] تست `customersApi.update()` برای ویرایش مشتری
- [x] تست `customersApi.search()` برای جستجوی مشتری
- [x] تست `customersApi.getByPhone()` برای جستجو با شماره تلفن

#### 4.3 تکمیل UI سفارشات و مشتریان
- [x] اتصال `OrdersPage` به `ordersApi.getAll()`
- [x] اتصال `CustomersPage` به `customersApi.getAll()`
- [x] پیاده‌سازی فرم ایجاد/ویرایش سفارش
- [x] پیاده‌سازی فرم ایجاد/ویرایش مشتری
- [x] اضافه کردن فیلتر و جستجو در هر دو بخش
- [ ] پیاده‌سازی صفحه جزئیات سفارش
- [ ] اضافه کردن فیلترهای پیشرفته (تاریخ، وضعیت، مشتری)

**فایل‌های مرتبط**:
- `frontend/src/features/orders/pages/OrdersPage.tsx`
- `frontend/src/features/orders/pages/CreateOrderPage.tsx`
- `frontend/src/features/orders/pages/OrderDetailPage.tsx`
- `frontend/src/features/customers/pages/CustomersPage.tsx`
- `frontend/src/features/customers/components/CustomersFilters.tsx`
- `frontend/src/services/api/orders.ts`
- `frontend/src/services/api/customers.ts`

---

### مرحله 5: اتصال بخش کارگاه
**وضعیت**: ⏳ در انتظار  
**اولویت**: 🟡 متوسط  
**تخمین زمان**: 2-3 روز

#### 5.1 تکمیل API کارگاه
- [ ] بررسی وجود API کارگاه در بک‌اند
- [ ] پیاده‌سازی `workshopApi.getTasks()` برای وظایف کارگاه
- [ ] پیاده‌سازی `workshopApi.updateTaskStatus()` برای تغییر وضعیت
- [ ] پیاده‌سازی `workshopApi.assignTask()` برای تخصیص وظیفه
- [ ] پیاده‌سازی `workshopApi.getTaskById()` برای جزئیات وظیفه

#### 5.2 تکمیل UI کارگاه
- [ ] اتصال `WorkshopPage` به `workshopApi.getTasks()`
- [ ] پیاده‌سازی نمایش وظایف با وضعیت‌های مختلف
- [ ] اضافه کردن قابلیت تغییر وضعیت وظایف
- [ ] پیاده‌سازی فیلتر بر اساس وضعیت و اولویت
- [ ] اضافه کردن نمایش پیشرفت کارها
- [ ] پیاده‌سازی drag & drop برای تغییر اولویت

**فایل‌های مرتبط**:
- `frontend/src/features/workshop/pages/WorkshopPage.tsx`
- `frontend/src/services/api/workshop.ts` (نیاز به ایجاد)

---

### مرحله 6: پیاده‌سازی کامل سیستم احراز هویت
**وضعیت**: ⏳ در انتظار  
**اولویت**: 🔴 بالا  
**تخمین زمان**: 3-4 روز

#### 6.1 تکمیل Authentication
- [ ] اتصال `LoginPage` به `authApi.login()`
- [ ] پیاده‌سازی ذخیره و مدیریت JWT token
- [ ] اضافه کردن Request Interceptor برای Authorization header
- [ ] پیاده‌سازی `authApi.refreshToken()` برای تمدید token
- [ ] پیاده‌سازی `authApi.logout()` برای خروج از سیستم
- [ ] اضافه کردن Auto-logout در صورت انقضای token

#### 6.2 پیاده‌سازی Role-based Access Control
- [ ] تعریف نقش‌های کاربری (admin, business, customer)
- [ ] پیاده‌سازی Route Guards بر اساس نقش
- [ ] محدود کردن دسترسی به صفحات بر اساس نقش
- [ ] پیاده‌سازی Protected Routes
- [ ] اضافه کردن نمایش منو بر اساس نقش کاربر
- [ ] پیاده‌سازی 403 Forbidden page

**فایل‌های مرتبط**:
- `frontend/src/features/auth/pages/LoginPage.tsx`
- `frontend/src/app/router/guards.tsx`
- `frontend/src/services/api/auth.ts`
- `frontend/src/app/store/auth.ts`

---

### مرحله 7: اتصال سیستم اعلان‌ها
**وضعیت**: ⏳ در انتظار  
**اولویت**: 🟢 پایین  
**تخمین زمان**: 2 روز

#### 7.1 تکمیل API اعلان‌ها
- [ ] بررسی تطبیق `notificationsApi` با endpoints بک‌اند
- [ ] تست `notificationsApi.getAll()` برای دریافت اعلان‌ها
- [ ] تست `notificationsApi.markAsRead()` برای علامت‌گذاری
- [ ] تست `notificationsApi.getUnreadCount()` برای تعداد خوانده نشده
- [ ] تست `notificationsApi.delete()` برای حذف اعلان

#### 7.2 تکمیل UI اعلان‌ها
- [ ] اضافه کردن Notification Bell در Header
- [ ] پیاده‌سازی Notification Dropdown
- [ ] اضافه کردن Real-time notifications (WebSocket)
- [ ] پیاده‌سازی صفحه مدیریت اعلان‌ها
- [ ] اضافه کردن sound notification

**فایل‌های مرتبط**:
- `frontend/src/services/api/notifications.ts`
- `frontend/src/shared/components/ui/NotificationBell.tsx` (نیاز به ایجاد)

---

### مرحله 8: هماهنگی کامل API‌ها با بک‌اند
**وضعیت**: ⏳ در انتظار  
**اولویت**: 🔴 بالا  
**تخمین زمان**: 2-3 روز

#### 8.1 بررسی تطبیق API‌ها
- [ ] تهیه فهرست کامل endpoints مورد استفاده
- [ ] مقایسه با مستندات Django REST Framework
- [ ] بررسی تطبیق ساختار JSON request/response
- [ ] رفع ناسازگاری‌های موجود
- [ ] تست تمام endpoints با Postman/Insomnia
- [ ] مستندسازی API contracts

#### 8.2 تست انتها به انتها
- [ ] تست کامل جریان لاگین تا انجام عملیات
- [ ] تست تمام CRUD operations
- [ ] تست فیلتر و جستجو در همه بخش‌ها
- [ ] تست مدیریت خطاها و edge cases
- [ ] تست عملکرد در مرورگرهای مختلف
- [ ] تست responsive design

---

### مرحله 9: پیاده‌سازی تست‌های خودکار
**وضعیت**: ⏳ در انتظار  
**اولویت**: 🟡 متوسط  
**تخمین زمان**: 3-4 روز

#### 9.1 تست‌های واحد (Unit Tests)
- [ ] تست کامپوننت‌های UI با React Testing Library
- [ ] تست API services با Jest
- [ ] تست utility functions
- [ ] تست hooks و context providers
- [ ] تست form validation
- [ ] تست state management

#### 9.2 تست‌های یکپارچه (Integration Tests)
- [ ] تست اتصال API‌ها
- [ ] تست state management
- [ ] تست routing و navigation
- [ ] تست authentication flow
- [ ] تست error handling

#### 9.3 تست‌های انتها به انتها (E2E Tests)
- [ ] تست سناریوهای کامل کاربر با Playwright
- [ ] تست جریان ایجاد سفارش از ابتدا تا انتها
- [ ] تست مدیریت کاتالوگ و ست‌ها
- [ ] تست سیستم احراز هویت
- [ ] تست responsive design

**فایل‌های مرتبط**:
- `frontend/src/__tests__/` (نیاز به ایجاد)
- `frontend/playwright.config.ts`
- `frontend/tests/` (نیاز به ایجاد)

---

### مرحله 10: بهبود ساختار کد و بهینه‌سازی
**وضعیت**: ⏳ در انتظار  
**اولویت**: 🟢 پایین  
**تخمین زمان**: 2-3 روز

#### 10.1 پاکسازی کد
- [ ] حذف mock data های غیرضروری
- [ ] حذف کامنت‌های قدیمی و غیرضروری
- [ ] حذف فایل‌های تست شده و غیرضروری
- [ ] یکدست‌سازی نام‌گذاری متغیرها و توابع
- [ ] اضافه کردن JSDoc برای توابع مهم
- [ ] اضافه کردن TypeScript strict mode

#### 10.2 بهینه‌سازی عملکرد
- [ ] پیاده‌سازی lazy loading برای صفحات
- [ ] بهینه‌سازی bundle size
- [ ] اضافه کردن caching برای API calls
- [ ] بهینه‌سازی re-renders با React.memo
- [ ] اضافه کردن loading states و skeleton screens
- [ ] بهینه‌سازی تصاویر و assets

#### 10.3 بهبود تجربه کاربری
- [ ] اضافه کردن error boundaries
- [ ] پیاده‌سازی toast notifications
- [ ] اضافه کردن loading indicators
- [ ] بهبود responsive design
- [ ] اضافه کردن keyboard shortcuts
- [ ] بهبود accessibility

---

## 📋 چک لیست روزانه

### روز 1-2: شروع کار
- [ ] بررسی کامل کد فعلی
- [ ] راه‌اندازی محیط development
- [ ] تست اتصال به بک‌اند
- [ ] شروع مرحله 4 (سفارشات و مشتریان)

### روز 3-4: تکمیل هسته سیستم
- [ ] تکمیل مرحله 4 (سفارشات و مشتریان)
- [ ] شروع مرحله 6 (احراز هویت)
- [ ] تست‌های اولیه

### روز 5-7: تکمیل بخش‌های اصلی
- [ ] تکمیل مرحله 6 (احراز هویت)
- [ ] شروع مرحله 1 (کاتالوگ)
- [ ] شروع مرحله 8 (هماهنگی API)

### روز 8-10: تکمیل بخش‌های فرعی
- [ ] تکمیل مرحله 1 (کاتالوگ)
- [ ] تکمیل مرحله 2 (ست‌ها)
- [ ] تکمیل مرحله 3 (اندازه‌ها)

### روز 11-12: تکمیل بخش‌های تکمیلی
- [ ] تکمیل مرحله 5 (کارگاه)
- [ ] تکمیل مرحله 7 (اعلان‌ها)
- [ ] تکمیل مرحله 8 (هماهنگی API)

### روز 13-14: تست و بهینه‌سازی
- [ ] تکمیل مرحله 9 (تست‌ها)
- [ ] تکمیل مرحله 10 (بهینه‌سازی)
- [ ] تست نهایی و رفع باگ‌ها

---

## 🚨 نکات مهم و احتیاطی

### ⚠️ نکات فنی
- قبل از هر تغییر، backup از کد فعلی تهیه کنید
- هر مرحله را به صورت incremental پیاده‌سازی کنید
- تست‌های خودکار را از ابتدا بنویسید
- مستندات API را با تیم بک‌اند هماهنگ کنید
- از version control (Git) برای مدیریت تغییرات استفاده کنید

### 🔧 تکنولوژی‌های مورد استفاده
- **Frontend**: React 18 + TypeScript + Vite
- **UI Library**: Material-UI (MUI)
- **State Management**: Zustand + React Query
- **Routing**: React Router v6
- **Testing**: Jest + React Testing Library + Playwright
- **Backend**: Django REST Framework

### 🎯 معیارهای موفقیت
- [ ] تمام صفحات بدون mock data کار کنند
- [ ] سیستم احراز هویت کامل و امن باشد
- [ ] تمام CRUD operations در همه بخش‌ها کار کند
- [ ] تست‌های خودکار پوشش مناسبی داشته باشند
- [ ] عملکرد سیستم در حد قابل قبول باشد
- [ ] UI/UX مطابق با استانداردهای Material Design باشد

---

## 📊 پیشرفت کلی

**تکمیل شده**: 0%  
**در حال انجام**: 0%  
**در انتظار**: 100%

### وضعیت مراحل:
- [ ] مرحله 1: کاتالوگ
- [ ] مرحله 2: ست‌ها
- [ ] مرحله 3: اندازه‌ها
- [ ] مرحله 4: سفارشات و مشتریان
- [ ] مرحله 5: کارگاه
- [ ] مرحله 6: احراز هویت
- [ ] مرحله 7: اعلان‌ها
- [ ] مرحله 8: هماهنگی API
- [ ] مرحله 9: تست‌ها
- [ ] مرحله 10: بهینه‌سازی

---

**آخرین به‌روزرسانی**: [تاریخ امروز]  
**توسط**: [نام توسعه‌دهنده]  
**وضعیت**: 🔄 در حال انجام
