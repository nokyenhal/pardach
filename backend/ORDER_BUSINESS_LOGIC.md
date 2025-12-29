# منطق کسب‌وکار سفارش (Order Business Logic)

## 2.1 چرخه عمر سفارش (States & Lifecycle)

### وضعیت‌ها (حداقل برای فاز اول):

- **DRAFT** - پیش‌نویس (توسط مشتری/اپراتور)
- **SUBMITTED** - ثبت‌شده (در صف بررسی کسب‌وکار)
- **ASSIGNED** - تخصیص‌یافته به ست‌بند
- **READY_TO_PRINT** - تأیید نهایی فایل ست و آماده چاپ
- **PRINTED** - چاپ‌شده
- **DELIVERED** - تحویل‌شده
- **CANCELED** - لغو

### قواعد جابه‌جایی (Transitions)

| From → To | انجام‌دهنده | پیش‌شرط‌ها (Validation Gates) | اثرات جانبی (Side Effects) |
|-----------|-------------|---------------------------|---------------------------|
| DRAFT → SUBMITTED | مشتری/اپراتور | تکمیل اطلاعات ضروری سفارش، حداقل یک OrderSection معتبر، محاسبه قیمت | ثبت زمان submit، ارسال اعلان به کسب‌وکار |
| SUBMITTED → ASSIGNED | کسب‌وکار | انتخاب ست‌بند (assigned_to) | ایجاد/به‌روزرسانی WorkshopTask، اعلان به ست‌بند |
| ASSIGNED → READY_TO_PRINT | ست‌بند/کسب‌وکار | آپلود SetDesign(kind='final')، پاس شدن Gate کیفیت (رزولوشن/Rules) | قفل کردن چیدمان (اختیاری)، اعلان به کسب‌وکار |
| READY_TO_PRINT → PRINTED | کسب‌وکار/چاپخانه | ثبت چاپ | ثبت زمان چاپ، اعلان به مشتری |
| PRINTED → DELIVERED | کسب‌وکار | تحویل به مشتری | ثبت زمان تحویل |
| هر وضعیت → CANCELED | کسب‌وکار/ادمین | سیاست لغو (بازه زمانی، عدم چاپ) | اگر پرداخت داشتید: رفلند/یادداشت مالی |

## پیاده‌سازی

### مدل Order

```python
class Order(models.Model):
    # وضعیت‌های زمان‌بندی
    submitted_at = models.DateTimeField(null=True, blank=True)
    assigned_at = models.DateTimeField(null=True, blank=True)
    ready_to_print_at = models.DateTimeField(null=True, blank=True)
    printed_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    canceled_at = models.DateTimeField(null=True, blank=True)
    
    # متدهای مدیریت وضعیت
    def can_transition_to(self, new_status, user=None):
        """بررسی امکان جابه‌جایی به وضعیت جدید"""
        
    def validate_transition(self, new_status, user=None):
        """اعتبارسنجی جابه‌جایی وضعیت"""
        
    def transition_to(self, new_status, user=None, notes=None):
        """جابه‌جایی به وضعیت جدید با اعتبارسنجی و اثرات جانبی"""
```

### API Endpoints

#### تغییر وضعیت سفارش
```
POST /api/orders/{id}/transition_status/
{
    "status": "SUBMITTED",
    "notes": "سفارش تکمیل شد"
}
```

#### دریافت وضعیت‌های قابل جابه‌جایی
```
GET /api/orders/{id}/available_transitions/
```

#### تاریخچه workflow
```
GET /api/orders/{id}/workflow_history/
```

#### تخصیص ست‌بند
```
POST /api/orders/{id}/assign_to_set_designer/
{
    "set_designer_id": 123
}
```

### اعتبارسنجی‌ها

#### DRAFT → SUBMITTED
- سفارش باید حداقل یک بخش داشته باشد
- قیمت سفارش باید محاسبه شده باشد
- مشتری باید مشخص باشد

#### SUBMITTED → ASSIGNED
- ست‌بند باید انتخاب شده باشد

#### ASSIGNED → READY_TO_PRINT
- فایل ست نهایی باید آپلود شده باشد
- کیفیت فایل باید تأیید شده باشد

#### READY_TO_PRINT → PRINTED
- سفارش باید در وضعیت آماده چاپ باشد

#### PRINTED → DELIVERED
- سفارش باید چاپ شده باشد

#### هر وضعیت → CANCELED
- سفارش چاپ شده قابل لغو نیست

### اثرات جانبی

#### ثبت سفارش (SUBMITTED)
- ارسال اعلان به کسب‌وکار
- ثبت زمان submit

#### تخصیص به ست‌بند (ASSIGNED)
- ایجاد/به‌روزرسانی WorkshopTask
- ایجاد تسک ست‌بندی
- ارسال اعلان به ست‌بند

#### آماده چاپ (READY_TO_PRINT)
- قفل کردن چیدمان (اختیاری)
- ارسال اعلان به کسب‌وکار

#### چاپ (PRINTED)
- ارسال اعلان به مشتری
- ثبت زمان چاپ

#### تحویل (DELIVERED)
- تکمیل سفارش
- ارسال اعلان به مشتری

#### لغو (CANCELED)
- بررسی رفلند در صورت پرداخت
- ارسال اعلان به مشتری

## فرانت‌اند

### کامپوننت OrderStatusFlow
نمایش چرخه عمر سفارش با امکان تغییر وضعیت

### کامپوننت OrderManagement
مدیریت کلی سفارشات با فیلتر و جستجو

### ویژگی‌ها
- نمایش وضعیت فعلی سفارش
- لیست وضعیت‌های قابل جابه‌جایی
- تاریخچه تغییرات
- تخصیص ست‌بند
- فیلتر و جستجو
- آمار کلی

## استفاده

```javascript
// تغییر وضعیت سفارش
const response = await fetch(`/api/orders/${orderId}/transition_status/`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    status: 'SUBMITTED',
    notes: 'سفارش تکمیل شد'
  })
});

// دریافت وضعیت‌های قابل جابه‌جایی
const transitions = await fetch(`/api/orders/${orderId}/available_transitions/`);
```

## نکات مهم

1. **امنیت**: فقط کاربران مجاز می‌توانند وضعیت‌ها را تغییر دهند
2. **اعتبارسنجی**: هر جابه‌جایی باید اعتبارسنجی شود
3. **تاریخچه**: تمام تغییرات ثبت می‌شود
4. **اعلان‌ها**: کاربران مربوطه از تغییرات مطلع می‌شوند
5. **انعطاف‌پذیری**: قابلیت اضافه کردن وضعیت‌های جدید
