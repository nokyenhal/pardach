# فرآیند ست‌بندی (SetDesign) - مستندات کامل

## 1. هدف و تصویر کلی

فرآیند ست‌بندی، قلب سیستم سفارش‌گیری است که سفارشات مشتریان را به فایل‌های آماده چاپ تبدیل می‌کند. این فرآیند شامل مراحل مختلفی از آپلود فایل تا تأیید نهایی و آماده‌سازی برای چاپ است.

### خروجی نهایی
- فایل نهایی آماده چاپ (AI/PDF/PNG با کیفیت چاپ)
- پیش‌نمایش PDF برای راهنمایی ست‌بند
- Thumbnail برای نمایش سریع
- نسخه‌های مختلف فایل برای مدیریت

## 2. مدل داده (Django)

### 2.1 مدل SetDesign

```python
class SetDesign(models.Model):
    # روابط اصلی
    order = models.ForeignKey('orders.Order', ...)
    parent_design = models.ForeignKey('self', ...)  # نسخه‌دهی
    
    # فایل‌ها
    file = models.FileField(upload_to='setdesigns/')
    preview_file = models.FileField(upload_to='setdesigns/previews/')
    thumbnail = models.ImageField(upload_to='setdesigns/thumbnails/')
    
    # اطلاعات فایل
    file_type = models.CharField(choices=FILE_TYPE_CHOICES)
    file_size = models.PositiveIntegerField()
    dimensions = models.JSONField()
    resolution = models.PositiveIntegerField()
    
    # نسخه‌دهی و وضعیت
    version = models.PositiveIntegerField(default=1)
    kind = models.CharField(choices=KIND_CHOICES)  # draft, final, revision, preview
    status = models.CharField(choices=STATUS_CHOICES)  # uploaded, processing, ready, approved, rejected
    
    # کاربران
    uploaded_by = models.ForeignKey('auth.CustomUser', ...)
    assigned_to = models.ForeignKey('auth.CustomUser', ...)
    approved_by = models.ForeignKey('auth.CustomUser', ...)
    
    # کیفیت و تأیید
    quality_score = models.PositiveIntegerField()
    quality_issues = models.JSONField()
    approval_notes = models.TextField()
    
    # تنظیمات چاپ
    print_settings = models.JSONField()
    color_profile = models.CharField()
    bleed_area = models.JSONField()
```

### 2.2 انواع فایل پشتیبانی شده

- **Adobe Illustrator** (.ai)
- **PDF** (.pdf)
- **PNG** (.png)
- **JPG** (.jpg)
- **EPS** (.eps)
- **SVG** (.svg)
- **Photoshop** (.psd)
- **CorelDRAW** (.cdr)

### 2.3 وضعیت‌های فایل

- **uploaded**: آپلود شده
- **processing**: در حال پردازش
- **ready**: آماده
- **approved**: تأیید شده
- **rejected**: رد شده
- **archived**: آرشیو شده

## 3. API Endpoints

### 3.1 مدیریت فایل‌ها

```http
# لیست فایل‌های ست‌بندی
GET /api/set-designs/

# جزئیات فایل
GET /api/set-designs/{id}/

# آپلود فایل
POST /api/set-designs/{id}/upload_file/

# دانلود فایل
GET /api/set-designs/{id}/download/

# نسخه‌های فایل
GET /api/set-designs/{id}/versions/
```

### 3.2 مدیریت workflow

```http
# تخصیص فایل به ست‌بند
POST /api/set-designs/{id}/assign/

# بررسی کیفیت
POST /api/set-designs/{id}/process_quality_check/

# تأیید فایل
POST /api/set-designs/{id}/approve/

# رد فایل
POST /api/set-designs/{id}/reject/
```

### 3.3 گزارش‌گیری

```http
# گزارش‌های ست‌بندی
GET /api/set-designs/reports/

# صادرات گزارش
GET /api/set-designs/reports/export/
```

## 4. جریان کار دستی (فاز اول)

### 4.1 مراحل workflow

```mermaid
graph TD
    A[دریافت سفارش] --> B[تخصیص به ست‌بند]
    B --> C[آپلود فایل پیش‌نویس]
    C --> D[بررسی کیفیت]
    D --> E{کیفیت قابل قبول؟}
    E -->|بله| F[آپلود فایل نهایی]
    E -->|خیر| G[بازبینی و اصلاح]
    G --> C
    F --> H[تأیید نهایی]
    H --> I[آماده چاپ]
```

### 4.2 نقش‌ها و مسئولیت‌ها

#### ست‌بند (Set Designer)
- دریافت سفارشات تخصیص‌یافته
- آپلود فایل‌های پیش‌نویس و نهایی
- بررسی و اصلاح فایل‌ها بر اساس بازخورد
- مدیریت نسخه‌های مختلف فایل

#### کسب‌وکار (Business Owner)
- تخصیص سفارشات به ست‌بندها
- بررسی و تأیید فایل‌های نهایی
- مدیریت کیفیت و استانداردها
- تصمیم‌گیری در مورد رد یا تأیید فایل‌ها

#### مشتری (Customer)
- مشاهده پیش‌نمایش فایل‌ها
- دانلود فایل‌های تأیید شده
- پیگیری وضعیت سفارش

## 5. سیستم تولید پیش‌نمایش PDF

### 5.1 کلاس PreviewGenerator

```python
class PreviewGenerator:
    def __init__(self, order):
        self.order = order
        self.template = order.template
        self.sections = order.sections.all()
    
    def generate_preview(self):
        # ایجاد تصویر پایه
        preview_image = self.create_base_image()
        
        # اضافه کردن بخش‌ها
        self.add_sections_to_preview(preview_image)
        
        # اضافه کردن اطلاعات سفارش
        self.add_order_info(preview_image)
        
        # ذخیره فایل
        return self.save_preview_file(preview_image)
```

### 5.2 ویژگی‌های پیش‌نمایش

- نمایش تمام بخش‌های سفارش
- اطلاعات طرح‌های انتخاب شده
- تنظیمات چاپ (مقیاس، چرخش، رکب)
- اطلاعات سفارش و مشتری
- راهنمای بصری برای ست‌بند

## 6. سیستم نسخه‌دهی

### 6.1 مدیریت نسخه‌ها

- هر سفارش می‌تواند چندین نسخه فایل داشته باشد
- نسخه‌ها به صورت خودکار شماره‌گذاری می‌شوند
- امکان مقایسه نسخه‌های مختلف
- نگهداری تاریخچه تغییرات

### 6.2 انواع نسخه‌ها

- **draft**: پیش‌نویس (برای کار داخلی)
- **final**: نهایی (آماده تأیید)
- **revision**: بازبینی (اصلاح شده)
- **preview**: پیش‌نمایش (برای مشتری)

## 7. سیستم تولید Thumbnail

### 7.1 تولید خودکار

```python
def generate_thumbnail(self):
    """تولید thumbnail خودکار از فایل"""
    if self.file_type in ['png', 'jpg', 'jpeg']:
        with self.file.open('rb') as f:
            img = Image.open(f)
            img.thumbnail((300, 300), Image.Resampling.LANCZOS)
            # ذخیره thumbnail
```

### 7.2 ویژگی‌های Thumbnail

- اندازه استاندارد 300x300 پیکسل
- کیفیت مناسب برای نمایش سریع
- پشتیبانی از فرمت‌های مختلف تصویری
- تولید خودکار پس از آپلود

## 8. اتصال به وضعیت سفارش

### 8.1 تغییرات خودکار وضعیت

- **ASSIGNED → READY_TO_PRINT**: پس از تأیید فایل نهایی
- **READY_TO_PRINT → PRINTED**: پس از شروع چاپ
- **PRINTED → DELIVERED**: پس از تحویل

### 8.2 اعتبارسنجی‌ها

```python
def _validate_ready_to_print(self):
    """اعتبارسنجی آماده چاپ"""
    final_set_design = self.set_designs.filter(status='final').first()
    if not final_set_design:
        raise ValidationError("فایل ست نهایی باید آپلود شده باشد")
```

## 9. امنیت و محدودیت‌ها

### 9.1 کنترل دسترسی

```python
def can_upload_file(self, user, set_design):
    """بررسی مجوز آپلود فایل"""
    return (
        user.is_staff or
        set_design.assigned_to == user or
        set_design.order.customer == user
    )
```

### 9.2 محدودیت‌های فایل

- حداکثر حجم فایل: 100MB
- فرمت‌های مجاز: AI, PDF, PNG, JPG, EPS, SVG, PSD, CDR
- رزولوشن حداقل: 300 DPI
- ابعاد حداقل: 100x100 پیکسل

### 9.3 امنیت فایل

- آپلود در پوشه‌های امن
- بررسی نوع فایل
- اسکن ویروس (اختیاری)
- دسترسی بر اساس نقش کاربر

## 10. سیستم اعلان‌ها

### 10.1 انواع اعلان‌ها

- **file_uploaded**: آپلود فایل جدید
- **file_assigned**: تخصیص فایل به ست‌بند
- **quality_check_completed**: تکمیل بررسی کیفیت
- **file_approved**: تأیید فایل
- **file_rejected**: رد فایل
- **workflow_status_change**: تغییر وضعیت workflow

### 10.2 گیرندگان اعلان‌ها

- ست‌بند تخصیص‌یافته
- کسب‌وکار مسئول
- مشتری سفارش
- مدیران سیستم

## 11. سیستم گزارش‌گیری

### 11.1 گزارش‌های موجود

- آمار آپلود فایل‌ها
- آمار کیفیت فایل‌ها
- عملکرد workflow
- عملکرد ست‌بندها
- آپلودهای روزانه
- آمار حجم فایل‌ها

### 11.2 فیلترها و گروه‌بندی

- بر اساس تاریخ
- بر اساس کسب‌وکار
- بر اساس ست‌بند
- بر اساس نوع فایل
- بر اساس وضعیت

## 12. خودکارسازی آینده (اتصال به Adobe)

### 12.1 Adobe Creative SDK

```python
class AdobeIntegrationManager:
    def __init__(self):
        self.api_key = settings.ADOBE_API_KEY
        self.api_secret = settings.ADOBE_API_SECRET
        self.base_url = 'https://cc-api.adobe.io'
    
    def create_illustrator_document(self, order, template_data):
        # ایجاد سند Illustrator خودکار
        pass
    
    def export_document(self, document_id, format='pdf'):
        # صادرات فایل نهایی
        pass
```

### 12.2 ویژگی‌های خودکارسازی

- ایجاد خودکار سند Illustrator
- قرارگیری خودکار طرح‌ها در بخش‌ها
- اعمال تنظیمات چاپ
- صادرات خودکار فایل نهایی
- بررسی کیفیت خودکار

### 12.3 مزایای خودکارسازی

- کاهش زمان ست‌بندی
- افزایش دقت
- کاهش خطای انسانی
- مقیاس‌پذیری بهتر
- یکنواختی بیشتر

## 13. رابط کاربری فرانت‌اند

### 13.1 کامپوننت SetDesignManager

- مدیریت فایل‌های ست‌بندی
- آپلود و دانلود فایل‌ها
- تخصیص به ست‌بندها
- بررسی کیفیت
- تأیید/رد فایل‌ها

### 13.2 کامپوننت SetDesignReports

- گزارش‌های جامع
- نمودارها و آمار
- صادرات گزارش‌ها
- فیلتر و جستجو

### 13.3 ویژگی‌های UI

- نمایش thumbnail فایل‌ها
- پیش‌نمایش فایل‌ها
- مدیریت نسخه‌ها
- workflow بصری
- اعلان‌های real-time

## 14. مسیر توسعه آتی

### 14.1 فاز 2: خودکارسازی کامل

- اتصال کامل به Adobe Creative SDK
- تولید خودکار فایل‌های Illustrator
- هوش مصنوعی برای بهینه‌سازی چیدمان
- تشخیص خودکار مشکلات کیفیت

### 14.2 فاز 3: هوش مصنوعی

- پیشنهاد خودکار طرح‌ها
- بهینه‌سازی خودکار چیدمان
- تشخیص و اصلاح مشکلات کیفیت
- پیش‌بینی زمان تکمیل

### 14.3 فاز 4: یکپارچگی پیشرفته

- اتصال به سیستم‌های چاپ
- مدیریت رنگ پیشرفته
- شبیه‌سازی چاپ
- کنترل کیفیت خودکار

## 15. نکات مهم

### 15.1 عملکرد

- استفاده از CDN برای فایل‌های بزرگ
- فشرده‌سازی خودکار تصاویر
- کش‌سازی thumbnail ها
- پردازش پس‌زمینه برای عملیات سنگین

### 15.2 پشتیبان‌گیری

- پشتیبان‌گیری منظم فایل‌ها
- نگهداری نسخه‌های قدیمی
- بازیابی در صورت خرابی
- آرشیو فایل‌های قدیمی

### 15.3 مقیاس‌پذیری

- استفاده از storage خارجی (AWS S3)
- load balancing برای API ها
- caching برای بهبود عملکرد
- monitoring و alerting

## 16. استفاده

### 16.1 برای ست‌بندها

```javascript
// آپلود فایل جدید
const formData = new FormData();
formData.append('file', file);
formData.append('file_type', 'ai');
formData.append('kind', 'final');

const response = await fetch('/api/set-designs/123/upload_file/', {
  method: 'POST',
  body: formData
});
```

### 16.2 برای کسب‌وکارها

```javascript
// تأیید فایل
const response = await fetch('/api/set-designs/123/approve/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ notes: 'تأیید شده' })
});
```

### 16.3 برای گزارش‌گیری

```javascript
// دریافت گزارش
const response = await fetch('/api/set-designs/reports/?start_date=2024-01-01&end_date=2024-01-31');
const report = await response.json();
```

---

این مستندات راهنمای کاملی برای درک و پیاده‌سازی فرآیند ست‌بندی است. سیستم طراحی شده انعطاف‌پذیر، قابل توسعه و آماده برای خودکارسازی آینده است.
