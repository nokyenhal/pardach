# سیستم سفارش‌گیری - راهنمای استفاده

## نمای کلی

این سیستم سفارش‌گیری بر اساس طرح پیشنهادی شما طراحی شده است و شامل مدل‌های زیر می‌باشد:

### مدل‌های اصلی

1. **Order** - سفارش اصلی
2. **OrderSection** - بخش‌های سفارش (نگاشت طرح به بخش‌ها)
3. **OrderSize** - اندازه‌های کلی سفارش
4. **OrderSectionSize** - اندازه‌های اختصاصی هر بخش
5. **SetDesign** - فایل‌های ست‌بندی

### مدل‌های پشتیبان

1. **Template** - قالب‌های لباس
2. **Section** - بخش‌های قالب
3. **RowRule** - قوانین ردیف‌ها
4. **PrintLocation** - مکان‌های چاپ
5. **Design** - طرح‌ها (به‌روزرسانی شده)

## نصب و راه‌اندازی

### 1. اجرای Migration ها

```bash
cd backend
python manage.py migrate
```

### 2. ایجاد داده‌های اولیه

```bash
python manage.py setup_order_system
```

### 3. ایجاد Superuser

```bash
python manage.py createsuperuser
```

## API Endpoints

### سفارش‌ها

- `GET /api/orders/` - لیست سفارش‌ها
- `POST /api/orders/` - ایجاد سفارش جدید
- `GET /api/orders/{id}/` - جزئیات سفارش
- `PUT /api/orders/{id}/` - به‌روزرسانی سفارش
- `DELETE /api/orders/{id}/` - حذف سفارش

### عملیات سفارش

- `POST /api/orders/{id}/assign_to_set_designer/` - اختصاص به ست‌بند
- `POST /api/orders/{id}/update_status/` - تغییر وضعیت
- `GET /api/orders/{id}/sections/` - بخش‌های سفارش
- `POST /api/orders/{id}/add_section/` - افزودن بخش
- `GET /api/orders/{id}/size/` - اندازه سفارش
- `POST /api/orders/{id}/set_size/` - تعیین اندازه
- `GET /api/orders/{id}/set_designs/` - فایل‌های ست‌بندی
- `POST /api/orders/{id}/upload_set_design/` - آپلود فایل ست‌بندی

### بخش‌های سفارش

- `GET /api/order-sections/` - لیست بخش‌ها
- `POST /api/order-sections/` - ایجاد بخش جدید
- `GET /api/order-sections/{id}/` - جزئیات بخش
- `PUT /api/order-sections/{id}/` - به‌روزرسانی بخش
- `DELETE /api/order-sections/{id}/` - حذف بخش

### قالب‌ها و بخش‌ها

- `GET /api/templates/` - لیست قالب‌ها
- `GET /api/templates/{id}/sections/` - بخش‌های قالب
- `GET /api/sections/` - لیست بخش‌ها
- `GET /api/sections/{id}/row_rules/` - قوانین ردیف‌ها
- `GET /api/row-rules/` - لیست قوانین ردیف‌ها
- `GET /api/print-locations/` - مکان‌های چاپ

### طرح‌ها

- `GET /api/designs/` - لیست طرح‌ها
- `GET /api/designs/by_kind_and_location/` - فیلتر بر اساس نوع و مکان

### کارگاه‌ها

- `GET /api/workshops/` - لیست کارگاه‌ها

## مثال‌های استفاده

### 1. ایجاد سفارش جدید

```python
import requests

# ایجاد سفارش
order_data = {
    "customer": 1,  # ID کاربر
    "business": 1,  # ID کارگاه
    "template": 1,  # ID قالب
    "order_type": "digital",
    "notes": "سفارش تست"
}

response = requests.post('http://localhost:8000/api/orders/', json=order_data)
```

### 2. افزودن بخش به سفارش

```python
# افزودن بخش
section_data = {
    "section": 1,  # ID بخش
    "row_number": 1,
    "design": 1,  # ID طرح
    "scale_percent": 100,
    "rotation_deg": 0,
    "mirrored": False,
    "print_type": "digital",
    "unit_price": 50000
}

response = requests.post(
    f'http://localhost:8000/api/orders/{order_id}/add_section/',
    json=section_data
)
```

### 3. تعیین اندازه سفارش

```python
# تعیین اندازه
size_data = {
    "chest": 1000,  # mm
    "length": 1200,  # mm
    "sleeve": 600,  # mm
    "notes": "اندازه استاندارد"
}

response = requests.post(
    f'http://localhost:8000/api/orders/{order_id}/set_size/',
    json=size_data
)
```

### 4. اختصاص به ست‌بند

```python
# اختصاص به ست‌بند
assignment_data = {
    "set_designer_id": 2  # ID ست‌بند
}

response = requests.post(
    f'http://localhost:8000/api/orders/{order_id}/assign_to_set_designer/',
    json=assignment_data
)
```

### 5. آپلود فایل ست‌بندی

```python
# آپلود فایل ست‌بندی
files = {'file': open('set_design.pdf', 'rb')}
data = {'status': 'uploaded'}

response = requests.post(
    f'http://localhost:8000/api/orders/{order_id}/upload_set_design/',
    files=files,
    data=data
)
```

## قوانین اعتبارسنجی

### OrderSection

1. **یکتایی ردیف**: هر ردیف در هر بخش فقط یک طرح می‌تواند داشته باشد
2. **قوانین ردیف**: طرح باید با قوانین تعریف شده برای ردیف مطابقت داشته باشد
3. **محل‌های مناسب**: طرح باید برای بخش انتخاب شده مناسب باشد

### RowRule

1. **طرح خاص**: اگر طرح خاص تعریف شده، باید دقیقاً همان طرح استفاده شود
2. **نوع طرح**: نوع طرح باید در لیست انواع مجاز باشد
3. **محل‌های مناسب**: طرح باید برای بخش مناسب باشد

## فیلترها و جستجو

### سفارش‌ها

- `status` - وضعیت سفارش
- `order_type` - نوع سفارش
- `business` - کارگاه
- `assigned_to` - ست‌بند
- `payment_status` - وضعیت پرداخت
- جستجو در: `notes`, `customer__username`, `template__title`

### طرح‌ها

- `design_type` - نوع طرح (vector, image, combined)
- `design_kind` - نوع طرح (benook, flower, half_flower, tool)
- `status` - وضعیت طرح
- `is_public` - عمومی بودن
- جستجو در: `title`, `description`

## دسترسی‌ها

### مشتری
- فقط سفارش‌های خودش را می‌بیند

### ست‌بند
- فقط سفارش‌های assigned_to خودش را می‌بیند

### کارگاه
- فقط سفارش‌های کارگاه خودش را می‌بیند

### Admin
- دسترسی کامل به همه سفارش‌ها

## نکات مهم

1. **Migration**: قبل از استفاده، حتماً migration ها را اجرا کنید
2. **داده‌های اولیه**: دستور `setup_order_system` را اجرا کنید
3. **اعتبارسنجی**: قوانین اعتبارسنجی در serializer ها پیاده‌سازی شده‌اند
4. **دسترسی**: دسترسی‌ها بر اساس نقش کاربر کنترل می‌شود
5. **یکتایی**: قیدهای یکتایی برای جلوگیری از تکرار داده‌ها تعریف شده‌اند

## توسعه

برای افزودن قابلیت‌های جدید:

1. مدل جدید را در `models.py` تعریف کنید
2. Serializer مربوطه را در `serializers.py` ایجاد کنید
3. View مربوطه را در `views.py` پیاده‌سازی کنید
4. URL را در `urls.py` اضافه کنید
5. Admin interface را در `admin.py` تنظیم کنید
6. Migration ایجاد کنید

## پشتیبانی

برای سوالات و مشکلات، لطفاً با تیم توسعه تماس بگیرید.
