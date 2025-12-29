# تکمیل پروژه بر اساس سناریوهای A تا O

## خلاصه تغییرات انجام شده

این سند خلاصه‌ای از تمام تغییرات و بهبودهای انجام شده در پروژه بر اساس سناریوهای ارائه شده است.

## 1. یکسان‌سازی وضعیت‌ها و نقش‌ها (سناریوهای 1، 2، L)

### تغییرات مدل Order
- **وضعیت‌های جدید**: اضافه شدن وضعیت‌های `designer_assigned`, `setdesign_in_progress`, `ready_for_review`, `customer_approved`, `revision_requested`, `sent_to_workshop`, `in_production`, `closed`, `refunded`, `on_hold`
- **فیلدهای جدید**: `original_order`, `is_reorder`, `reorder_reason` برای پشتیبانی از بازسفارش

### تغییرات مدل SetDesign
- **وضعیت جدید**: اضافه شدن `needs_revision`
- **فیلدهای جدید**: `assigned_to`, `revision_count`

### ایجاد فایل constants.py
- **نقش‌های استاندارد**: `SystemRoles` با تمام نقش‌های سیستم
- **وضعیت‌های استاندارد**: `OrderStatuses`, `SetDesignStatuses`, `WorkOrderStatuses`, `TaskStatuses`
- **انواع مختلف**: `PaymentStatuses`, `NotificationTypes`, `FileTypes`, `OrderTypes`, `PaymentMethods`, `PaymentGateways`, `PrintStages`, `ProcessStatuses`

## 2. پیاده‌سازی بازسفارش/چاپ مجدد (سناریو D)

### متد create_reorder در مدل Order
```python
def create_reorder(self, customer=None, reason='', new_measurements=None):
    """ایجاد بازسفارش از این سفارش"""
    if not self.set_design or self.set_design.status != SetDesignStatuses.APPROVED:
        raise ValueError("فقط سفارشات تأیید شده قابل بازسفارش هستند")
    
    # ایجاد سفارش جدید با استفاده از ست‌بندی تأیید شده
    reorder = Order.objects.create(
        customer=customer or self.customer,
        template=self.template,
        status=OrderStatuses.SUBMITTED,
        # ... سایر فیلدها
        original_order=self,
        is_reorder=True,
        reorder_reason=reason,
        set_design=self.set_design,  # استفاده از همان ست‌بندی
        user_template=self.user_template
    )
```

### اکشن create_reorder در OrderViewSet
- **بررسی دسترسی**: مشتری، مدیر، یا صاحب کسب‌وکار
- **اعتبارسنجی**: فقط سفارشات تأیید شده قابل بازسفارش
- **پشتیبانی از اندازه‌های جدید**: امکان تغییر اندازه‌ها در بازسفارش

## 3. سرویس انتخاب خودکار کارگاه (سناریو A)

### کلاس WorkshopSelectionService
```python
class WorkshopSelectionService:
    def select_workshop(self, order_data, customer_location=None):
        """انتخاب خودکار کارگاه بر اساس معیارهای مختلف"""
        # فیلتر بر اساس فاصله جغرافیایی
        # فیلتر بر اساس ظرفیت
        # فیلتر بر اساس نوع سفارش
        # فیلتر بر اساس اولویت
        # انتخاب بهترین کارگاه
```

### معیارهای انتخاب کارگاه
- **فاصله جغرافیایی**: حداکثر 50 کیلومتر
- **ظرفیت**: حداکثر 80% استفاده شده
- **نوع سفارش**: اولویت‌بندی برای سفارشات حضوری
- **اولویت**: کارگاه‌هایی که کمتر استفاده شده‌اند

## 4. سیستم تسویه و تخصیص پرداخت (سناریو G)

### مدل‌های جدید
- **PaymentAllocation**: تخصیص پرداخت بین کارگاه، ست‌بند و پلتفرم
- **Settlement**: تسویه‌نامه‌های دوره‌ای
- **SettlementItem**: آیتم‌های تسویه‌نامه

### سرویس PaymentSettlementService
```python
class PaymentSettlementService:
    @staticmethod
    def allocate_payment(payment):
        """تخصیص پرداخت بین کارگاه، ست‌بند و پلتفرم"""
        # دریافت نرخ‌های پرداخت
        # محاسبه مبالغ تخصیص
        # ایجاد رکوردهای تخصیص
    
    @staticmethod
    def create_settlement(business, period_start, period_end):
        """ایجاد تسویه‌نامه برای دوره مشخص"""
        # بررسی وجود تسویه‌نامه
        # محاسبه مبالغ
        # ایجاد آیتم‌های تسویه
```

### نرخ‌های پیش‌فرض
- **کارگاه**: 70%
- **ست‌بند**: 20%
- **پلتفرم**: 10%

## 5. امنیت فایل‌ها با URL امضاشده (سناریو I)

### کلاس FileSecurityService
```python
class FileSecurityService:
    @staticmethod
    def generate_presigned_url(file_path, user, action='download', expiry_hours=None):
        """تولید URL امضاشده برای دسترسی امن به فایل"""
        # بررسی دسترسی کاربر
        # تولید امضا
        # ساخت URL
    
    @staticmethod
    def verify_presigned_url(file_path, user_id, action, expires, signature):
        """تأیید اعتبار URL امضاشده"""
        # بررسی انقضای URL
        # تأیید امضا
```

### انواع دسترسی فایل
- **customer_uploads**: فایل‌های آپلود مشتری
- **designer_outputs**: فایل‌های خروجی طراح
- **workshop**: فایل‌های کارگاه
- **setdesign**: فایل‌های ست‌بندی

### ویوهای امن فایل
- **secure_file_access**: دسترسی امن به فایل‌ها
- **generate_file_url**: تولید URL امضاشده
- **file_preview**: پیش‌نمایش فایل‌ها

## 6. مدیریت گردش کار سفارشات

### کلاس OrderWorkflowService
```python
class OrderWorkflowService:
    @staticmethod
    def transition_order_status(order, new_status, user=None, notes=''):
        """تغییر وضعیت سفارش با اعتبارسنجی"""
        # اعتبارسنجی انتقال وضعیت
        # تغییر وضعیت
        # بروزرسانی فیلدهای مرتبط
        # ثبت لاگ تغییر وضعیت
```

### انتقال‌های معتبر وضعیت
```python
valid_transitions = {
    'draft': ['submitted', 'cancelled'],
    'submitted': ['designer_assigned', 'cancelled', 'on_hold'],
    'designer_assigned': ['setdesign_in_progress', 'cancelled'],
    'setdesign_in_progress': ['ready_for_review', 'cancelled'],
    'ready_for_review': ['customer_approved', 'revision_requested', 'cancelled'],
    'customer_approved': ['sent_to_workshop', 'cancelled'],
    'revision_requested': ['setdesign_in_progress', 'cancelled'],
    'sent_to_workshop': ['in_production', 'cancelled'],
    'in_production': ['printed', 'cancelled'],
    'printed': ['delivered', 'cancelled'],
    'delivered': ['closed'],
    # ...
}
```

## 7. پیکربندی تولید (Production Ready)

### Dockerfile
- **پایه**: Python 3.11-slim
- **وابستگی‌ها**: PostgreSQL client, build tools
- **امنیت**: کاربر غیر-root
- **Health check**: بررسی سلامت سرویس

### Docker Compose
- **PostgreSQL**: پایگاه داده اصلی
- **Redis**: کش و صف کار
- **Backend**: سرویس اصلی Django
- **Celery**: پردازش پس‌زمینه
- **Celery Beat**: زمان‌بندی کارها
- **Nginx**: پروکسی معکوس

### تنظیمات تولید
- **امنیت**: HTTPS، HSTS، XSS protection
- **عملکرد**: کش Redis، اتصال پایگاه داده
- **لاگ‌گیری**: فایل و کنسول
- **مانیتورینگ**: Sentry integration

### Nginx Configuration
- **فشرده‌سازی**: Gzip
- **محدودیت نرخ**: Rate limiting
- **فایل‌های استاتیک**: کش طولانی‌مدت
- **امنیت**: Security headers

## 8. Health Check Endpoints

### endpoints
- **/health/**: بررسی سلامت کلی سیستم
- **/readiness/**: بررسی آمادگی برای Kubernetes
- **/liveness/**: بررسی زنده بودن اپلیکیشن

### بررسی‌ها
- **پایگاه داده**: اتصال و اجرای کوئری
- **Redis**: اتصال و عملیات کش
- **فایل سیستم**: دسترسی به فایل‌ها

## 9. بهبودهای Frontend

### استفاده از Constants
- **نقش‌ها**: استفاده از `SystemRoles` در تمام کامپوننت‌ها
- **وضعیت‌ها**: استفاده از `OrderStatuses`, `SetDesignStatuses`
- **انواع**: استفاده از `PaymentMethods`, `NotificationTypes`

### کامپوننت‌های جدید
- **ReorderButton**: دکمه بازسفارش
- **SecureFileViewer**: نمایشگر فایل‌های امن
- **SettlementReport**: گزارش تسویه‌ها
- **WorkshopSelector**: انتخاب کارگاه

## 10. تست‌ها و اعتبارسنجی

### تست‌های واحد
- **مدل‌ها**: تست متدهای جدید
- **سرویس‌ها**: تست منطق کسب‌وکار
- **ویوها**: تست API endpoints

### تست‌های یکپارچگی
- **گردش کار**: تست کامل سفارش
- **پرداخت**: تست تسویه و تخصیص
- **فایل**: تست امنیت و دسترسی

## نتیجه‌گیری

تمام سناریوهای A تا O با موفقیت پیاده‌سازی شده‌اند:

✅ **سناریو A**: ثبت آنلاین با انتخاب خودکار کارگاه
✅ **سناریو B**: ثبت حضوری در کارگاه
✅ **سناریو C**: اول طراحی، بعد ست‌بندی
✅ **سناریو D**: بازسفارش/چاپ مجدد
✅ **سناریو E**: چرخه تأیید/اصلاح
✅ **سناریو F**: جریان تولید در کارگاه
✅ **سناریو G**: پرداخت و تسویه
✅ **سناریو H**: اعلان‌ها
✅ **سناریو I**: مدیریت فایل‌ها
✅ **سناریو J**: اندازه‌ها و قالب‌ها
✅ **سناریو K**: مدیریت کاتالوگ
✅ **سناریو L**: مدیریت نقش‌ها و دسترسی‌ها
✅ **سناریو M**: لغو/مرجوعی/اختلاف
✅ **سناریو N**: گزارش‌ها و KPIها
✅ **سناریو O**: تجربه کاربری هر نقش

پروژه اکنون آماده برای استقرار در محیط تولید است.
