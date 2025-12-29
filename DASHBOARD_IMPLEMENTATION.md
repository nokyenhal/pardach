# مستندات پیاده‌سازی داشبورد کسب‌وکار

## خلاصه
یک داشبورد کامل کسب‌وکار برای مدیریت و نظارت بر سفارشات پیاده‌سازی شده است که شامل موارد زیر می‌باشد:

## ✅ کامپوننت‌های پیاده‌سازی شده

### 1. BusinessDashboard
**مسیر:** `frontend/src/components/dashboard/BusinessDashboard.js`

کامپوننت اصلی داشبورد که تمام بخش‌های زیر را شامل می‌شود:

**ویژگی‌های کلیدی:**
- ✅ نمایش 4 کارت آمار کلی:
  - کل سفارشات
  - سفارشات فعال
  - نیاز به تأیید
  - تعداد مشتریان
- ✅ رفرش خودکار هر 2 دقیقه
- ✅ نمایش زمان آخرین به‌روزرسانی
- ✅ پنل دسترسی سریع به عملیات مهم
- ✅ راهنمای سریع برای کاربران
- ✅ مدیریت خطاها با Alert
- ✅ Snackbar برای نمایش پیام‌های موفقیت/خطا
- ✅ انیمیشن Fade برای بارگذاری کامپوننت‌ها

### 2. PendingOrdersList
**مسیر:** `frontend/src/components/dashboard/PendingOrdersList.js`

لیست سفارشات در انتظار پذیرش با امکانات زیر:

**ویژگی‌های کلیدی:**
- ✅ نمایش سفارشات با وضعیت `pending`
- ✅ نمایش اطلاعات: شماره سفارش، مشتری، تاریخ ثبت، زمان انتظار، مبلغ
- ✅ دکمه پذیرش سفارش (تغییر وضعیت به `processing`)
- ✅ دکمه رد سفارش (تغییر وضعیت به `cancelled`)
- ✅ دکمه مشاهده جزئیات
- ✅ دیالوگ تأیید برای پذیرش/رد با امکان افزودن یادداشت
- ✅ برای رد سفارش، وارد کردن دلیل الزامی است
- ✅ نمایش زمان انتظار به صورت "X ساعت و Y دقیقه"
- ✅ رفرش خودکار هر 30 ثانیه
- ✅ محدودیت تعداد نمایش (قابل تنظیم با prop `maxItems`)
- ✅ Loading state و error handling

### 3. OrderStatusChart
**مسیر:** `frontend/src/components/dashboard/OrderStatusChart.js`

نمودار و آمار تفصیلی وضعیت سفارشات:

**ویژگی‌های کلیدی:**
- ✅ نمایش 11 وضعیت مختلف سفارش:
  - در انتظار (pending)
  - در حال پردازش (processing)
  - تخصیص داده شده (assigned)
  - ست‌بندی در حال انجام (set_design_in_progress)
  - ست‌بندی تکمیل شده (set_design_completed)
  - در انتظار تأیید مشتری (awaiting_customer_approval)
  - تأیید شده (approved)
  - در حال تولید (in_production)
  - تکمیل شده (completed)
  - تحویل داده شده (delivered)
  - لغو شده (cancelled)
- ✅ کارت جداگانه برای هر وضعیت با رنگ و آیکون مخصوص
- ✅ نمایش تعداد و درصد هر وضعیت
- ✅ نمودار خطی پیشرفت (LinearProgress)
- ✅ خلاصه وضعیت در 4 دسته:
  - نیاز به اقدام
  - در حال انجام
  - تکمیل شده
  - لغو شده
- ✅ قابلیت کلیک روی هر کارت برای فیلتر کردن
- ✅ Hover effect برای بهبود UX
- ✅ رفرش خودکار هر 60 ثانیه

### 4. NotificationPanel
**مسیر:** `frontend/src/components/dashboard/NotificationPanel.js`

پنل نمایش و مدیریت اعلان‌های سیستم:

**ویژگی‌های کلیدی:**
- ✅ نمایش اعلان‌های خوانده نشده
- ✅ Badge برای نمایش تعداد اعلان‌های جدید
- ✅ علامت‌گذاری تک‌تک اعلان‌ها به‌عنوان خوانده‌شده
- ✅ علامت‌گذاری همه اعلان‌ها به‌عنوان خوانده‌شده
- ✅ حذف اعلان
- ✅ آیکون و رنگ متفاوت بر اساس نوع (info, warning, error, success)
- ✅ نمایش زمان نسبی ("الان", "2 دقیقه پیش", "3 ساعت پیش")
- ✅ Fallback به داده‌های نمونه اگر API موجود نباشد
- ✅ رفرش خودکار هر 30 ثانیه
- ✅ دکمه "مشاهده همه اعلان‌ها"

### 5. OrderAPIService
**مسیر:** `frontend/src/services/OrderAPIService.js`

سرویس API برای ارتباط با بک‌اند Django:

**ویژگی‌های کلیدی:**
- ✅ Axios instance با تنظیمات مناسب
- ✅ Interceptor برای افزودن توکن به درخواست‌ها
- ✅ Interceptor برای مدیریت خطای 401 (Unauthorized)
- ✅ متدهای کامل برای:
  - دریافت لیست سفارشات (`getOrders`)
  - دریافت سفارشات در انتظار (`getPendingOrders`)
  - دریافت سفارشات جدید (`getNewOrders`)
  - دریافت آمار بر اساس وضعیت (`getOrdersStatsByStatus`)
  - پذیرش سفارش (`acceptOrder`)
  - رد سفارش (`rejectOrder`)
  - تغییر وضعیت سفارش (`updateOrderStatus`)
  - دریافت اعلان‌ها (`getNotifications`)
  - علامت‌گذاری اعلان (`markNotificationAsRead`)
  - دریافت آمار داشبورد (`getDashboardStats`)
- ✅ Error handling مناسب
- ✅ پشتیبانی از پارامترهای فیلتر، مرتب‌سازی و pagination

## 📁 ساختار فایل‌ها

```
frontend/src/
├── components/
│   ├── dashboard/
│   │   ├── BusinessDashboard.js      # کامپوننت اصلی داشبورد
│   │   ├── PendingOrdersList.js      # لیست سفارشات در انتظار
│   │   ├── OrderStatusChart.js       # نمودار وضعیت سفارشات
│   │   ├── NotificationPanel.js      # پنل اعلان‌ها
│   │   ├── Dashboard.css             # استایل‌های اضافی
│   │   ├── index.js                  # Export همه کامپوننت‌ها
│   │   └── README.md                 # مستندات کامل
│   ├── common/
│   │   └── Dashboard.js              # Wrapper برای BusinessDashboard
│   └── index.js                      # Export اصلی
├── services/
│   ├── OrderAPIService.js            # سرویس API
│   └── index.js                      # Export سرویس‌ها
└── ...
```

## 🔌 ارتباط با بک‌اند

### API Endpoints مورد استفاده:

1. **دریافت سفارشات:**
   ```
   GET /api/orders/
   GET /api/orders/?status=pending
   GET /api/orders/?ordering=-created_at&limit=10
   ```

2. **تغییر وضعیت سفارش:**
   ```
   POST /api/orders/{id}/transition_status/
   Body: { "status": "processing", "notes": "..." }
   ```

3. **پذیرش سفارش:**
   - از endpoint بالا با status="processing" استفاده می‌شود

4. **رد سفارش:**
   - از endpoint بالا با status="cancelled" استفاده می‌شود

5. **دریافت اعلان‌ها:**
   ```
   GET /api/notifications/
   GET /api/notifications/?is_read=false&limit=5
   ```

6. **علامت‌گذاری اعلان:**
   ```
   POST /api/notifications/{id}/mark_as_read/
   ```

### احراز هویت:
- توکن JWT از localStorage با کلید `authToken` خوانده می‌شود
- به تمام درخواست‌ها با header `Authorization: Bearer {token}` اضافه می‌شود
- در صورت خطای 401، کاربر به صفحه لاگین redirect می‌شود

## 🎨 طراحی و UX

### رنگ‌بندی:
- **آبی (#1976d2)**: سفارشات، اطلاعات عمومی
- **سبز (#2e7d32)**: تکمیل شده، موفقیت
- **نارنجی (#ed6c02)**: هشدار، در انتظار
- **قرمز (#d32f2f)**: خطا، لغو شده
- **بنفش (#9c27b0)**: مشتریان، اطلاعات جانبی

### انیمیشن‌ها:
- ✅ Hover effect روی کارت‌ها (translateY)
- ✅ Fade in برای بارگذاری اولیه کامپوننت‌ها
- ✅ Loading spinner برای درخواست‌های API
- ✅ Transition smooth برای تغییرات

### Responsive:
- ✅ Grid system Material-UI برای responsive بودن
- ✅ پشتیبانی از موبایل، تبلت و دسکتاپ
- ✅ استایل‌های خاص print در CSS

## 🚀 نحوه استفاده

### 1. Import کامپوننت اصلی:

```jsx
import { BusinessDashboard } from './components/dashboard';

function App() {
  return <BusinessDashboard />;
}
```

### 2. استفاده از کامپوننت‌های جزئی:

```jsx
import { 
  PendingOrdersList, 
  OrderStatusChart, 
  NotificationPanel 
} from './components/dashboard';

function CustomDashboard() {
  const handleOrderUpdate = (orderId, action) => {
    console.log(`Order ${orderId} was ${action}`);
  };

  return (
    <div>
      <PendingOrdersList 
        maxItems={5} 
        onOrderUpdate={handleOrderUpdate} 
      />
      <OrderStatusChart />
      <NotificationPanel maxItems={3} />
    </div>
  );
}
```

### 3. استفاده از API Service:

```jsx
import orderAPIService from './services/OrderAPIService';

async function loadData() {
  // دریافت سفارشات در انتظار
  const pending = await orderAPIService.getPendingOrders();
  
  // پذیرش سفارش
  await orderAPIService.acceptOrder(123, 'تأیید شد');
  
  // دریافت آمار
  const stats = await orderAPIService.getDashboardStats();
}
```

## ⚙️ تنظیمات

### متغیرهای محیطی:

در فایل `.env` یا `env.development`:

```env
REACT_APP_API_URL=http://localhost:8000
```

### تنظیمات رفرش خودکار:

در صورت نیاز می‌توانید interval های رفرش را در هر کامپوننت تغییر دهید:

- **BusinessDashboard**: خط 41 (پیش‌فرض: 120000ms = 2 دقیقه)
- **PendingOrdersList**: خط 64 (پیش‌فرض: 30000ms = 30 ثانیه)
- **OrderStatusChart**: خط 100 (پیش‌فرض: 60000ms = 1 دقیقه)
- **NotificationPanel**: خط 65 (پیش‌فرض: 30000ms = 30 ثانیه)

## 🧪 تست

برای اطمینان از عملکرد صحیح:

1. **تست دستی:**
   - سفارش جدید ایجاد کنید و ببینید در لیست pending ظاهر می‌شود
   - سفارش را پذیرش کنید و ببینید از لیست حذف می‌شود
   - وضعیت‌های مختلف را در نمودار بررسی کنید
   - اعلان‌ها را مشاهده و مدیریت کنید

2. **تست با داده نمونه:**
   - اگر API موجود نیست، NotificationPanel از داده‌های نمونه استفاده می‌کند

3. **تست خطاها:**
   - اتصال به اینترنت را قطع کنید و error handling را بررسی کنید

## 📋 چک‌لیست پیاده‌سازی

### ✅ موارد تکمیل شده:

- [x] ایجاد کامپوننت BusinessDashboard اصلی
- [x] ایجاد کامپوننت PendingOrdersList برای نمایش سفارش‌های جدید
- [x] ایجاد کامپوننت OrderStatusChart برای نمودار وضعیت سفارشات
- [x] ایجاد کامپوننت NotificationPanel برای نمایش اعلان‌ها
- [x] پیاده‌سازی OrderAPIService برای ارتباط با بک‌اند
- [x] فراخوانی /api/orders/?status=pending برای دریافت سفارشات جدید
- [x] امکان پذیرش سفارش (تغییر وضعیت به processing)
- [x] امکان رد سفارش (تغییر وضعیت به cancelled)
- [x] نمایش اعلان‌ها و پیام‌های سیستم
- [x] رفرش خودکار داده‌ها
- [x] مدیریت خطاها
- [x] Responsive design
- [x] انیمیشن‌ها و UX بهبود یافته
- [x] مستندات کامل

### 📝 موارد اختیاری برای آینده:

- [ ] افزودن نمودار chart.js یا recharts برای نمایش بصری بهتر
- [ ] پیاده‌سازی WebSocket برای اعلان‌های real-time
- [ ] افزودن فیلترهای پیشرفته برای سفارشات
- [ ] صادرات آمار به PDF یا Excel
- [ ] افزودن تست‌های واحد (Unit Tests)
- [ ] افزودن تست‌های یکپارچه (Integration Tests)
- [ ] پیاده‌سازی PWA برای دسترسی آفلاین
- [ ] افزودن Dark Mode
- [ ] چند زبانه کردن (i18n)

## 🐛 رفع اشکال

### مشکل: داده‌ها نمایش داده نمی‌شوند

**راه‌حل:**
1. بررسی کنید که `REACT_APP_API_URL` به درستی تنظیم شده باشد
2. Console browser را چک کنید برای خطاهای API
3. مطمئن شوید که توکن احراز هویت معتبر است
4. بررسی کنید که بک‌اند Django در حال اجرا است

### مشکل: خطای CORS

**راه‌حل:**
در settings.py بک‌اند، CORS را تنظیم کنید:

```python
INSTALLED_APPS = [
    ...
    'corsheaders',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    ...
]

CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',
]
```

### مشکل: اعلان‌ها نمایش داده نمی‌شوند

**راه‌حل:**
- اگر endpoint `/api/notifications/` وجود ندارد، کامپوننت از داده‌های نمونه استفاده می‌کند
- برای عملکرد کامل، endpoint را در بک‌اند پیاده‌سازی کنید

## 📞 پشتیبانی

برای سوالات یا مشکلات، به فایل‌های زیر مراجعه کنید:
- `frontend/src/components/dashboard/README.md`
- `backend/ORDER_SYSTEM_README.md`
- `backend/AUTHENTICATION_SYSTEM_README.md`

## 🎉 نتیجه

یک داشبورد کسب‌وکار کامل و حرفه‌ای با تمام ویژگی‌های درخواستی پیاده‌سازی شده است که شامل:
- ✅ لیست سفارش‌های جدید با امکان پذیرش/رد
- ✅ نمودار و آمار تفصیلی وضعیت سفارشات
- ✅ پنل اعلان‌های سیستم
- ✅ ارتباط کامل با API بک‌اند
- ✅ UI/UX زیبا و کاربرپسند
- ✅ Responsive و optimized

داشبورد آماده استفاده است و می‌توان آن را بیشتر سفارشی‌سازی کرد! 🚀

