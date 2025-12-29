# مستندات دسترسی‌های مدیر سیستم (Admin)

## 📋 خلاصه اجرایی

مدیر سیستم در پروژه Pardach **دسترسی کامل و بدون محدودیت** به تمام بخش‌های سیستم دارد. این نقش بالاترین سطح دسترسی را دارا بوده و می‌تواند تمام عملیات را انجام دهد.

---

## 🔐 دسترسی‌های Backend (مجوزهای پایه)

### 1. مجوزهای نقش Admin

طبق تعریف در `backend/apps/authentication/models.py` (خطوط 254-262):

```python
{
    'name': 'admin',
    'display_name': 'مدیر سیستم',
    'description': 'دسترسی کامل به تمام بخش‌های سیستم',
    'can_create_orders': True,      # ✅ می‌تواند سفارش ایجاد کند
    'can_assign_set_designers': True, # ✅ می‌تواند ست‌بند تخصیص دهد
    'can_approve_set_designs': True,  # ✅ می‌تواند ست‌بندی تأیید کند
    'can_manage_templates': True,     # ✅ می‌تواند قالب‌ها را مدیریت کند
    'can_view_all_orders': True,      # ✅ می‌تواند همه سفارش‌ها را ببیند
    'can_manage_users': True,         # ✅ می‌تواند کاربران را مدیریت کند
}
```

**همه مجوزها: فعال ✅**

---

## 🎯 دسترسی‌های Backend (عملیاتی)

### 1. فیلتر QuerySet

در `backend/apps/authentication/filters.py` (خط 30):

```python
def apply_role_filters(self, queryset, user):
    if user.has_role('admin'):
        return queryset  # ✅ بدون فیلتر - دسترسی به همه
```

**نتیجه:** Admin همه داده‌ها را می‌بیند، بدون هیچ فیلتر محدودکننده‌ای.

### 2. دسترسی‌های Superuser

در همه Permission Classes، Admin همیشه `is_superuser` محسوب می‌شود:

```python
# مثال از backend/apps/authentication/permissions.py
if request.user.is_superuser:
    return True  # ✅ دسترسی مطلق
```

### 3. ViewSet های قابل دسترسی

| ViewSet | دسترسی Admin | توضیحات |
|---------|-------------|---------|
| `UserViewSet` | ✅ کامل | مشاهده، ایجاد، ویرایش، حذف تمام کاربران |
| `RoleViewSet` | ✅ کامل | مدیریت نقش‌ها و مجوزها |
| `AccessLogViewSet` | ✅ کامل | مشاهده تمام لاگ‌های سیستم |
| `OrderViewSet` | ✅ کامل | تمام سفارشات تمام کاربران |
| `SetDesignViewSet` | ✅ کامل | تمام ست‌بندی‌ها |
| `WorkOrderViewSet` | ✅ کامل | تمام سفارشات کارگاه |
| `CustomerViewSet` | ✅ کامل | تمام مشتریان |
| `WorkshopViewSet` | ✅ کامل | تمام کارگاه‌ها |
| `DesignViewSet` | ✅ کامل | تمام طرح‌ها |
| `TagViewSet` | ✅ کامل | تمام تگ‌ها |
| `PaymentViewSet` | ✅ کامل | تمام پرداخت‌ها |
| `NotificationViewSet` | ✅ کامل | تمام اعلان‌ها |
| `CommunicationViewSet` | ✅ کامل | تمام پیام‌ها |
| `ReportViewSet` | ✅ کامل | تمام گزارش‌ها |
| `MetricViewSet` | ✅ کامل | تمام متریک‌ها |

---

## 🖥️ دسترسی‌های Frontend (صفحات و مسیرها)

### 1. منوی ناوبری Sidebar

طبق `frontend/src/shared/components/layout/Sidebar.tsx` (خطوط 37-54):

```typescript
const allNavigationItems: NavigationItem[] = [
  { label: 'داشبورد', icon: <DashboardIcon />, path: '/dashboard' },
  { label: 'سفارشات', icon: <OrdersIcon />, path: '/orders' },
  { label: 'سفارش جدید', icon: <OrdersIcon />, path: '/orders/new' },
  { label: 'کاتالوگ طرح‌ها', icon: <CatalogIcon />, path: '/catalog' },
  { label: 'اندازه‌ها', icon: <SizesIcon />, path: '/sizes' },
  { label: 'ست‌ها', icon: <SetsIcon />, path: '/sets' },
  { label: 'کارگاه', icon: <WorkshopIcon />, path: '/workshop' },
  { label: 'مشتریان', icon: <CustomersIcon />, path: '/customers' },
  { label: 'پرداخت‌ها', icon: <PaymentIcon />, path: '/payments' },
  
  // ⭐ دسترسی‌های اختصاصی Admin:
  { label: 'مدیریت کاربران', icon: <AdminIcon />, path: '/admin/users', adminOnly: true },
  { label: 'مدیریت نقش‌ها', icon: <AdminIcon />, path: '/admin/roles', adminOnly: true },
  { label: 'مدیریت کسب‌وکارها', icon: <AdminIcon />, path: '/admin/businesses', adminOnly: true },
  { label: 'لاگ‌های سیستم', icon: <AdminIcon />, path: '/admin/audit-logs', adminOnly: true },
  { label: 'تحلیل و آمار', icon: <AdminIcon />, path: '/analytics', adminOnly: true },
];
```

**نتیجه:** Admin به **همه** آیتم‌های منو دسترسی دارد، از جمله 5 مورد adminOnly.

### 2. صفحات اختصاصی Admin

طبق `frontend/src/app/router/routes.tsx`:

| مسیر | صفحه | توضیحات |
|------|------|---------|
| `/admin/users` | UserManagementPage.tsx | مدیریت کاربران |
| `/admin/roles` | RoleManagementPage.tsx | مدیریت نقش‌ها |
| `/admin/businesses` | BusinessManagementPage.tsx | مدیریت کسب‌وکارها |
| `/admin/audit-logs` | AuditLogsPage.tsx | لاگ‌های سیستم |
| `/admin/payments` | PaymentsManagementPage.tsx | مدیریت پرداخت‌ها |
| `/analytics` | AnalyticsPage.tsx | تحلیل و آمار |

---

## 📊 داشبورد Admin

طبق `frontend/ROLE_UI_UX_SPECIFICATION.md` (خطوط 86-100):

### کارت‌های آماری:
- ✅ **سفارشات امروز:** همه سفارشات سیستم (بدون محدودیت)
- ✅ **طرح‌های موجود:** همه طرح‌ها (بدون محدودیت)
- ✅ **مشتریان فعال:** همه مشتریان (بدون محدودیت)
- ✅ **وظایف کارگاه:** همه کارگاه‌ها (بدون محدودیت)

### اقدامات سریع:
- ✅ سفارش جدید
- ✅ مشاهده سفارشات
- ✅ کاتالوگ طرح‌ها
- ✅ مشتریان
- ✅ کارگاه
- ⭐ **ایجاد کاربر جدید** (دسترسی مستقیم)
- ⭐ **مدیریت نقش‌ها** (دسترسی مستقیم)
- ✅ نمودارها و تحلیل‌های پیشرفته

---

## 🎛️ صفحات مدیریتی

### 1. مدیریت کاربران (`/admin/users`)

**قابلیت‌ها:**
- ✅ لیست کامل کاربران (بدون فیلتر)
- ✅ فیلتر بر اساس نقش و کسب‌وکار
- ✅ ایجاد کاربر جدید
- ✅ ویرایش کاربر
- ✅ حذف کاربر
- ✅ تخصیص نقش
- ✅ مدیریت کسب‌وکار کاربر

**API:**
```
GET    /api/auth/users/           # لیست تمام کاربران
POST   /api/auth/users/           # ایجاد کاربر
GET    /api/auth/users/{id}/      # جزئیات کاربر
PUT    /api/auth/users/{id}/      # ویرایش کاربر
DELETE /api/auth/users/{id}/      # حذف کاربر
```

### 2. مدیریت نقش‌ها (`/admin/roles`)

**قابلیت‌ها:**
- ✅ لیست نقش‌ها
- ✅ ایجاد نقش جدید
- ✅ ویرایش نقش
- ✅ حذف نقش
- ✅ مدیریت مجوزهای نقش

**API:**
```
GET    /api/auth/roles/           # لیست نقش‌ها
POST   /api/auth/roles/           # ایجاد نقش
PUT    /api/auth/roles/{id}/      # ویرایش نقش
DELETE /api/auth/roles/{id}/      # حذف نقش
```

### 3. مدیریت کسب‌وکارها (`/admin/businesses`)

**قابلیت‌ها:**
- ✅ لیست کسب‌وکارها
- ✅ ایجاد کسب‌وکار جدید
- ✅ ویرایش کسب‌وکار
- ✅ حذف کسب‌وکار
- ✅ مدیریت کاربران کسب‌وکار

**API:**
```
GET    /api/workshop/workshops/   # لیست کارگاه‌ها
POST   /api/workshop/workshops/   # ایجاد کارگاه
PUT    /api/workshop/workshops/{id}/ # ویرایش کارگاه
DELETE /api/workshop/workshops/{id}/ # حذف کارگاه
```

### 4. لاگ‌های سیستم (`/admin/audit-logs`)

**قابلیت‌ها:**
- ✅ نمایش تمام لاگ‌ها
- ✅ فیلتر بر اساس:
  - کاربر
  - نوع عملیات
  - تاریخ
  - منبع
- ✅ جستجو در لاگ‌ها

**API:**
```
GET /api/auth/access-logs/        # لیست لاگ‌ها
```

### 5. مدیریت پرداخت‌ها (`/admin/payments`)

**قابلیت‌ها:**
- ✅ لیست تمام پرداخت‌ها
- ✅ فیلتر بر اساس وضعیت، روش، درگاه، تاریخ
- ✅ مشاهده جزئیات پرداخت
- ✅ نمودارها و آمار مالی
- ✅ گزارش‌های مالی

**API:**
```
GET /api/payments/payments/       # لیست پرداخت‌ها
GET /api/payments/reports/        # گزارش‌های مالی
```

### 6. تحلیل و آمار (`/analytics`)

**قابلیت‌ها:**
- ✅ متریک‌های سفارشی
- ✅ داشبورد‌های تحلیلی
- ✅ نمودارهای پیشرفته
- ✅ هشدارها و Alertها
- ✅ رویدادهای تحلیلی
- ✅ آمار Sessions

**API:**
```
GET /api/analytics/metrics/       # متریک‌ها
GET /api/analytics/dashboards/    # داشبوردها
GET /api/analytics/widgets/       # ویجت‌ها
GET /api/analytics/alerts/        # هشدارها
GET /api/analytics/events/        # رویدادها
GET /api/analytics/stats/         # آمار کلی
```

---

## 📝 صفحات عمومی (دسترسی Admin)

علاوه بر صفحات اختصاصی، Admin به تمام صفحات عمومی هم دسترسی دارد:

### سفارشات:
- `/dashboard` - داشبورد
- `/orders` - لیست سفارشات (همه سفارشات)
- `/orders/new` - ایجاد سفارش جدید
- `/orders/:id` - جزئیات سفارش (هر سفارشی)
- `/orders/:id/edit` - ویرایش سفارش

### کاتالوگ:
- `/catalog` - کاتالوگ طرح‌ها
- `/catalog/create` - ایجاد طرح جدید
- `/catalog/upload` - آپلود طرح‌ها
- `/catalog/:id/edit` - ویرایش طرح
- `/catalog/categories` - مدیریت دسته‌بندی‌ها
- `/catalog/families` - مدیریت خانواده‌ها
- `/catalog/tags` - مدیریت تگ‌ها

### اندازه‌ها و ست‌ها:
- `/sizes` - لیست اندازه‌ها
- `/sizes/management` - مدیریت اندازه‌ها
- `/sets` - لیست ست‌ها
- `/sets/management` - مدیریت ست‌ها

### کارگاه و مشتریان:
- `/workshop` - صفحه کارگاه
- `/customers` - لیست مشتریان
- `/customers/:id` - جزئیات مشتری

### ارتباطات و گزارش‌ها:
- `/notifications` - مرکز اعلان‌ها
- `/notifications/settings` - تنظیمات اعلان‌ها
- `/communication` - مرکز ارتباطات
- `/reports` - گزارش‌ها
- `/payments` - تاریخچه پرداخت‌ها
- `/profile` - پروفایل کاربری

---

## 🔒 محافظت‌های امنیتی

### 1. سطح Backend

```python
# در همه ViewSet ها:
if user.is_superuser:  # Admin همیشه superuser است
    return True

# در همه Filter Backend ها:
if user.has_role('admin'):
    return queryset  # بدون فیلتر
```

### 2. سطح Frontend

```typescript
// در ProtectedRoute:
if (requiredRoles.includes('admin')) {
    return hasRole('admin') ? <Component /> : <Navigate to="/forbidden" />
}

// در Sidebar:
if (item.adminOnly) {
    return hasRole('admin');
}
```

---

## 📊 خلاصه ماتریس دسترسی

| حوزه | دسترسی Admin | محدودیت |
|------|-------------|---------|
| **کاربران** | ✅ تمام کاربران | هیچ محدودیتی |
| **سفارشات** | ✅ تمام سفارشات | هیچ محدودیتی |
| **طرح‌ها** | ✅ تمام طرح‌ها | هیچ محدودیتی |
| **کارگاه‌ها** | ✅ تمام کارگاه‌ها | هیچ محدودیتی |
| **مشتریان** | ✅ تمام مشتریان | هیچ محدودیتی |
| **پرداخت‌ها** | ✅ تمام پرداخت‌ها | هیچ محدودیتی |
| **گزارش‌ها** | ✅ تمام گزارش‌ها | هیچ محدودیتی |
| **نقش‌ها** | ✅ تمام نقش‌ها | هیچ محدودیتی |
| **لاگ‌ها** | ✅ تمام لاگ‌ها | هیچ محدودیتی |
| **آنالیتیکس** | ✅ تمام داده‌ها | هیچ محدودیتی |

---

## 🎯 خلاصه عملیاتی

### مدیر سیستم باید:

#### 1. **مدیریت سیستم:**
- ✅ مدیریت کاربران (ایجاد، ویرایش، حذف)
- ✅ مدیریت نقش‌ها و مجوزها
- ✅ مدیریت کسب‌وکارها/کارگاه‌ها
- ✅ مشاهده لاگ‌های سیستم

#### 2. **نظارت و بازبینی:**
- ✅ مشاهده تمام سفارشات
- ✅ مشاهده تمام پرداخت‌ها
- ✅ مشاهده تمام فعالیت‌های کاربران
- ✅ تحلیل و آمار کامل سیستم

#### 3. **مداخله و مدیریت:**
- ✅ تخصیص ست‌بند به سفارشات
- ✅ تغییر وضعیت سفارشات
- ✅ مدیریت ست‌بندی‌ها
- ✅ تأیید نهایی پروژه‌ها

#### 4. **گزارش‌گیری:**
- ✅ گزارش‌های مالی
- ✅ گزارش‌های سفارشات
- ✅ آمار کاربران
- ✅ تحلیل‌های پیشرفته

#### 5. **تنظیمات:**
- ✅ مدیریت قالب‌ها
- ✅ مدیریت طرح‌ها
- ✅ تنظیمات سیستم
- ✅ پیکربندی اعلان‌ها

---

## ⚠️ نکات امنیتی

### 1. محدودیت‌های Production:
- Admin نباید در محیط production از `DEBUG=True` استفاده کند
- تمام لاگ‌های Admin باید ثبت شود
- تغییرات مهم باید تأیید دومرحله‌ای داشته باشد

### 2. محدودیت‌های عملیاتی:
- Admin نمی‌تواند خود را حذف کند (اگر تنها Admin باشد)
- Admin نمی‌تواند بدون تأیید، تغییرات بحرانی انجام دهد
- تمام فعالیت‌های Admin ثبت می‌شود

### 3. محدودیت‌های مالی:
- Admin می‌تواند تراکنش‌ها را ببیند
- Admin نمی‌تواند مستقیماً مبلغ تراکنش را تغییر دهد
- برگشت وجه نیاز به فرآیند تأیید دارد

---

## 📊 نمودار دسترسی Admin

```
                    ┌─────────────────────────────────┐
                    │     MANAGER SYSTEM (ADMIN)      │
                    │   دسترسی کامل و بدون محدودیت    │
                    └──────────────┬──────────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                          │
        ▼                          ▼                          ▼
    ┌─────────┐              ┌──────────┐               ┌──────────┐
    │ مدیریت  │              │  نظارت   │               │  گزارش   │
    │  سیستم  │              │  و بازبینی│              │  گیری    │
    └────┬────┘              └─────┬────┘               └─────┬────┘
         │                         │                          │
         ▼                         ▼                          ▼
    • کاربران                 • همه سفارشات              • مالی
    • نقش‌ها                  • همه پرداخت‌ها             • سفارشات
    • کسب‌وکارها              • لاگ‌ها                    • کاربران
    • قالب‌ها                 • آنالیتیکس                 • عملکرد
```

---

**نسخه:** 1.0.0  
**تاریخ:** 2024  
**وضعیت:** ✅ مستندسازی کامل
